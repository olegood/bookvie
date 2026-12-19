"""CLI flags, data folder creation, browser opening and the instance lock."""

import asyncio
import json
import os
import socket
import threading
from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from bookvie import cli, instance
from bookvie.domain.clock import FakeClock, SystemClock
from bookvie.instance import LOCK_NAME
from tests.builder import LibraryBuilder
from tests.servers import wait_for_health

REAL_BIND = instance.bind_socket


class FakeServer:
    instances: list[FakeServer] = []

    def __init__(self, config, *, release) -> None:
        self.config = config
        self.release = release
        self.started = False
        self.should_exit = False
        self.sockets = None
        self.lock_during_run: dict | None = None
        FakeServer.instances.append(self)

    def run(self, sockets=None) -> None:
        self.sockets = sockets
        self.started = True
        lock = Path(self.config.app.state.data_dir_for_tests) / LOCK_NAME
        self.lock_during_run = json.loads(lock.read_text())


@pytest.fixture(autouse=True)
def ephemeral_bind(monkeypatch: pytest.MonkeyPatch) -> None:
    """Never bind the real requested port; the conflict tests opt out."""
    monkeypatch.setattr(cli.instance, "bind_socket", lambda port: REAL_BIND(0))


@pytest.fixture(autouse=True)
def expose_data_dir(monkeypatch: pytest.MonkeyPatch) -> None:
    real = cli.create_app

    def create_app(static_dir, *, data_dir, port, dev, store=None, clock=None, **rest):
        app = real(
            static_dir, data_dir=data_dir, port=port, dev=dev, store=store, clock=clock, **rest
        )
        app.state.data_dir_for_tests = data_dir
        return app

    monkeypatch.setattr(cli, "create_app", create_app)


@pytest.fixture
def fake_server(monkeypatch: pytest.MonkeyPatch) -> type[FakeServer]:
    FakeServer.instances = []
    monkeypatch.setattr(cli, "_Server", FakeServer)
    return FakeServer


@pytest.fixture
def opened(monkeypatch: pytest.MonkeyPatch) -> list[str]:
    urls: list[str] = []
    monkeypatch.setattr(cli.webbrowser, "open", urls.append)
    return urls


def test_defaults(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    monkeypatch.setenv("HOME", str(tmp_path))
    args = cli.parse_args([])
    assert args.data_dir == (tmp_path / "bookvie-data").resolve()
    assert args.port == 8765
    assert args.no_browser is False
    assert args.dev is False


@pytest.mark.parametrize("port", ["0", "-1", "65536", "99999999999999999999"])
def test_port_out_of_range_is_rejected(port: str, capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit) as exc:
        cli.parse_args(["--port", port])
    assert exc.value.code == 2
    assert "--port must be between 1 and 65535" in capsys.readouterr().err


def test_flags(tmp_path: Path) -> None:
    args = cli.parse_args(
        ["--data-dir", str(tmp_path / "d"), "--port", "8799", "--no-browser", "--dev"]
    )
    assert args.data_dir == (tmp_path / "d").resolve()
    assert args.port == 8799
    assert args.no_browser is True
    assert args.dev is True


def test_data_dir_tilde_is_expanded(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    monkeypatch.setenv("HOME", str(tmp_path))
    assert cli.parse_args(["--data-dir", "~/x"]).data_dir == (tmp_path / "x").resolve()


def test_fake_today_is_parsed_with_no_browser() -> None:
    assert cli.parse_args([]).fake_today is None
    args = cli.parse_args(["--fake-today", "2026-10-30", "--no-browser"])
    assert args.fake_today == date(2026, 10, 30)


def test_fake_today_without_no_browser_is_a_usage_error(
    capsys: pytest.CaptureFixture[str],
) -> None:
    with pytest.raises(SystemExit) as exc:
        cli.parse_args(["--fake-today", "2026-10-30"])
    assert exc.value.code == 2
    assert "--fake-today is only allowed with --no-browser" in capsys.readouterr().err


@pytest.mark.parametrize(
    "value", ["2026-02-30", "30/10/2026", "20261030", "2026-1-5", "", "2026-W44-5"]
)
def test_fake_today_must_be_a_date(value: str, capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit) as exc:
        cli.parse_args(["--fake-today", value, "--no-browser"])
    assert exc.value.code == 2
    assert "--fake-today: must be a date as YYYY-MM-DD" in capsys.readouterr().err


def test_start_creates_data_dir_and_opens_browser(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    data_dir = tmp_path / "a" / "b" / "data"
    assert cli.main(["--data-dir", str(data_dir)]) == 0
    assert data_dir.is_dir()
    (server,) = fake_server.instances
    assert server.config.host == "127.0.0.1"
    assert server.config.port == 8765
    assert opened == ["http://127.0.0.1:8765/"]


def test_existing_data_dir_is_kept(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    (tmp_path / "keep.txt").write_text("x")
    cli.main(["--data-dir", str(tmp_path), "--no-browser"])
    assert (tmp_path / "keep.txt").read_text() == "x"


def test_no_browser_skips_browser(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    cli.main(["--data-dir", str(tmp_path / "d"), "--no-browser", "--port", "8799"])
    assert fake_server.instances[0].config.port == 8799
    assert opened == []


def test_browser_not_opened_when_server_never_starts(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, opened: list[str]
) -> None:
    class FailingServer(FakeServer):
        def run(self, sockets=None) -> None:
            self.should_exit = True

    monkeypatch.setattr(cli, "_Server", FailingServer)
    cli.main(["--data-dir", str(tmp_path / "d")])
    assert opened == []


def test_start_writes_nothing_to_stdout(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    cli.main(["--data-dir", str(data_dir), "--no-browser", "--port", "8799"])
    captured = capsys.readouterr()
    assert captured.out == ""
    assert f"serving {data_dir.resolve()} at http://127.0.0.1:8799/" in captured.err


def test_logs_go_to_stderr() -> None:
    handlers = cli._log_config()["handlers"]
    assert handlers
    assert all(h["stream"] == "ext://sys.stderr" for h in handlers.values())


def test_main_serves_packaged_spa(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    static = tmp_path / "static"
    static.mkdir()
    (static / "index.html").write_text("<p>packaged spa</p>")
    monkeypatch.setattr(cli, "STATIC_DIR", static)
    cli.main(["--data-dir", str(tmp_path / "d"), "--no-browser"])
    (server,) = fake_server.instances
    response = TestClient(server.config.app, base_url="http://127.0.0.1:8765").get("/")
    assert response.status_code == 200
    assert response.text == "<p>packaged spa</p>"


# --- Story 1.2: one safe instance -----------------------------------------


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _write_lock(data_dir: Path, pid: int, port: int, *, age: float = 0.0) -> None:
    data_dir.mkdir(parents=True, exist_ok=True)
    path = data_dir / LOCK_NAME
    path.write_text(json.dumps({"pid": pid, "port": port}))
    if age:
        import time

        stamp = time.time() - age
        os.utime(path, (stamp, stamp))


def test_lock_holds_pid_and_port_while_serving_and_is_removed_after(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    data_dir = tmp_path / "d"
    assert cli.main(["--data-dir", str(data_dir), "--no-browser", "--port", "8799"]) == 0
    (server,) = fake_server.instances
    assert server.lock_during_run == {"pid": os.getpid(), "port": 8799}
    assert not (data_dir / LOCK_NAME).exists()


def test_main_waits_for_in_flight_calls_and_releases_the_lock_under_the_write_lock(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    # Epic 12 retro item 87 (deferred from Story 12.3's review): test_agent_shutdown.py
    # copies cli.main's Config and release(), so this pins cli.main's own. No
    # graceful-shutdown timeout, so uvicorn waits for an in-flight tool call; and
    # release() frees bookvie.lock only while it holds the AD-4 write lock.
    data_dir = tmp_path / "d"
    cli.main(["--data-dir", str(data_dir), "--no-browser", "--port", "8799"])
    (server,) = fake_server.instances
    assert server.config.timeout_graceful_shutdown is None

    write_lock = server.config.app.state.write_lock
    held_at_release: list[bool] = []
    real_release_lock = cli.instance.release_lock

    def release_lock(folder: Path, pid: int) -> bool:
        held_at_release.append(write_lock.locked())
        return real_release_lock(folder, pid)

    monkeypatch.setattr(cli.instance, "release_lock", release_lock)
    lock = data_dir / LOCK_NAME
    lock.write_text(json.dumps({"pid": os.getpid(), "port": 8799}))
    server.release()
    assert held_at_release == [True]
    assert not write_lock.locked()
    assert not lock.exists()


def test_server_runs_on_pre_bound_loopback_socket(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    cli.main(["--data-dir", str(tmp_path / "d"), "--no-browser"])
    (server,) = fake_server.instances
    (sock,) = server.sockets
    assert sock.family == socket.AF_INET
    assert sock.fileno() == -1  # closed once the server is done


def test_app_gets_data_dir_port_and_dev(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    data_dir = tmp_path / "d"
    cli.main(["--data-dir", str(data_dir), "--no-browser", "--port", "8799", "--dev"])
    app = fake_server.instances[0].config.app
    client = TestClient(app, base_url="http://127.0.0.1:8799")
    response = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert response.json() == {
        "app": "bookvie",
        "dataDir": str(data_dir.resolve()),
        "pid": os.getpid(),
        "checkout": str(Path(cli.__file__).resolve().parent),
    }


def test_app_rejects_dev_origin_without_dev(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    cli.main(["--data-dir", str(tmp_path / "d"), "--no-browser", "--port", "8799"])
    app = fake_server.instances[0].config.app
    client = TestClient(app, base_url="http://127.0.0.1:8799")
    response = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert response.status_code == 403


def test_vite_port_defaults_to_5173_and_is_parsed_with_dev() -> None:
    # L1156: a second checkout runs its own Vite beside the first.
    assert cli.parse_args([]).vite_port == 5173
    assert cli.parse_args(["--dev"]).vite_port == 5173
    assert cli.parse_args(["--dev", "--port", "8767", "--vite-port", "5174"]).vite_port == 5174


@pytest.mark.parametrize(
    ("argv", "message"),
    [
        (["--vite-port", "5174"], "--vite-port is only allowed with --dev"),
        (["--dev", "--vite-port", "0"], "--vite-port must be between 1 and 65535"),
        (["--dev", "--vite-port", "65536"], "--vite-port must be between 1 and 65535"),
        (["--dev", "--vite-port", "8766"], "--vite-port and --port must differ"),
        (["--dev", "--port", "5174", "--vite-port", "5174"], "--vite-port and --port must differ"),
    ],
)
def test_a_bad_vite_port_is_a_usage_error(
    argv: list[str], message: str, capsys: pytest.CaptureFixture[str]
) -> None:
    with pytest.raises(SystemExit) as exc:
        cli.parse_args(argv)
    assert exc.value.code == 2
    assert message in capsys.readouterr().err


def test_app_accepts_only_its_vite_port_origin_with_dev(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    # L1156: `--vite-port` moves the accepted Vite origin; the default one is then refused.
    argv = ["--data-dir", str(tmp_path / "d"), "--no-browser", "--port", "8799", "--dev"]
    cli.main([*argv, "--vite-port", "5174"])
    app = fake_server.instances[0].config.app
    client = TestClient(app, base_url="http://127.0.0.1:8799")
    for origin in ("http://127.0.0.1:5174", "http://localhost:5174"):
        assert client.get("/api/health", headers={"Origin": origin}).status_code == 200, origin
    for origin in ("http://127.0.0.1:5173", "http://localhost:5173", "http://127.0.0.1:5175"):
        assert client.get("/api/health", headers={"Origin": origin}).status_code == 403, origin


def test_app_gets_a_fake_clock_with_fake_today(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    cli.main(["--data-dir", str(tmp_path / "d"), "--no-browser", "--fake-today", "2026-03-29"])
    clock = fake_server.instances[0].config.app.state.clock
    assert isinstance(clock, FakeClock)
    assert clock.today() == date(2026, 3, 29)


def test_app_gets_the_system_clock_by_default(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    cli.main(["--data-dir", str(tmp_path / "d"), "--no-browser"])
    assert isinstance(fake_server.instances[0].config.app.state.clock, SystemClock)


def test_live_lock_opens_recorded_url_without_serving(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    _write_lock(data_dir, os.getpid(), 8111, age=60)
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(data_dir))
    assert cli.main(["--data-dir", str(data_dir), "--port", "8799"]) == 0
    assert fake_server.instances == []
    assert opened == ["http://127.0.0.1:8111/"]
    assert json.loads((data_dir / LOCK_NAME).read_text()) == {"pid": os.getpid(), "port": 8111}


def test_live_lock_with_no_browser_prints_url(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    _write_lock(data_dir, os.getpid(), 8111, age=60)
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(data_dir))
    assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 0
    captured = capsys.readouterr()
    assert captured.out == ""
    assert "http://127.0.0.1:8111/" in captured.err
    assert opened == []
    assert fake_server.instances == []


def test_stale_lock_is_taken_over_and_served(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    _write_lock(data_dir, os.getpid(), 8111, age=60)
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: None)
    assert cli.main(["--data-dir", str(data_dir), "--no-browser", "--port", "8799"]) == 0
    (server,) = fake_server.instances
    assert server.lock_during_run == {"pid": os.getpid(), "port": 8799}


def test_starting_lock_without_answer_exits_1(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    _write_lock(data_dir, os.getpid(), 8111)
    monkeypatch.setattr(instance, "STARTING_SECONDS", 0.2)
    monkeypatch.setattr(instance, "POLL_SECONDS", 0.02)
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: None)
    assert cli.main(["--data-dir", str(data_dir)]) == 1
    assert "bookvie is starting in another window; try again." in capsys.readouterr().err
    assert fake_server.instances == []
    assert opened == []
    assert (data_dir / LOCK_NAME).exists()


def test_port_held_by_other_program_exits_1(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    """FND-API-009: a real non-bookvie listener holds the port."""
    monkeypatch.setattr(cli.instance, "bind_socket", REAL_BIND)
    holder = socket.socket()
    holder.bind(("127.0.0.1", 0))
    holder.listen()
    port = holder.getsockname()[1]
    data_dir = tmp_path / "d"
    try:
        assert cli.main(["--data-dir", str(data_dir), "--port", str(port)]) == 1
    finally:
        holder.close()
    err = capsys.readouterr().err
    assert f"port {port}" in err
    assert "--port" in err
    assert fake_server.instances == []
    assert opened == []
    assert not (data_dir / LOCK_NAME).exists()


def test_port_held_by_bookvie_for_other_folder_exits_1(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    monkeypatch.setattr(cli.instance, "bind_socket", REAL_BIND)
    other = tmp_path / "other"
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(other))
    holder = REAL_BIND(0)
    port = holder.getsockname()[1]
    data_dir = tmp_path / "d"
    try:
        assert cli.main(["--data-dir", str(data_dir), "--port", str(port)]) == 1
    finally:
        holder.close()
    err = capsys.readouterr().err
    assert f"bookvie is already running for {other}" in err
    assert fake_server.instances == []
    assert not (data_dir / LOCK_NAME).exists()


def test_port_held_by_bookvie_for_same_folder_opens_it(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    monkeypatch.setattr(cli.instance, "bind_socket", REAL_BIND)
    data_dir = tmp_path / "d"
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(data_dir))
    monkeypatch.setattr(instance, "probe_pid", lambda port, timeout=0.5: None)
    holder = REAL_BIND(0)
    port = holder.getsockname()[1]
    try:
        assert cli.main(["--data-dir", str(data_dir), "--port", str(port)]) == 0
    finally:
        holder.close()
    assert (
        f"bookvie is already running, opening http://127.0.0.1:{port}/" in capsys.readouterr().err
    )
    assert opened == [f"http://127.0.0.1:{port}/"]
    assert fake_server.instances == []
    # No pid to hand the lock to: it is kept rather than deleted.
    assert json.loads((data_dir / LOCK_NAME).read_text()) == {"pid": os.getpid(), "port": port}


def test_port_held_by_bookvie_for_same_folder_with_dead_pid_keeps_lock(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    """Health reports a pid that is not alive: no hand-over, and the lock stays."""
    monkeypatch.setattr(cli.instance, "bind_socket", REAL_BIND)
    data_dir = tmp_path / "d"
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(data_dir))
    monkeypatch.setattr(instance, "probe_pid", lambda port, timeout=0.5: 424242)
    monkeypatch.setattr(instance, "pid_alive", lambda p: p == os.getpid())
    holder = REAL_BIND(0)
    port = holder.getsockname()[1]
    try:
        assert cli.main(["--data-dir", str(data_dir), "--port", str(port)]) == 0
    finally:
        holder.close()
    assert opened == [f"http://127.0.0.1:{port}/"]
    assert fake_server.instances == []
    assert json.loads((data_dir / LOCK_NAME).read_text()) == {"pid": os.getpid(), "port": port}


def test_port_held_by_bookvie_for_same_folder_gets_its_lock_back(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    """This launch took over a slow server's lock; the lock must name it again."""
    monkeypatch.setattr(cli.instance, "bind_socket", REAL_BIND)
    data_dir = tmp_path / "d"
    running = os.getppid()
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(data_dir))
    monkeypatch.setattr(instance, "probe_pid", lambda port, timeout=0.5: running)
    holder = REAL_BIND(0)
    port = holder.getsockname()[1]
    try:
        assert cli.main(["--data-dir", str(data_dir), "--port", str(port), "--no-browser"]) == 0
    finally:
        holder.close()
    assert fake_server.instances == []
    assert json.loads((data_dir / LOCK_NAME).read_text()) == {"pid": running, "port": port}


def test_losing_bind_does_not_sweep_or_create_anything(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    """The store opens only after the bind: a launch that loses it touches nothing."""
    monkeypatch.setattr(cli.instance, "bind_socket", REAL_BIND)
    data_dir = tmp_path / "d"
    (data_dir / ".staging").mkdir(parents=True)
    (data_dir / ".staging" / "live.zip").write_text("restore in flight")
    (data_dir / "library.json.tmpLIVE").write_text("commit in flight")
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(data_dir))
    monkeypatch.setattr(instance, "probe_pid", lambda port, timeout=0.5: os.getppid())
    holder = REAL_BIND(0)
    port = holder.getsockname()[1]
    try:
        assert cli.main(["--data-dir", str(data_dir), "--port", str(port), "--no-browser"]) == 0
    finally:
        holder.close()
    assert fake_server.instances == []
    assert (data_dir / "library.json.tmpLIVE").read_text() == "commit in flight"
    assert (data_dir / ".staging" / "live.zip").read_text() == "restore in flight"
    assert not (data_dir / "library.json").exists()
    assert not (data_dir / "covers").exists()


def test_main_release_waits_for_write_lock(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, opened: list[str]
) -> None:
    data_dir = tmp_path / "d"
    checks: dict[str, bool] = {}

    class Releasing(FakeServer):
        def run(self, sockets=None) -> None:
            write_lock = self.config.app.state.write_lock
            write_lock.acquire()
            thread = threading.Thread(target=self.release)
            thread.start()
            thread.join(0.3)
            checks["blocked"] = thread.is_alive() and (data_dir / LOCK_NAME).exists()
            write_lock.release()
            thread.join(5)
            checks["finished"] = not thread.is_alive()
            checks["removed"] = not (data_dir / LOCK_NAME).exists()

    monkeypatch.setattr(cli, "_Server", Releasing)
    assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 0
    assert checks == {"blocked": True, "finished": True, "removed": True}


def test_lock_released_when_server_raises(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, opened: list[str]
) -> None:
    class Boom(FakeServer):
        def run(self, sockets=None) -> None:
            raise RuntimeError("boom")

    monkeypatch.setattr(cli, "_Server", Boom)
    data_dir = tmp_path / "d"
    with pytest.raises(RuntimeError):
        cli.main(["--data-dir", str(data_dir), "--no-browser"])
    assert not (data_dir / LOCK_NAME).exists()


def test_release_keeps_a_lock_that_names_another_pid(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, opened: list[str]
) -> None:
    data_dir = tmp_path / "d"

    class Replaced(FakeServer):
        def run(self, sockets=None) -> None:
            (data_dir / LOCK_NAME).write_text(json.dumps({"pid": 4242, "port": 1}))

    monkeypatch.setattr(cli, "_Server", Replaced)
    cli.main(["--data-dir", str(data_dir), "--no-browser"])
    assert json.loads((data_dir / LOCK_NAME).read_text()) == {"pid": 4242, "port": 1}


def test_two_mains_racing_create_one_lock_and_one_server(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, opened: list[str]
) -> None:
    data_dir = tmp_path / "d"
    data_dir.mkdir()
    loser_done = threading.Event()
    created: list[str] = []
    real_acquire = instance.acquire_lock

    def acquire(d: Path, port: int):
        info = real_acquire(d, port)
        created.append("won" if info else "lost")
        return info

    class Blocking(FakeServer):
        def run(self, sockets=None) -> None:
            super().run(sockets)
            loser_done.wait(10)

    def probe(port: int, timeout: float = 0.5) -> str | None:
        servers = FakeServer.instances
        return str(data_dir) if servers and servers[0].started else None

    FakeServer.instances = []
    monkeypatch.setattr(cli, "_Server", Blocking)
    monkeypatch.setattr(instance, "acquire_lock", acquire)
    monkeypatch.setattr(instance, "probe_health", probe)
    barrier = threading.Barrier(2)
    codes: list[int] = []

    def launch() -> None:
        barrier.wait()
        code = cli.main(["--data-dir", str(data_dir), "--no-browser", "--port", "8799"])
        codes.append(code)
        if len(codes) == 1:
            loser_done.set()

    threads = [threading.Thread(target=launch) for _ in range(2)]
    for t in threads:
        t.start()
    for t in threads:
        t.join(15)
    assert created.count("won") == 1
    assert len(FakeServer.instances) == 1
    assert codes == [0, 0]
    assert not (data_dir / LOCK_NAME).exists()


def test_shutdown_waits_for_write_lock_then_removes_lock(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The real _Server: shutdown takes the write lock before releasing."""

    async def base_shutdown(self, sockets=None) -> None:
        return None

    monkeypatch.setattr(cli.uvicorn.Server, "shutdown", base_shutdown)
    data_dir = tmp_path / "d"
    data_dir.mkdir()
    assert instance.acquire_lock(data_dir, 8799) is not None
    write_lock = threading.Lock()

    def release() -> None:
        with write_lock:
            instance.release_lock(data_dir, os.getpid())

    config = cli.uvicorn.Config(lambda *a: None, host="127.0.0.1", port=8799)
    server = cli._Server(config, release=release)
    write_lock.acquire()
    done = threading.Event()
    thread = threading.Thread(target=lambda: (asyncio.run(server.shutdown()), done.set()))
    thread.start()
    assert not done.wait(0.3)
    assert (data_dir / LOCK_NAME).exists()
    write_lock.release()
    assert done.wait(5)
    thread.join()
    assert not (data_dir / LOCK_NAME).exists()


# --- Story 1.4: the one-file store ----------------------------------------

EMPTY_LIBRARY = (
    b'{\n  "schemaVersion": 7,\n  "mainBookId": null,\n  "upNextBookId": null,\n'
    b'  "upNextChosenByHand": false,\n  "upNextFilledByFinish": false,\n'
    b'  "sideReadBookIds": [],\n  "sequences": [],\n  "books": []\n}\n'
)


def test_start_creates_library_and_wires_the_store(
    tmp_path: Path, fake_server: type[FakeServer], opened: list[str]
) -> None:
    data_dir = tmp_path / "d"
    assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 0
    assert (data_dir / "library.json").read_bytes() == EMPTY_LIBRARY
    assert (data_dir / "covers").is_dir() and (data_dir / ".staging").is_dir()
    state = fake_server.instances[0].config.app.state
    assert state.store.data_dir == data_dir
    assert state.write_lock is state.store.lock


def test_newer_library_exits_1_without_serving(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    data_dir.mkdir()
    raw = EMPTY_LIBRARY.replace(b'"schemaVersion": 7', b'"schemaVersion": 8')
    (data_dir / "library.json").write_bytes(raw)
    assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 1
    err = capsys.readouterr().err.strip().splitlines()
    assert err == [
        f"bookvie: {data_dir / 'library.json'}: has schemaVersion 8, which is newer than "
        "this bookvie supports (7); update bookvie"
    ]
    assert (data_dir / "library.json").read_bytes() == raw
    assert fake_server.instances == []
    assert not (data_dir / LOCK_NAME).exists()
    assert sorted(p.name for p in data_dir.iterdir()) == ["library.json"]


def test_invalid_library_exits_1_and_releases_the_lock(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    data_dir.mkdir()
    (data_dir / "library.json").write_bytes(b"{oops")
    assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 1
    (line,) = capsys.readouterr().err.strip().splitlines()
    assert line.startswith(f"bookvie: {data_dir / 'library.json'}: is not valid JSON")
    assert (data_dir / "library.json").read_bytes() == b"{oops"
    assert not (data_dir / LOCK_NAME).exists()
    assert fake_server.instances == []


def test_a_v4_library_missing_favourite_exits_1_without_serving(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    """Story 16.1 AC-1: a v4 Book without ``favourite`` is refused, nothing changed."""
    data_dir = tmp_path / "d"
    builder = LibraryBuilder()
    builder.book(title="Dune")
    path = builder.write(data_dir)
    doc = json.loads(path.read_bytes())
    del doc["books"][0]["favourite"]
    raw = json.dumps(doc).encode()
    path.write_bytes(raw)

    assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 1

    (line,) = capsys.readouterr().err.strip().splitlines()
    assert line.startswith(f"bookvie: {path}: is not a valid library: ")
    assert "favourite" in line
    assert path.read_bytes() == raw
    assert not (data_dir / LOCK_NAME).exists()
    assert fake_server.instances == []
    assert opened == []


def test_unwritable_data_dir_exits_1_before_the_lock(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    claims: list[Path] = []
    monkeypatch.setattr(instance, "claim_lock", lambda d, p: claims.append(d))
    data_dir = tmp_path / "d"
    data_dir.mkdir()
    data_dir.chmod(0o500)
    try:
        assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 1
    finally:
        data_dir.chmod(0o700)
    assert capsys.readouterr().err.strip() == f"bookvie: {data_dir}: is not writable"
    assert claims == []
    assert list(data_dir.iterdir()) == []


def test_unwritable_parent_exits_1(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    parent = tmp_path / "p"
    parent.mkdir()
    parent.chmod(0o500)
    try:
        assert cli.main(["--data-dir", str(parent / "d"), "--no-browser"]) == 1
    finally:
        parent.chmod(0o700)
    assert str(parent / "d") in capsys.readouterr().err
    assert not (parent / "d").exists()


def test_losing_launch_does_not_sweep_the_live_servers_temp_files(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    fake_server: type[FakeServer],
    opened: list[str],
) -> None:
    data_dir = tmp_path / "d"
    _write_lock(data_dir, os.getpid(), 8111, age=60)
    (data_dir / "library.json.tmpLIVE").write_text("in flight")
    monkeypatch.setattr(instance, "probe_health", lambda port, timeout=0.5: str(data_dir))
    assert cli.main(["--data-dir", str(data_dir), "--no-browser"]) == 0
    assert (data_dir / "library.json.tmpLIVE").read_text() == "in flight"
    assert not (data_dir / "library.json").exists()


def test_real_process_start_on_empty_folder(tmp_path: Path) -> None:
    import signal
    import subprocess
    import sys

    data_dir = tmp_path / "data"
    port = _free_port()
    env = os.environ | {"HOME": str(tmp_path / "home")}
    cmd = [sys.executable, "-m", "bookvie.cli", "--no-browser",
           "--port", str(port), "--data-dir", str(data_dir)]  # fmt: skip
    server = subprocess.Popen(cmd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    try:
        wait_for_health(server, port, data_dir)
        assert (data_dir / "library.json").read_bytes() == EMPTY_LIBRARY
        assert (data_dir / "covers").is_dir()
        assert list((data_dir / ".staging").iterdir()) == []
        server.send_signal(signal.SIGTERM)
        server.wait(timeout=20)
    finally:
        if server.poll() is None:
            server.kill()
            server.wait()
    assert (data_dir / "library.json").read_bytes() == EMPTY_LIBRARY
    assert not list(data_dir.glob("library.json.tmp*"))
    assert not (data_dir / LOCK_NAME).exists()
