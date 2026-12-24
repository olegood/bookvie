---
name: bookvie
description: Personal, local-first web app for one reader's home library and reading, on the desktop and on a phone. Birch Morning direction — bright, flat, Nordic; a pale birch bookcase where unread books stand out as outlines and finished books step back, faded.
status: final
updated: 2026-12-24
colors:
  # Light theme (default tokens). Dark twins carry the -dark suffix.
  page: '#F6F4EF'
  surface: '#FFFFFF'
  surface-inset: '#FAF9F6'
  line: '#E4DFD5'
  input-border: '#8A8273'
  ink: '#2B2E2A'
  ink-secondary: '#5F635C'
  ink-tertiary: '#666961'
  accent: '#557059'
  on-accent: '#FFFFFF'
  accent-soft: '#E3EBE2'
  focus-halo: 'rgba(85,112,89,0.16)'
  marker-up-next: '#5A7D98'
  marker-waiting: '#8C7B5C'
  marker-ring: '#FDFCF9'
  # Fills the favourite star and nothing else (Colors -> Favourite gold).
  favourite: '#9A7120'
  shelf-wall: '#EFEAE0'
  shelf-wall-line: '#E2DBCD'
  birch-plank: '#E9DCC3'
  birch-edge: '#D5C3A2'
  spine-unread-fill: '#FDFCF9'
  spine-unread-outline: '#8A8273'
  spine-unread-text: '#77716A'
  page-dark: '#191B18'
  surface-dark: '#222520'
  surface-inset-dark: '#1D201B'
  line-dark: '#343831'
  input-border-dark: '#767A6F'
  ink-dark: '#ECEAE3'
  ink-secondary-dark: '#B3B7AD'
  ink-tertiary-dark: '#9A9E94'
  accent-dark: '#93B597'
  on-accent-dark: '#142017'
  accent-soft-dark: '#2C3A2E'
  focus-halo-dark: 'rgba(147,181,151,0.18)'
  marker-up-next-dark: '#8EADC6'
  marker-waiting-dark: '#A8987A'
  marker-ring-dark: '#191B18'
  favourite-dark: '#D2A54E'
  shelf-wall-dark: '#1E201C'
  shelf-wall-line-dark: '#2E312B'
  birch-plank-dark: '#6E604B'
  birch-edge-dark: '#4E4433'
  spine-unread-fill-dark: '#252822'
  spine-unread-outline-dark: '#70766A'
  spine-unread-text-dark: '#A39E92'
  # Read-spine edge line: fixed per theme, independent of the fill (>= 3:1 vs shelf-wall for any fill).
  spine-edge: '#5E584D'
  spine-edge-dark: '#858A7F'
  # The label strip and label are theme-independent. A book's stored color is too; a finished Book draws it
  # faded toward the current theme's shelf-wall (components.finished), so its fill differs by theme.
  spine-label-strip: '#FBF8F1'
  spine-label: '#2B2E2A'
  spine-sage: '#749076'
  spine-slate: '#5B7590'
  spine-clay: '#9B6753'
  spine-ochre: '#B48A45'
  spine-plum: '#7A6283'
  spine-teal: '#4B7C7B'
  spine-moss: '#6C7650'
  spine-stone: '#6F7375'
typography:
  wordmark:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 20px
    fontWeight: '600'
    letterSpacing: -0.01em
  nav:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 14.5px
    fontWeight: '400'
  nav-active:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 14.5px
    fontWeight: '600'
  page-title:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 22px
    fontWeight: '600'
    lineHeight: '1.25'
  page-header:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 15px
    fontWeight: '500'
    lineHeight: '1.4'
  panel-heading:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.3'
  book-title-lg:
    fontFamily: 'ui-serif, Georgia, "Iowan Old Style", serif'
    fontSize: 34px
    fontWeight: '500'
    lineHeight: '1.1'
    letterSpacing: -0.01em
  book-title-md:
    fontFamily: 'ui-serif, Georgia, "Iowan Old Style", serif'
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.2'
  book-title-sm:
    fontFamily: 'ui-serif, Georgia, "Iowan Old Style", serif'
    fontSize: 15.5px
    fontWeight: '400'
    lineHeight: '1.25'
  author:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.4'
  gauge-figure:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 44px
    fontWeight: '300'
    lineHeight: '1'
    letterSpacing: -0.02em
  page-field:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 18px
    fontWeight: '400'
  pile-text:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 17px
    fontWeight: '400'
    lineHeight: '1.6'
  body:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 15px
    fontWeight: '400'
    lineHeight: '1.55'
  body-sm:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  meta:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '1.45'
  section-label:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 12px
    fontWeight: '600'
    letterSpacing: 0.08em
  spine-label:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 12px
    letterSpacing: 0.02em
rounded:
  plank: 2px
  spine: 3px 3px 0 0
  cover: 4px
  sm: 6px
  md: 9px
  lg: 12px
  xl: 14px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
  '7': 32px
  '8': 36px
  page-x: 36px
  page-top: 24px
  side-column: 320px
  topbar-height: 60px
  min-viewport: 1024px
  cover-main-width: 200px
  cover-main-height: 300px
  spine-width: 28px
  spine-gap: 4px
  spine-height-min: 120px
  spine-height-max: 200px
  spine-height-step: 8px
  spine-label-strip-top: 8px
  spine-label-strip-top-marked: 20px
  spine-label-strip-max: 96px
  shelf-row-height: 204px
components:
  top-nav:
    background: '{colors.surface-inset}'
    border-bottom: '1px solid {colors.line}'
    height: '{spacing.topbar-height}'
    item: '{typography.nav}'
    item-active: '{typography.nav-active}'
    item-active-indicator: '2px solid {colors.accent}'
  theme-toggle:
    background: '{colors.surface}'
    border: '1px solid {colors.input-border}'
    radius: '{rounded.md}'
    option-selected-background: '{colors.accent-soft}'
    option-selected-foreground: '{colors.ink}'
    option-selected-indicator: '2px solid {colors.accent}'
  button-primary:
    background: '{colors.accent}'
    foreground: '{colors.on-accent}'
    radius: '{rounded.md}'
    height: 42px
  button-secondary:
    background: '{colors.surface-inset}'
    foreground: '{colors.ink}'
    border: '1px solid {colors.input-border}'
    radius: '{rounded.md}'
  back-to-top:
    background: '{colors.surface-inset}'
    foreground: '{colors.ink}'
    border: '1px solid {colors.input-border}'
    radius: '{rounded.md}'
    height: 42px
    offset-bottom: '{spacing.6}'
    offset-right: '{spacing.page-x}'
    gap: '{spacing.2}'
    glyph: '↑'
  link:
    foreground: '{colors.accent}'
    decoration: 'underline 1px, offset 3px'
  text-field:
    background: '{colors.surface}'
    border: '1.5px solid {colors.input-border}'
    border-focus: '1.5px solid {colors.accent}'
    halo-focus: '0 0 0 4px {colors.focus-halo}'
    border-invalid: '2px solid {colors.ink}'
    radius: '{rounded.md}'
    label: '{typography.body-sm}'
    label-color: '{colors.ink-secondary}'
    placeholder-color: '{colors.ink-tertiary}'
  sort-direction-toggle:
    background: '{colors.surface-inset}'
    foreground: '{colors.ink}'
    border: '1.5px solid {colors.input-border}'
    radius: '0 {rounded.md} {rounded.md} 0'
    height: 42px
    padding: '0 {spacing.3}'
    gap: '{spacing.1}'
    label: '{typography.body-sm}'
    glyph-color: '{colors.ink-secondary}'
  checkbox:
    control: native
    size: 16px
    accent: '{colors.accent}'
    label: '{typography.body-sm}'
    label-color: '{colors.ink}'
    label-gap: '{spacing.2}'
  main-book-card:
    background: '{colors.surface}'
    border: '1px solid {colors.line}'
    radius: '{rounded.xl}'
    padding: '28px 32px'
    cover-width: '{spacing.cover-main-width}'
    cover-height: '{spacing.cover-main-height}'
    cover-radius: '{rounded.cover}'
    eyebrow: '{typography.section-label}'
    eyebrow-color: '{colors.accent}'
    title: '{typography.book-title-lg}'
    author: '{typography.author}'
    author-color: '{colors.ink-secondary}'
  gauge:
    track: '{colors.accent-soft}'
    fill: '{colors.accent}'
    height: 14px
    radius: 7px
    figure: '{typography.gauge-figure}'
  page-field:
    background: '{colors.surface}'
    border: '1.5px solid {colors.input-border}'
    border-focus: '1.5px solid {colors.accent}'
    halo-focus: '0 0 0 4px {colors.focus-halo}'
    radius: '{rounded.md}'
    height: 42px
    width: 110px
    text: '{typography.page-field}'
    container-background: '{colors.surface-inset}'
    container-radius: '{rounded.lg}'
  re-entry-line:
    text: '{typography.body-sm}'
    foreground: '{colors.ink-secondary}'
    bullet: '{colors.ink-tertiary}'
  section-pane:
    background: '{colors.surface}'
    border: '1px solid {colors.line}'
    radius: '{rounded.xl}'
    padding: '20px 22px'
    heading: '{typography.section-label}'
    heading-color: '{colors.ink-tertiary}'
    row-divider: '1px solid {colors.line}'
    mini-bar-track: '{colors.accent-soft}'
    mini-bar-fill: '{colors.accent}'
  library-meter:
    track: '{colors.line}'
    fill: '{colors.accent}'
    height: 4px
    width: 180px
    label: '{typography.meta}'
  bookcase:
    background: '{colors.shelf-wall}'
    border: '1px solid {colors.shelf-wall-line}'
    radius: '{rounded.xl}'
    row-height: '{spacing.shelf-row-height}'
    plank-face: '{colors.birch-plank}'
    plank-edge: '4px solid {colors.birch-edge}'
    plank-radius: '{rounded.plank}'
    plank-height: 12px
    heading: '{typography.section-label}'
  spine:
    width: '{spacing.spine-width}'
    gap: '{spacing.spine-gap}'
    height-min: '{spacing.spine-height-min}'
    height-max: '{spacing.spine-height-max}'
    height-step: '{spacing.spine-height-step}'
    height-title-ratio: 0.3
    max-label-lines: 1
    label-overflow: ellipsis
    radius: '{rounded.spine}'
    label: '{typography.spine-label}'
    label-color: '{colors.spine-label}'
    label-strip: '{colors.spine-label-strip}'
    label-strip-width: 16px
    label-strip-radius: 2px
    label-strip-end-padding: 4px
    label-strip-top: '{spacing.spine-label-strip-top}'
    label-strip-top-marked: '{spacing.spine-label-strip-top-marked}'
    label-strip-max-length: '{spacing.spine-label-strip-max}'
    read-edge: '1px solid {colors.spine-edge}'
    main-fill-line: '2px solid {colors.spine-edge}'
    unread-fill: '{colors.spine-unread-fill}'
    unread-outline: '1.5px solid {colors.spine-unread-outline}'
    unread-text: '{colors.spine-unread-text}'
    marker-size: 7px
    marker-ring: '1.5px solid {colors.marker-ring}'
    marker-up-next: '{colors.marker-up-next}'
    marker-waiting: '{colors.marker-waiting}'
    marker-main: '{colors.spine-unread-text}'
    focus-ring: '0 0 0 2px {colors.page}, 0 0 0 4px {colors.accent}'
  finished:
    # Finished Books step back (finished-books-fade plan D3-D5, D8, D14). Mirrored in tokens.css.
    # A finished fill is color-mix(in srgb, <book color> (100% - spine-fade), <the theme's shelf-wall>).
    spine-fade: 50%
    fade-target: '{colors.shelf-wall}'
    cover-filter: grayscale(1)
    cover-wash: 20%
    cover-wash-color: '{colors.shelf-wall}'
    reink-line: '2px solid {colors.spine-edge}'
  finished-stamp:
    # The one finished mark, on covers only (plan D6, D7, D9, D10). The same in both themes.
    paper: '{colors.spine-label-strip}'
    # Stamp navy: a literal, not a colors primitive, like dev amber (Colors -> Stamp navy).
    ink: '#2F4A6D'
    rotate: -12deg
    halo: '1.5px {colors.spine-label-strip}'
    word: FINISHED
    font-family: 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'
    font-weight: '800'
    line-height: '1'
    font-size: 14px
    letter-spacing: 0.18em
    paper-padding: 3px
    outer-rule: 2px
    inner-rule: 1px
    word-padding: '5px 11px 4px'
    mini-font-size: 5.5px
    mini-letter-spacing: 0.06em
    mini-paper-padding: 1px
    mini-outer-rule: 1px
    mini-inner-rule: 1px
    mini-word-padding: '2px 2px 1px'
  spine-popover:
    background: '{colors.surface}'
    border: '1px solid {colors.line}'
    radius: '{rounded.lg}'
    width: 500px
    max-width: 'calc(100vw - 32px)'
    title: '{typography.book-title-md}'
    swatch-size: 16px
  side-panel:
    background: '{colors.surface}'
    border-left: '1px solid {colors.line}'
    width: 440px
    heading: '{typography.panel-heading}'
  dialog:
    background: '{colors.surface}'
    border: '1px solid {colors.line}'
    radius: '{rounded.lg}'
    heading: '{typography.panel-heading}'
  scrim:
    light: 'rgba(43,46,42,0.24)'
    dark: 'rgba(25,27,24,0.60)'
  card-note:
    background: '{colors.surface}'
    border: '1px solid {colors.line}'
    radius: '{rounded.lg}'
    text: '{typography.body}'
    page-ref: '{typography.meta}'
    page-ref-color: '{colors.ink-tertiary}'
    saved-count: '{typography.meta}'
    saved-count-color: '{colors.ink-tertiary}'
  list-view-row:
    divider: '1px solid {colors.line}'
    text: '{typography.body-sm}'
    title: '{typography.book-title-sm}'
  catalog-tile:
    cover-min-width: 140px
    cover-ratio: '2 / 3'
    column-gap: '{spacing.6}'
    row-gap: '{spacing.7}'
    caption-gap: '{spacing.2}'
    cover-radius: '{rounded.cover}'
    cover-edge: '1px solid {colors.line}'
    cover-loading: '{colors.surface-inset}'
    title: '{typography.book-title-sm}'
    title-weight: '600'
    title-color: '{colors.ink}'
    author: '{typography.body-sm}'
    author-color: '{colors.ink-secondary}'
    max-caption-lines: 1
    caption-overflow: ellipsis
    reading-bar-height: 5px
    reading-bar-gap: 6px
    reading-bar-slot: 11px
    reading-bar-track: '{colors.accent-soft}'
    reading-bar-fill: '{colors.accent}'
    typeset-edge: '1px solid {colors.spine-edge}'
    typeset-plate: '{colors.spine-label-strip}'
    typeset-plate-inset: 10px
    typeset-plate-top: 34px
    typeset-plate-radius: 2px
    typeset-title: '{typography.book-title-sm}'
    typeset-text: '{colors.spine-label}'
    typeset-unread-fill: '{colors.spine-unread-fill}'
    typeset-unread-outline: '1.5px solid {colors.spine-unread-outline}'
    typeset-unread-text: '{colors.spine-unread-text}'
  monthly-bar:
    fill: '{colors.accent}'
    track: '{colors.accent-soft}'
    label: '{typography.meta}'
    # Epic 17: a bar with finishes is a toggle button (EXPERIENCE.md -> Stats).
    selected-ring: '{components.highlight-ring.ring}'
    selected-label: '{colors.ink}'
    selected-label-weight: '600'
    dimmed-fill-opacity: 0.35
    selected-focus-offset: 6px
  stats-finished-row:
    divider: '1px solid {colors.line}'
    padding-y: '{spacing.2}'
    gap: '{spacing.3}'
    thumbnail-width: 44px
    thumbnail-height: 64px
    thumbnail-radius: '{rounded.cover}'
    thumbnail-edge: '1px solid {colors.line}'
    typeset-edge: '{components.catalog-tile.typeset-edge}'
    typeset-plate: '{colors.spine-label-strip}'
    typeset-plate-inset: 5px
    typeset-plate-top: 19px
    typeset-plate-height: 18px
    title: '{typography.book-title-sm}'
    title-weight: '600'
    title-color: '{colors.ink}'
    author: '{typography.body-sm}'
    author-color: '{colors.ink-secondary}'
    meta: '{typography.meta}'
    meta-color: '{colors.ink-secondary}'
    star-size: 14px
    star-gap: 2px
    star-on: '{colors.accent}'
    star-off: '{colors.input-border}'
  chip:
    background: '{colors.surface-inset}'
    border: '1px solid {colors.input-border}'
    radius: '{rounded.full}'
    text: '{typography.meta}'
    selected-background: '{colors.accent-soft}'
    selected-border: '2px solid {colors.accent}'
  focus-ring:
    outline: '2px solid {colors.accent}'
    offset: 2px
  highlight-ring:
    ring: '0 0 0 2px {colors.page}, 0 0 0 4px {colors.accent}'
  favicon:
    viewbox: '0 0 32 32'
    fill: '{colors.accent}'
    fill-dark: '{colors.accent-dark}'
    dev-fill: '#8C5E0E'
    dev-fill-dark: '#EBC27A'
  dev-pill:
    background: '#8C5E0E'
    background-dark: '#EBC27A'
    foreground: '#FFFFFF'
    foreground-dark: '#191B18'
    text: '{typography.section-label}'
    radius: '{rounded.sm}'
    padding: '4px 7px'
    gap: '{spacing.2}'
  update-notice:
    background: '{colors.surface}'
    border-bottom: '1px solid {colors.line}'
    padding: '10px {spacing.page-x}'
    gap: '{spacing.4}'
    text: '{typography.body-sm}'
    text-color: '{colors.ink}'
    button-height: 30px
  about-card:
    heading: '{typography.section-label}'
    heading-color: '{colors.ink-tertiary}'
    text: '{typography.body-sm}'
    text-color: '{colors.ink-secondary}'
  dropbox-backup-line:
    text: '{typography.meta}'
    text-color: '{colors.ink-tertiary}'
    text-color-strong: '{colors.ink}'
    margin-top: '{spacing.1}'
  card-notes-view-toggle:
    background: '{colors.surface}'
    border: '1px solid {colors.input-border}'
    radius: '{rounded.md}'
    option-selected-background: '{colors.accent-soft}'
    option-selected-foreground: '{colors.ink}'
    option-selected-indicator: '2px solid {colors.accent}'
  card-notes-count-line:
    text: '{typography.meta}'
    text-color: '{colors.ink-tertiary}'
  card-note-box:
    # The box is a Book's object: its front, label, cards and pill look the same in both themes, like a spine.
    # The hex values below are fixed literals, not the light theme's tokens: never use the theme's custom properties for them.
    width: 216px
    height: 196px
    radius: '{rounded.lg}'
    column-gap: '{spacing.6}'
    row-gap: '{spacing.8}'
    front-height: 116px
    front-radius: '6px 6px 12px 12px'
    front-padding: 14px
    label-background: '{colors.spine-label-strip}'
    label-radius: '{rounded.cover}'
    label-padding: '10px 12px'
    label-gap: '{spacing.1}'
    title: '{typography.book-title-sm}'
    title-color: '{colors.spine-label}'
    max-title-lines: 2
    count: '{typography.meta}'
    count-color: '#5F635C'
    card-background: '#FFFFFF'
    card-border: '1px solid #E4DFD5'
    card-width: 176px
    card-height: 96px
    card-inset: 20px
    card-radius: '{rounded.cover}'
    card-top: 70px
    card-step: 8px
    pile-steps: '1, 3, 5, 7'
    pill-background: '#E3EBE2'
    pill-foreground: '{colors.spine-label}'
    pill-dot: '#557059'
    pill-dot-size: 6px
    pill-radius: '{rounded.full}'
    pill-text: '{typography.meta}'
    pill-weight: '600'
    pill-height: 22px
    pill-padding: '0 {spacing.2}'
    lift: -6px
    fade: 0.38
    transition: 150ms ease-out
    focus-ring: '2px solid {colors.accent}'
    focus-offset: 4px
  open-box-strip:
    height: 8px
  favourite-star:
    # One SVG star path, filled when starred, outlined when not.
    on: '{colors.favourite}'
    on-dark: '{colors.favourite-dark}'
    off-stroke: '{colors.ink-secondary}'
    stroke-width: 1.8px
    button-size: 34px
    row-target: 24px
    tile-target: 32px
    detail-size: 18px
    popover-size: 16px
    row-size: 15px
    tile-size: 22px
    tile-inset: 8px
    # On covers and spines the background is a book's, so these are fixed, like the stamp's paper.
    tile-on: '#9A7120'
    tile-off: '#5F635C'
    tile-halo: '1.5px {colors.spine-label-strip} outside the star edge, glow 0 0 1.5px {colors.spine-label-strip}'
    spine-mark-size: 16px
    spine-mark-star: 12px
    spine-mark-background: '{colors.spine-label-strip}'
    spine-mark-radius: 2px
    spine-mark-bottom: 6px
    spine-mark-star-color: '{components.favourite-star.tile-on}'
  sequence-bar:
    # Epic 19. A segment is a spine lying on its side: the same fill, edge and unread outline.
    height: 20px
    height-open: 28px
    gap: '{spacing.1}'
    segment-min-width: 16px
    segment-radius: '{rounded.cover}'
    read-edge: '1px solid {colors.spine-edge}'
    unread-fill: '{colors.spine-unread-fill}'
    unread-outline: '1.5px solid {colors.spine-unread-outline}'
    fill-line: '2px solid {colors.spine-edge}'
    number: '{typography.meta}'
    number-color: '{colors.ink-tertiary}'
    number-current-color: '{colors.ink}'
    number-current-weight: '600'
    number-gap: 6px
  sequence-card:
    background: '{colors.surface}'
    border: '1px solid {colors.line}'
    radius: '{rounded.xl}'
    padding: '22px 24px'
    gap: '{spacing.4}'
    # Serif at a size of its own: literals, not typography primitives, so tokens.css doesn't change.
    name-family: 'ui-serif, Georgia, "Iowan Old Style", serif'
    name-size: 22px
    name-line-height: 28px
    name-weight: '500'
    name-color: '{colors.ink}'
    numbers: '{typography.body-sm}'
    numbers-color: '{colors.ink-secondary}'
  sequence-pane:
    padding: '20px 24px 24px'
    name-size: 20px
    name-line-height: '1.2'
    name-weight: '500'
    place: '{typography.body-sm}'
    place-color: '{colors.ink-secondary}'
  sequence-row:
    divider: '1px solid {colors.line}'
    padding: '12px 18px 12px 14px'
    gap: 14px
    current-background: '{colors.surface-inset}'
    handle-color: '{colors.input-border}'
    handle-target: 24px
    thumbnail-width: 44px
    thumbnail-height: 64px
    title: '{typography.book-title-md}'
    meta: '{typography.body-sm}'
    meta-color: '{colors.ink-secondary}'
    status-main-color: '{colors.accent}'
    status-main-weight: '600'
    button-size: 32px
    button-gap: 6px
    drag-opacity: 0.5
    drop-line: '2px solid {colors.accent}'
    status-inline-min: 840px
  # Phone layout only (Layout & Spacing -> Phone layout). The desktop never uses these.
  phone:
    page-padding: '{spacing.4}'
    block-gap: '{spacing.4}'
    card-padding: '{spacing.4}'
    control-min-height: 44px
    button-height: 48px
    pile-button-height: 56px
    search-label: '{typography.body-sm}'
  bottom-bar:
    background: '{colors.surface-inset}'
    border-top: '1px solid {colors.line}'
    height: 64px
    icon-size: 24px
    icon-stroke: 1.7px
    label-size: 12px
    label-line-height: 16px
    color: '{colors.ink-secondary}'
    active-color: '{colors.accent}'
    active-weight: '600'
    active-line: '2px solid {colors.accent}'
  bottom-sheet:
    background: '{colors.surface}'
    radius: '{rounded.xl} {rounded.xl} 0 0'
    heading: '{typography.panel-heading}'
    padding-x: '{spacing.4}'
    row-height: 52px
    row-divider: '1px solid {colors.line}'
    top-gap: 70px
  full-screen-header:
    background: '{colors.surface-inset}'
    border-bottom: '1px solid {colors.line}'
    height: 64px
    padding-x: '{spacing.4}'
    heading: '{typography.panel-heading}'
---

# bookvie — Design Spine

Visual identity. Behavior lives in [EXPERIENCE.md](./EXPERIENCE.md). Mocks illustrate this spine; they are not the contract. If a mock and a spine disagree, the spine wins.

- Key screens: [Home](mockups/key-home.html), [Catalog](mockups/key-catalog.html), [Book detail](mockups/key-book-detail.html).
- Phone screens: [phone-layout](mockups/phone-layout.html).
- Direction reference: [Birch Morning v2](mockups/birch-v2-light-dark.html) (mood only; superseded wherever it differs from this spine).

## Brand & Style

Calm and focused. bookvie is a reader's own room in the morning: bright, flat, Nordic, pale birch wood and soft sage. The product is one person's home library, so the look stays quiet and personal rather than app-like.

The central image is the bookcase. Books stand on birch planks as narrow spines. An unread book is a crisp outline that stands out; a finished book steps back, its color faded toward the wall, its cover gray and stamped FINISHED. The eye goes to what's left to read, and the visible reward is that set of outlines getting smaller. Re-reading a finished book inks its color back in, up to the page reached. There is no other reward: no confetti, no achievement badges, no streaks, no praise. The FINISHED stamp is a status mark, like the reading bar, not a prize.

This reverses the founding image on purpose (Oleg, 2026-12-21): the old wording, the reasons and every rule it changed are in Direction history → Finished books fade.

Style rules in one line each:

- Flat surfaces separated by hairlines and tone, not shadows.
- Sans-serif for everything the app says; serif only for book titles, which belong to the books, and for the names the reader gives to sequences of books.
- One accent, sage, meaning "your action" and "your progress". A development server adds one more color, dev amber, and only to say "this is not your real library" (Colors → Dev amber). Production never shows it. A filled favourite star is gold (Colors → Favourite gold); gold is never text, a border, a background or a message. The FINISHED stamp is navy (Colors → Stamp navy), and navy is used for nothing else.
- Color on the shelf belongs to the books. Chrome stays neutral so the spines carry the color.
- Light and dark themes share one layout. Dark is the same room in the evening: the birch plank becomes walnut, and finished spines fade toward the evening wall, so they sink into it instead of glowing.

## Colors

Light values first, dark twins (`-dark` suffix) second. All load-bearing text pairs meet WCAG AA (4.5:1) and all load-bearing non-text pairs meet 3:1, in both themes.

| Token | Light | Dark | Use | Not for |
|---|---|---|---|---|
| `page` | `#F6F4EF` | `#191B18` | App background; inner band of the spine focus and highlight rings | Cards |
| `surface` | `#FFFFFF` | `#222520` | Cards, popover, dialogs, side panel | — |
| `surface-inset` | `#FAF9F6` | `#1D201B` | Top bar, page-field container, secondary buttons | — |
| `line` | `#E4DFD5` | `#343831` | Decorative hairlines, card borders, meter track | Field borders, unread spine outline |
| `input-border` | `#8A8273` | `#767A6F` | Borders of every text field, select, toggle group, chip and secondary button; star outlines | Decoration |
| `ink` | `#2B2E2A` | `#ECEAE3` | Body text, headings, invalid-field border, failure messages | — |
| `ink-secondary` | `#5F635C` | `#B3B7AD` | Authors, re-entry line, inactive nav, field labels | — |
| `ink-tertiary` | `#666961` | `#9A9E94` | Section labels, hints, page refs, placeholders, "×" glyph | Text on `accent-soft` |
| `accent` (sage) | `#557059` | `#93B597` | Primary buttons; gauge, mini-bar, meter and monthly-bar fill; active nav underline, selected-option indicator, links, focus ring, highlight ring; search matches (the `<mark>` underline, a Card note box's match-pill dot) | Decoration, warnings |
| `on-accent` | `#FFFFFF` | `#142017` | Text on `accent` | — |
| `accent-soft` | `#E3EBE2` | `#2C3A2E` | Gauge, mini-bar and monthly-bar tracks; selected toggle option and chip fill (always with the `accent` indicator) | Selection on its own |
| `focus-halo` | `rgba(85,112,89,.16)` | `rgba(147,181,151,.18)` | Soft halo around a focused field (decorative; the `accent` border carries the contrast) | — |
| `marker-up-next` (sky) | `#5A7D98` | `#8EADC6` | Dot on the Up next spine | Text |
| `marker-waiting` (sand) | `#8C7B5C` | `#A8987A` | Dot on Waiting-for-you spines | Text |
| `marker-ring` | `#FDFCF9` | `#191B18` | 1.5px ring around every marker dot, so the dot reads on any spine color | — |
| `shelf-wall` | `#EFEAE0` | `#1E201C` | Bookcase background; what a finished Book's fill fades toward and the color of the wash on its gray cover (Finished fade) | — |
| `shelf-wall-line` | `#E2DBCD` | `#2E312B` | Bookcase border | — |
| `birch-plank` | `#E9DCC3` | `#6E604B` (walnut) | Plank face | — |
| `birch-edge` | `#D5C3A2` | `#4E4433` | Plank front edge | — |
| `spine-unread-fill` | `#FDFCF9` | `#252822` | Unread spine body | — |
| `spine-unread-outline` | `#8A8273` | `#70766A` | Unread spine outline (at least 3:1) | — |
| `spine-unread-text` | `#77716A` | `#A39E92` | Unread spine title, Main-book marker | — |
| `spine-edge` | `#5E584D` | `#858A7F` | 1px edge line on top and sides of every read spine, the fill line of the Main-book spine, and the re-ink line on a re-read spine or cover (at least 3:1 against `shelf-wall` for any fill) | Unread spines |
| `spine-label-strip` | `#FBF8F1` | same | Paper label plate behind the title on read and Main-book spines; the FINISHED stamp's paper | Unread spines |
| `spine-label` | `#2B2E2A` | same | Title text on the label strip | Text directly on a spine fill |

Markers (sky, sand) never carry meaning alone: the bookcase legend names them and every spine's accessible name states its status.

### Spine colors

Every Book has one color of its own, stored once and the same in both themes. A finished Book draws it faded (Finished fade, below). Precedence, highest first:

1. **User-set** — chosen in the edit-book form or the spine popover. Always wins, and stays when the cover changes.
2. **Cover-derived** ("From cover", automatic) — when the Book has a cover image and no user choice.
3. **Curated palette** — when there is no cover and no user choice.

**Cover rule.** Computed once when a cover is added or replaced, then stored on the Book. Downscale the cover to about 64px, ignore near-neutral pixels (HSL saturation < 0.15, or lightness < 0.10 or > 0.90), group the rest into 24 hue bins, and take the average color of the fullest bin: the dominant non-neutral color. Soften it by capping HSL saturation at 0.45. The result is used as is (no lightness change). A cover with no non-neutral pixels (black-and-white) falls back to the curated color.

**Curated rule.** A curated color is assigned when the Book is created and stored on the Book, so it survives export and restore and never changes between visits. The new Book takes the color after the last Book's curated color (the most recently created Book still in the library) in the order of the eight, wrapping from Stone to Sage. The first Book takes Sage, and so does a new Book whose last Book's curated color isn't one of the eight. So a new Book's curated color never repeats the one created just before it, even after a delete; deleting the most recent Book frees its color for the next.

**Exact color.** A Book's color is stored and offered exactly — user-set, cover-derived, or curated. No lightness nudge, no clamp: a pale yellow the user picks is pale yellow, a near-black is near-black. The stored value is the color itself; the hex field and the Change color swatches show it at full strength. Where a Book's color is drawn at full strength (a never-read Main book's fill, a re-read's re-ink, a sequence segment's progress, a Card note box), it is that color exactly. A finished spine shows it faded to mark a state, never to fix contrast. Accessibility never depends on the fill; it comes from two fixed parts drawn on every read spine:

1. **Edge line** — `{components.spine.read-edge}`, a fixed color per theme that meets 3:1 against `shelf-wall` for any fill, including near-white, near-black and the wall colors themselves (ratios in Contrast).
2. **Label strip** — the title sits on a `spine-label-strip` plate (paper, theme-independent) in `spine-label` ink: 12.97:1 on any fill. With the height rule in Layout & Spacing → Spine sizing, at least about 24% of every spine's length shows the exact color below the strip (35–70% on most spines). The worst case is a marked spine whose title just reaches the cap. A 6px band of color also shows along each side of the strip. Strip geometry: Components → Spine.

Curated palette (exact colors, unchanged by any rule except the finished fade). Contrast against the wall is shown for information only; the edge line provides the 3:1 contrast.

| Token | Hex | vs `shelf-wall` light | vs `shelf-wall` dark |
|---|---|---|---|
| `spine-sage` | `#749076` | 2.92 | 4.69 |
| `spine-slate` | `#5B7590` | 3.99 | 3.44 |
| `spine-clay` | `#9B6753` | 3.93 | 3.49 |
| `spine-ochre` | `#B48A45` | 2.63 | 5.21 |
| `spine-plum` | `#7A6283` | 4.49 | 3.05 |
| `spine-teal` | `#4B7C7B` | 3.92 | 3.49 |
| `spine-moss` | `#6C7650` | 4.03 | 3.40 |
| `spine-stone` | `#6F7375` | 3.99 | 3.43 |

### Finished fade

Finished Books step back so the unread ones stand out (plan D1–D5, D8, D11, D14). Tokens: `{components.finished}`. Mock: [finished-books-fade](mockups/finished-books-fade.html).

- **Spines.** A Book with a finished Reading (read-ever, EXPERIENCE.md → Book states) fills its spine with its color faded `{components.finished.spine-fade}` toward the current theme's `shelf-wall`: `color-mix(in srgb, <color> 50%, <shelf-wall>)`. It keeps its hue, so a teal book is still teal, only paler, and Change color still matters. The label strip, its label and `spine-edge` stay at full strength.
- **Covers.** Gray and washed, or faded if typeset, and stamped: Components → Finished covers and the stamp.
- **Re-ink.** While a finished Book has an unfinished Reading (Main or paused), its full color comes back up to its reading percentage, with `{components.finished.reink-line}` at that level; the rest stays faded. Spine → Re-read, Finished covers and the stamp → Re-ink and Sequence bar → Finished give the geometry. At 0% (a re-read just started) there is no re-ink and no line, on spines, covers and segments alike: the Book looks finished, with its marker.
- **Applied on top.** The fade, the gray and the wash are drawn over the stored color and the stored cover; nothing stored on the Book changes. The Change color swatches, the color line's swatch and the "From cover" dot show the full color (plan D11).
- **Where.** Everywhere a finished Book's spine or cover appears: the Bookcase (Catalog and Home's slice), the List view's mini spine glyph, the Spine popover's status glyph, the bookcase legend's "finished" swatch, Tiles, Book detail, Home (Main book card, Up next row, and the Up next suggestion on the empty Main book card), Sequences (rows and bar segments) and the Stats finished list (plan D2).
- **Not on Card notes.** A Card note box's front and the open box strip keep the Book's full color, read or unread: there the color names the Book, not its state (Oleg, 2026-12-21).

### Contrast (computed)

Text pairs (target 4.5):

| Pair | Light | Dark |
|---|---|---|
| `ink` on `page` | 12.51 | 14.40 |
| `ink` on `surface` | 13.75 | 12.89 |
| `ink-secondary` on `surface` | 6.13 | 7.61 |
| `ink-secondary` on `shelf-wall` | 5.11 | 8.05 |
| `ink-tertiary` on `surface` (hints, placeholders, "×") | 5.59 | 5.68 |
| `ink-tertiary` on `surface-inset` | 5.31 | 6.03 |
| `ink` on `surface-inset` (Sort direction toggle text) | 13.06 | 13.69 |
| `ink-secondary` on `surface-inset` (Sort direction toggle arrow) | 5.82 | 8.08 |
| `ink-tertiary` on `page` | 5.08 | 6.35 |
| `ink-tertiary` on `accent-soft` — not used | 4.59 | 4.39 ✗ |
| `accent` link on `surface` | 5.46 | 6.87 |
| `accent` status on `surface-inset` (the Main book's sequence row) | 5.18 | 7.29 |
| `ink-secondary` on `surface-inset` (that row's author line) | 5.82 | 8.08 |
| `on-accent` on `accent` (button label) | 5.46 | 7.45 |
| `ink` on `accent-soft` (selected toggle label) | 11.30 | 9.96 |
| `spine-unread-text` on `spine-unread-fill` | 4.70 | 5.60 |
| `spine-label` on `spine-label-strip` (any fill, theme-independent) | 12.97 | 12.97 |

Non-text pairs (target 3.0):

| Pair | Light | Dark |
|---|---|---|
| `spine-unread-outline` vs `shelf-wall` | 3.17 | 3.51 |
| `spine-unread-outline` vs `spine-unread-fill` | 3.71 | 3.19 |
| Read spine edge (`spine-edge`) vs `shelf-wall`, any fill (checked against near-white `#F5F0E6`, light yellow `#F2D35B`, near-black `#1A1A1A`, pure white, pure black, and the wall colors `#EFEAE0` and `#1E201C`) | 5.88 | 4.65 |
| Main-book spine outline (`spine-unread-outline`) vs `shelf-wall` | 3.17 | 3.51 |
| `marker-up-next` vs `marker-ring` | 4.25 | 7.38 |
| `marker-waiting` vs `marker-ring` | 4.01 | 6.14 |
| Main-book marker (`spine-unread-text`) vs `marker-ring` | 4.70 | 6.49 |
| `input-border` vs `surface` | 3.80 | 3.53 |
| `input-border` vs `surface-inset` | 3.61 | 3.75 |
| `input-border` vs `page` | 3.46 | 3.95 |
| Star outline (`input-border`) vs `surface` | 3.80 | 3.53 |
| Gauge, mini-bar, monthly-bar fill (`accent`) vs `accent-soft` track | 4.48 | 5.31 |
| Selected-option indicator (`accent`) vs `accent-soft` | 4.48 | 5.31 |
| Focus ring (`accent`) vs `surface` / `page` | 5.46 / 4.96 | 6.87 / 7.68 |
| Spine focus ring: `accent` band vs `page` band (internal edge; carries the ring on any fill) | 4.96 | 7.68 |
| Spine focus ring: `accent` band vs `shelf-wall` | 4.55 | 7.27 |
| `library-meter` fill vs `shelf-wall` | 4.55 | 7.27 |
| `library-meter` track (`line`) vs `shelf-wall` — decorative; "X of Y finished" carries the value | 1.11 | 1.37 |
| `library-meter` fill vs `page` | 4.96 | 7.68 |
| `library-meter` track (`line`) vs `page` — decorative; "X of Y finished" carries the value | 1.21 | 1.45 |
| `accent-soft` track vs `surface` — decorative; the figure or "p.N of M" text carries the value | 1.22 | 1.29 |
| Dimmed monthly-bar fill (`accent` at 0.35) vs `accent-soft` track — decorative; the value label above it stays at full contrast and the bar's name carries the numbers | 1.56 | 1.90 |
| Selected monthly-bar fill vs a dimmed one — decorative; the highlight ring and `aria-pressed` carry the selection | 2.87 | 2.79 |
| Sequence-bar segment, unread outline (`spine-unread-outline`) vs `surface` | 3.80 | 3.32 |
| Sequence-bar segment, finished edge (`spine-edge`) vs `surface`, any fill | 7.05 | 4.39 |
| Sequence-bar fill line (`spine-edge`) vs `spine-unread-fill`, any fill | 6.87 | 4.23 |
| Drag handle (`input-border`) vs `surface` / the current row's `surface-inset` | 3.80 / 3.61 | 3.53 / 3.75 |
| Finished fill (faded 50%) vs an unread spine fill, lowest over the eight curated colors — decorative (see below) | 1.83 | 1.55 |
| Finished fill (faded 50%) vs `shelf-wall`, lowest over the eight — information only; `spine-edge` carries the shape (Read spine edge row: 5.88 / 4.65) | 1.57 | 1.70 |
| Re-ink line (`spine-edge`) vs the faded fill above it, lowest over the eight — decorative (see below) | 3.03 | 2.02 |
| Full color below the re-ink line vs the faded fill above it, lowest over the eight — decorative (see below) | 1.68 | 1.79 |

The marker dot is identified against its own `marker-ring`, and the focus ring by its internal `accent`-to-`page` edge, so neither depends on the spine fill (which may be any color).

The finished fade is meant to be quiet, so its fill pairs sit under 3:1 by design. Of the fades measured (45%, 50%, 55% and 65%; plan §4), 50% keeps a finished spine clearly paler without merging with an unread outline in dark. None of these pairs has to reach 3:1: the shape is carried by `spine-edge` (unchanged, at least 3:1 against the wall) and the state by the label strip (read spines only), the unread outline and the accessible name. A re-read's percentage is carried by the name and the gauge.

Card note box pairs. The label, cards and pill are the same in both themes, so their text pairs are the same in both themes too. The faded values are a documented deviation (EXPERIENCE.md → Accessibility Floor), not a target that's met.

| Pair | Light | Dark | Target |
|---|---|---|---|
| Title (`spine-label`) on the label | 12.97 | 12.97 | 4.5 |
| Count (`#5F635C`) on the label | 5.78 | 5.78 | 4.5 |
| Pill text (`spine-label`) on the pill (`#E3EBE2`) | 11.30 | 11.30 | 4.5 |
| Pill dot (`#557059`) vs the pill — marks a search match, like `<mark>`'s underline; "3 of 12" carries the match | 4.48 | 4.48 | — |
| Faded title at 0.38, label over `page` | 2.18 | 3.17 | deviation |
| Faded count at 0.38, label over `page` | 1.74 | 2.41 | deviation |
| Count line (`ink-tertiary`) on `page` | 5.08 | 6.35 | 4.5 |
| Box focus ring (`accent`) vs `page`, never faded | 4.96 | 7.68 | 3.0 |

### Favourite gold

Gold fills the favourite star and nothing else: not text, borders, backgrounds, messages or a Reading's rating stars (those stay `accent`). The star is a graphic, so its target is 3:1, and its state never rests on color alone: starred is filled, unstarred is an outline, and `aria-pressed` and the names say it. On covers and spines the star is `#9A7120` in both themes: the paper halo or square, not the cover or the theme, is what it's read against, as with the FINISHED stamp. Gold is the `colors` primitive `favourite` (`#9A7120`, `favourite-dark` `#D2A54E`), which `{components.favourite-star}`'s `on` and `on-dark` name, mirrored in `tokens.css` as `--color-favourite`.

| Pair | Light | Dark | Target |
|---|---|---|---|
| Gold star on `surface` (Book detail, popover) | 4.41 | 6.82 | 3.0 |
| Gold star on `page` (List row) | 4.02 | 7.62 | 3.0 |
| Gold star on `accent-soft` (Favourites chip on) | 3.63 | 5.27 | 3.0 |
| Gold star on `surface-inset` (Favourites chip off) | 4.19 | 7.24 | 3.0 |
| Outline (`ink-secondary`) on `surface` | 6.13 | 7.61 | 3.0 |
| Outline (`ink-secondary`) on `page` (List row) | 5.58 | 8.50 | 3.0 |
| Cover and spine star (`#9A7120`) on its paper halo or square (`#FBF8F1`) | 4.16 | 4.16 | 3.0 |
| Cover outline (`#5F635C`) on its paper halo | 5.78 | 5.78 | 3.0 |

### Dev amber

Only a server started with `--dev` shows dev amber, and only on two things: the dev favicon and the DEV pill. Dev amber is a literal in `{components.favicon}` and `{components.dev-pill}`, not a `colors` primitive, so the DESIGN.md/`tokens.css` comparison in `e2e/app-shell.spec.ts` doesn't change until a story ships it.

| Value | Light | Dark | Use | Not for |
|---|---|---|---|---|
| Dev amber | `#8C5E0E` | `#EBC27A` | Dev favicon fill; DEV pill fill | Anything in production; warnings; text on the page |
| On dev amber | `#FFFFFF` | `#191B18` | "DEV" on the pill | — |

| Pair | Light | Dark | Target |
|---|---|---|---|
| "DEV" on the pill | 5.64 | 10.34 | 4.5 |
| Pill vs `surface-inset` (top nav) | 5.36 | 9.83 | 3.0 |
| Dev favicon vs Chrome's tab strip (`#DEE1E6` / `#202124`) | 4.30 | 9.61 | 3.0 |
| Sage favicon vs Chrome's tab strip (`#DEE1E6` / `#202124`, with `accent-dark` in dark) | 4.16 | 7.13 | 3.0 |
| Sage favicon vs Chrome's active tab (`#FFFFFF` / `#35363A`) | 5.46 | 5.34 | 3.0 |
| Dev favicon vs Chrome's active tab (`#FFFFFF` / `#35363A`) | 5.64 | 7.20 | 3.0 |

### Stamp navy

Navy inks the FINISHED stamp and nothing else (plan D6). Sage means "your action and progress", and red is never used. The stamp brings its own paper (`spine-label-strip`), so the ink is read against that paper, never against the cover or the theme, and the ink is the same in both themes. Like dev amber, navy is a literal in `{components.finished-stamp}` (`ink`), not a `colors` primitive, so the DESIGN.md/`tokens.css` comparison in `e2e/app-shell.spec.ts` doesn't change. Every finished token (the stamp's, the fade and the wash) is mirrored in `tokens.css` together, in the first story that draws any part of the finished look (plan D14; architecture AD-24).

| Value | Light | Dark | Use | Not for |
|---|---|---|---|---|
| Stamp navy | `#2F4A6D` | same | The FINISHED stamp's rules and word, on the stamp's paper | Anything else; text on the page; warnings |

| Pair | Light | Dark | Target |
|---|---|---|---|
| Stamp word (navy) on its paper (`spine-label-strip`) | 8.53 | 8.53 | 4.5 |
| Stamp rules (navy) vs its paper | 8.53 | 8.53 | 3.0 |

The stamp is `aria-hidden`; the accessible names already say "finished" (EXPERIENCE.md → Book states), so its contrast is for sighted reading, not for meaning.

### Forced colors

Under `forced-colors: active`:

- The label strip becomes `Canvas` with `CanvasText`; the read edge becomes `CanvasText`.
- Read spine fills use `forced-color-adjust: none` and keep the Book's color as drawn in any mode (a finished spine faded and re-inked, Colors → Finished fade), with a `CanvasText` edge; the label strip becomes `Canvas` and its label `CanvasText`. Main-book fills, and gauge, mini-bar and meter fills, use `forced-color-adjust: none` on the fill element with `CanvasText` (as built since Epic 1; Oleg, 2026-12-21).
- Unread spines keep a `CanvasText` outline with a `Canvas` fill.
- Markers get a `CanvasText` ring.
- Selected options keep their border indicator.
- The native checkbox takes the system colors on its own; no override.
- The Sort direction toggle becomes `ButtonFace` with `ButtonText` text, border and glyph. The shared edge with the select stays visible.
- The DEV pill becomes `Canvas` with `CanvasText` text and a 1px `CanvasText` border, so it still reads as a pill.
- The update notice keeps its bottom border as `CanvasText`; Reload is a button and takes the system button colors.
- The Back to top button is a native button: it takes the system button colors (`ButtonFace`, `ButtonText`) and keeps its border.
- The favicon is outside the page and isn't affected.
- Card note boxes: the front uses `forced-color-adjust: none` with a `CanvasText` fill, like a sequence segment. The label becomes `Canvas` with `CanvasText` text. Each card becomes `Canvas` with a 1px `CanvasText` border. The pill becomes `Canvas` with `CanvasText` text, a 1px `CanvasText` border and a `CanvasText` dot, like the DEV pill. The fade's opacity and the lift still apply, so the contrast deviation covers forced colors too. The box's focus ring takes the system color. The open box strip uses `forced-color-adjust: none` with `CanvasText`.
- Favourite star: every star, the chip's included, uses `forced-color-adjust: none` with a `CanvasText` fill (starred) or stroke (unstarred); on covers and spines it sits on a `Canvas` halo or square. The shape, filled or outline, carries the state. The Favourites chip is a chip and keeps its border indicator.
- Catalog tiles: the reading bar's fill uses `forced-color-adjust: none` with `CanvasText`, the bar's track becomes `Canvas` with a `CanvasText` outline, the typeset cover becomes `Canvas` with a `CanvasText` border, its text `CanvasText`, and the cover hairline and the loading box's border become `CanvasText`.
- Stats: the dimmed bars' opacity is dropped, so every fill looks the same, and the selected bar's highlight ring becomes a 2px `Highlight` outline at offset 0, which then carries the selection alone. A bar's focus ring takes the system color at `{components.monthly-bar.selected-focus-offset}`. In the finished list, the typeset cover becomes `Canvas` with a `CanvasText` border, as on a tile, and the rating stars follow Book detail's Readings.
- Finished fade (plan D13): a read spine keeps its own fill here, so it shows faded, and re-inked on a re-read, exactly as in normal mode, with its re-ink line in `CanvasText`; the edge and the label strip carry its shape and state (Oleg, 2026-12-21). Sequence segments fill with `CanvasText`, so there the fade has no effect, and neither does a re-read's re-ink (the name carries the percentage). A typeset cover is already `Canvas` with a `CanvasText` border. A picture cover is an image, which forced colors leaves alone: its gray, the wash (`forced-color-adjust: none`) and the re-ink stay as drawn, and the re-ink line becomes `CanvasText`.
- FINISHED stamp (plan D13): `forced-color-adjust: none`, with its paper `Canvas` and its rules and word `CanvasText`. It must never vanish, so it sets its own colors rather than relying on a filter.
- Sequence bar: segment fills use `forced-color-adjust: none` with `CanvasText`, like a read spine; every segment keeps a `CanvasText` outline with a `Canvas` fill, and the fill line is `CanvasText`. The drag handle and the drop line become `CanvasText`, and the current row's tint is dropped (its status text carries it). A finished segment and a full but unfinished one look the same here; the numbers line and the list's status tell them apart.

Read and unread stay distinct.

## Typography

Two families, both system stacks, nothing to download:

- **Sans** (`system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif`) — every word the app says: nav, labels, numbers, buttons, spine labels.
- **Serif** (`ui-serif, Georgia, "Iowan Old Style", serif`) — book titles, wherever a title is shown as a title (Main book card, popover, Up next, lists, Card notes groups), and sequence names shown as names (a sequence card, Home's Sequence pane, the open sequence's `h1`). Nothing else. Spine labels stay sans for legibility at 11px.

| Role | Token | Where |
|---|---|---|
| Wordmark | `{typography.wordmark}` | "bookvie" in the top nav, after a small `accent` square; on a dev server the DEV pill follows the word |
| Nav | `{typography.nav}` / `{typography.nav-active}` | Top nav items |
| Page title | `{typography.page-title}` | Visible `h1` on Catalog, Sequences, Stats, Card notes, Backup, Book detail (Book detail's `h1` is the book title in `book-title-lg`, and an open sequence's is its name in the same style). Home's `h1` "Home" is visually hidden. |
| Page header | `{typography.page-header}` | Home date line ("Wednesday, 28 October"), `ink-secondary` |
| Panel heading | `{typography.panel-heading}` | Side panel and dialog headings ("New book", "Possible duplicate"); a book title inside one is set in `book-title-md` |
| Main book title | `{typography.book-title-lg}` | Main book card, Book detail; clamped to 3 lines with an ellipsis |
| Book title, medium | `{typography.book-title-md}` | Spine popover, dialog headings that name a book |
| Book title, small | `{typography.book-title-sm}` | Up next, Waiting for you, On the side (clamped to 2 lines), List view, Card notes groups, a Card note box's label (2 lines) |
| Author | `{typography.author}` | Author line on the Main book card and Book detail, `ink-secondary` |
| Gauge figure | `{typography.gauge-figure}` | "64%" on the Main book card and an open sequence; the "%" at 20px in `ink-tertiary`; the two big Stats numbers |
| Page field | `{typography.page-field}` | The number in the page field; tabular figures (`font-variant-numeric: tabular-nums`) |
| Pile text | `{typography.pile-text}` | The single Card note shown in the pile |
| Body | `{typography.body}` | Default text, Card note text |
| Body small | `{typography.body-sm}` | Re-entry line, list rows, form labels, inline field messages |
| Meta | `{typography.meta}` | Page refs, hints, meter label, chips |
| Section label | `{typography.section-label}` | Set in uppercase: "MAIN BOOK", "UP NEXT", "WAITING FOR YOU (2)", "ON THE SIDE", "BOOKCASE" |
| Spine label | `{typography.spine-label}` | One-line title on a spine, set vertically (`writing-mode: vertical-rl; text-orientation: sideways`), at most 88px long (the strip cap less its end padding), ending in an ellipsis when cut; on read and Main-book spines it sits on the label strip. Never wraps. |

All UI text is English. Spine labels rotate every script the same way (`text-orientation: sideways`, so CJK runs sideways too). Right-to-left layout is out of scope.

## Layout & Spacing

Scale: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 36 (`{spacing.1}`–`{spacing.8}`). Component sizes (card padding `28px 32px`, pane padding `20px 22px`, panel and popover widths, gauge radius, plank height, marker size) are fixed component dimensions, not spacing steps; they are listed as literal values in the component tokens on purpose.

- **Viewport.** Two layouts, chosen by one media condition (EXPERIENCE.md → Phone layout → When it applies). Everything in this section describes the desktop layout, except [Phone layout](#phone-layout). Desktop: Chrome, design target and minimum width `{spacing.min-viewport}` (1024px); a narrower desktop window scrolls horizontally (documented deviation: EXPERIENCE.md → Accessibility Floor → Reflow). The spine popover is capped at `calc(100vw - 32px)`.
- **Top nav.** Full-width bar, `{spacing.topbar-height}` tall: a "Skip to content" link (visible on focus only), wordmark (with the DEV pill on a dev server), nav items, theme toggle pushed right.
- **Update notice.** When shown, a full-width band directly under the top nav and above the page, pushing the page down. It never overlaps content.
- **Page.** `{spacing.page-x}` side padding, `{spacing.page-top}` top padding.
- **Home.** A header line (the date in `page-header`, for example, "Wednesday, 28 October"; no greeting) above a two-column grid: Main book card (fluid), with the Sequence pane `{spacing.4}` under it when there is one, beside a `{spacing.side-column}` (320px) column of section panes; gap `{spacing.6}`. Below the grid, full width, the bookcase slice (up to 3 shelf rows, the Main book first; order: EXPERIENCE.md → Bookcase → Home slice). Mock: [key-home](mockups/key-home.html).
- **Catalog.** Full width: `h1` "Catalog"; toolbar row 1 (Search titles with its visible label, Sort select with its direction toggle joined to it, view toggle, **New book** at the right); toolbar row 2 (filter chips, "Clear filters" link when any filter is on); the library meter; the collapsed pace calculator link; then the bookcase, the list or the tiles. Mocks: [key-catalog](mockups/key-catalog.html), [key-catalog-tiles](mockups/key-catalog-tiles.html). Both predate the Sort direction toggle, which only this document specifies (Components → Sort direction toggle).
- **Book detail.** One `surface` card, two columns (see Components → Book detail). Mock: [key-book-detail](mockups/key-book-detail.html).
- **Bookcase.** Shelf rows `{spacing.shelf-row-height}` tall, spines bottom-aligned on the plank, `{spacing.spine-gap}` between spines, 12px inner padding at row ends. About 35 spines fit one plank at 1280px; the row count follows the viewport width.
- **Spine sizing.** Width is always `{spacing.spine-width}` (28px). Height doesn't have to fit the title, but it still grows with it, so a shelf of mixed titles has mixed heights: **height = `{spacing.spine-height-min}` + `{components.spine.height-title-ratio}` × the title's rendered one-line length in `spine-label`**, rounded up to the next `{spacing.spine-height-step}` (8px) and capped at `{spacing.spine-height-max}` (120–200px). Examples: *Dune* (about 29px of text) → 136px; *Persuasion* (about 60px) → 144px; *The Left Hand of Darkness* (about 146px) → 168px; *The Visual Display of Quantitative Information* (about 250px) → 200px. Measure the rendered title, not a character count, so user text-spacing overrides grow the spine. The label itself is capped by the label strip (Components → Spine) and never wraps; the full title is always in the accessible name and the popover. Unread spines place their label at the same position and cap, without the strip.
- **Tiles.** A grid on the plain `page` background (no card, no planks): `repeat(auto-fill, minmax({components.catalog-tile.cover-min-width}, 1fr))`, `{components.catalog-tile.column-gap}` between columns and `{components.catalog-tile.row-gap}` between rows. That gives 5 columns at 1024px, 7 at 1280px and 8 at 1440px. Each tile's cover box is the column width at 2:3, so every box in the grid has the same size and the grid never moves while covers load. Covers sit at the bottom of the box, so a row of mixed shapes shares one bottom line. Reference: [catalog-tiles-reference](imports/catalog-tiles-reference.png).
- **Card notes.** `h1` "Card notes"; the "In *X*" chip under it (open box only); then the toolbar: Search card notes with its visible label, then, unscoped only, the Card notes view toggle and the Card notes count line, `{spacing.4}` apart. Then the boxes or the list. **Boxes:** a grid on the plain `page` background, `repeat(auto-fill, {components.card-note-box.width})`, left-aligned, `{components.card-note-box.column-gap}` between columns and `{components.card-note-box.row-gap}` between rows. That gives 4 columns at 1024px and 5 at 1280px and 1440px. Every box has the same size, so the grid never moves when a search changes. **The open box:** the open box strip runs the full width of the window directly under the app shell, above the page's top padding. Mocks: Components → Card note box.
- **Stats.** One left-aligned column, `{spacing.5}` between blocks: `h1` "Stats"; the range picker (with From and To under it for Custom); the two big numbers; the monthly bars at full width; then the finished list's `h2` and **Show the whole range** (Stats finished list → Heading) and the list at full width. Mock: [epic17-options](mockups/epic17-options.html) (row R2, bar B2).
- **Sequences.** `h1` "Sequences" with **New sequence** (`button-primary`) at the right end of its line, then the cards in one full-width column, `{components.sequence-card.gap}` apart.
- **Open sequence.** "← All sequences" link; the `h1` with **Rename** and **Remove sequence** (`button-secondary`) at the right end of its line; the progress card, full width; then, `{spacing.6}` below, two columns: the list (fluid) and a `{spacing.side-column}` column with "How long until…?" and Add a Book, `{spacing.4}` apart; gap `{spacing.6}`. Mock for both: [epic19-sequences](mockups/epic19-sequences.html) (A, B).
- **Side panel.** Anchored to the right edge over the current page (Catalog for New book, Book detail for Edit book), full height below the top nav. The panel body sets `scroll-padding-bottom` to the sticky footer's height, so a focused field is never hidden behind the footer.

### Phone layout

For Oleg's Samsung Galaxy A34. Behavior, and when it applies: EXPERIENCE.md → Phone layout. Mock: [phone-layout](mockups/phone-layout.html), drawn at 412px. Colors, type, covers, spines and both themes are the desktop's; only the arrangement and the sizes below change. No new colors. Anything not named here keeps its desktop look, in one column.

- **Page.** One column, `{components.phone.page-padding}` padding on every side, `{components.phone.block-gap}` between blocks, `{components.phone.card-padding}` inside cards and panes. The page's minimum width doesn't apply. No page scrolls sideways at 360px or wider. Long titles wrap; they never widen the page.
- **Control size.** Buttons and fields are `{components.phone.button-height}` tall. Every other control used to log a page, make a note, read notes or look up a Book is at least `{components.phone.control-min-height}` high. Spines keep their `{spacing.spine-width}` width.
- **Bottom bar.** `{components.bottom-bar}`, fixed to the bottom of the screen, in place of the top nav. Four equal items, each an icon above its label: Home, Catalog, Card notes, More. The active item takes the active color and weight, and the active line along its top edge. The page ends with enough space to scroll its last control clear of the bar, and Back to top sits above it.
- **Page top.** Home: the wordmark at the left and the date at the right, on one line. Other pages start with their `h1`; there is no top bar. The update notice, when shown, is a full-width band above this. The DEV pill follows the wordmark on Home, and the heading "More" in the More sheet.
- **Home.** In order: Main book card, Up next, Waiting for you, then the Sequence pane, On the side, the bookcase slice with its library meter. Main book card: an 88 × 132px cover beside "MAIN BOOK", the title and the author, with "⋯" at the card's top right; the percentage and "p.N of M"; the gauge; the page row (label, 88px field, "of M", **Update** at the right) on `surface-inset`; the re-entry line; then **Add card note** and the card notes button, equal widths, side by side. The page row and **Update** are on the first screen at 412 × 760px.
- **Catalog.** `h1` with **New book** (`button-secondary`) at the right; Search titles with **Filters** beside it; the Catalog view toggle at full width, in the order Tiles · List · Bookcase; the books; then the library meter and "How long until…?" under them. The **Filters** button has a leading filter glyph; with filters on it reads "Filters · 2".
- **Tiles.** Three equal columns, 12px between columns and 18px between rows. The caption is the title alone, one line, cut with an ellipsis. A starred Book shows its gold star; an unstarred one shows nothing.
- **List view.** Each row stacks: title, then author, then the remaining facts in `meta`.
- **Search fields.** The visible label sits above the field, not at its left, in `{components.phone.search-label}`. Still no placeholder text.
- **Card notes.** `h1`; Search card notes; the view toggle at full width; the count line; then the boxes, one per row. A Card note box takes the page's width: the front and label stretch, and the cards are 80% of the box's width, centered. Its height, pile, pill, lift and fade don't change.
- **Book detail.** A "‹ Catalog" link, then one column of cards. First card: a 112 × 168px cover beside the title, author, status and favourite star; the `button-primary` at full width, when there is one; **Add card note** with a square "⋯" button beside it. Then the blocks of the desktop's right column, one card each, metadata first under the heading "Details" with one fact per row (name left, value right). Card notes go one per row.
- **Add card note, New book and their edit modes.** Full screen on `surface`, no scrim, no bottom bar. `{components.full-screen-header}`: **Cancel** at the left as plain text, the heading in the middle, the save button (`button-primary`) at the right. It stays put while the fields scroll. In Add card note, Note fills the height left above the keyboard, with Page and **Add another** on one line under it.
- **New book.** Labels above fields. First screen: Title; Author(s); Pages and Edition side by side; Publisher; Language and Type side by side. Then the **More details** row with the names of the fields inside it in `meta`: Subtitle, ISBN, Year, Finished on, Tags, Cover, Spine color.
- **Pile.** Fills the screen above the bottom bar. Header: "Card notes" with the Book's title under it in serif italic, and a square "×" button at the right. One card fills the height left, its text in `pile-text`; then Order; then **Previous**, "N of M" and **Next**, the two buttons `{components.phone.pile-button-height}` tall.
- **Bottom sheets** (More, Filters). `{components.bottom-sheet}` over the page with the scrim. Heading at the left, a 48px "×" at the right.
  - **More** is as tall as its content and sits above the bottom bar: a row each for Sequences, Stats and Backup, then Theme with its toggle at the right.
  - **Filters** covers the bottom bar and stops `{components.bottom-sheet.top-gap}` below the top of the screen. "Clear filters" sits beside "×". The body scrolls: Sort with its direction toggle; the Favourites chip; Status and Type as chips; then Language, Tag and Publisher as rows with a chevron, and the number picked in `accent`. An open row shows its checkboxes under it, 44px a row, with no inner scroll. The footer stays put and holds one full-width `button-primary`, "Show 18 books".
- **Other dialogs, menus and the spine popover.** At most the window's width minus 32px, and never taller than the window: the content scrolls and the buttons stay in view.
- **Sequences, Stats, Backup.** Usable, not redrawn: one column, no sideways scroll. The open sequence puts its side column under the list; a row's buttons go under its text, and the drag handle isn't shown. When the monthly bars don't fit, the chart scrolls sideways inside its own box.
- **Held sideways.** The same layout and the same bottom bar, wider. Tiles then fit as many columns as the width allows, never fewer than three. Sheets and full-screen panels scroll.
- **Forced colors.** The bottom bar and sheets get a `CanvasText` edge, and the active item keeps its line, so it never depends on color alone.

Where the mock and the spines differ, the spines win. The mock puts "Search titles" inside the field (the spec: a label above it), leaves out "⋯" on the Main book card and the panes and links below what it draws, and shows a darker scrim in light theme (the spec: `{components.scrim}`).

## Elevation & Depth

Flat. Hierarchy comes from tone (`page` → `surface`) and hairlines, not shadows. Shadows appear only where the object is physically "lifted". Shadows and the scrim are kept as literal values (the token format has no shadow type), with the scrim under `{components.scrim}`.

| Element | Light | Dark |
|---|---|---|
| Main book cover | `0 14px 30px rgba(60,80,100,.18)` | `0 14px 30px rgba(0,0,0,.45)` |
| Spine popover, dialogs, side panel | `0 18px 40px rgba(40,40,30,.18), 0 2px 6px rgba(40,40,30,.08)` | `0 18px 40px rgba(0,0,0,.5)` |
| Birch plank | `0 6px 10px rgba(120,100,60,.12)` | `0 6px 10px rgba(0,0,0,.35)` |
| Card note box front (a physical box; the lift adds no shadow) | `inset 0 -3px 0 rgba(0,0,0,.12), 0 1px 2px rgba(43,46,42,.12)` | `inset 0 -3px 0 rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.35)` |
| Scrim under modal dialogs, the side panel and the phone's bottom sheets | `ink` at 24% | `page-dark` at 60% |

## Shapes

Soft but not round: furniture, not toys. `{rounded.spine}` is a four-value radius by exception: rounded top, square base standing on the plank.

| Token | Value | Used on |
|---|---|---|
| `{rounded.plank}` | 2px | Birch plank |
| `{rounded.spine}` | 3px 3px 0 0 | Spines |
| `{rounded.cover}` | 4px | Cover images and the no-cover placeholder; a Card note box's label and cards; sequence-bar segments |
| `{rounded.sm}` | 6px | Toggle options, small inputs |
| `{rounded.md}` | 9px | Buttons, page field, theme toggle, form fields |
| `{rounded.lg}` | 12px | Popover, dialogs, Card notes, page-field container |
| `{rounded.xl}` | 14px | Cards, section panes, bookcase |
| `{rounded.full}` | 9999px | Chips, color swatches, spine markers |

## Components

Visual specs. Behavior lives in EXPERIENCE.md → Component Patterns, under the same names. Longer specs follow the table as subsections.

| Component | Visual spec |
|---|---|
| **Top nav** | `{components.top-nav}`. "Skip to content" link first (visible only on focus, `surface` chip with `focus-ring`). Items: Home · Catalog · Sequences · Stats · Card notes · Backup. Active item: `ink`, weight 600, 2px `accent` underline flush with the bar's bottom hairline. Inactive: `ink-secondary`. |
| **Favicon** | See [Favicon](#favicon) below. |
| **DEV pill** | `{components.dev-pill}`. Only on a dev server. The text "DEV" in `section-label` (uppercase, 12px, weight 600, 0.08em tracking) in `{components.dev-pill.foreground}`, on a `{components.dev-pill.background}` fill with `rounded.sm` corners and `4px 7px` padding. It sits `{spacing.2}` after the word "bookvie", centered on the wordmark's line. Its height follows the text (line-height 1 plus the padding, about 20px). Text, not color alone, says what it is. The same on every page; no hover, not interactive. Mock: [epic11-options](mockups/epic11-options.html) P1; the mock's 11px/700 text is superseded by `section-label`. |
| **Update notice** | `{components.update-notice}`. A full-width `surface` band under the top nav with a `line` hairline at the bottom, its text aligned with the page's `{spacing.page-x}` padding. One sentence in `body-sm`/`ink` ("bookvie was updated to 1.2.0. Reload to use it."), then, `{spacing.4}` after it, **Reload** as the compact `button-secondary` of the Section pane rows (30px tall, `body-sm`, `0 {spacing.3}` padding). No icon, no close button, no amber, no accent fill: it's news, not a warning. Mock: [epic11-options](mockups/epic11-options.html) N1. |
| **Theme toggle** | Three-option segmented control (Light · Dark · System), each with a small glyph (sun, moon, half-filled circle) and its text. `input-border` around the group. Selected option: `accent-soft` fill, `ink` text, weight 600, and a 2px `accent` bar along its bottom edge (the non-color indicator). All segmented controls (Catalog view, Stats presets, Pile order, Purpose fulfilled) use this same selected treatment. |
| **Text field** | `{components.text-field}`. Visible label above in `body-sm`/`ink-secondary`; "(required)" sits after the label element in `meta`/`ink-tertiary` and is not part of the label. Focus: `accent` border plus `focus-halo`. Invalid: 2px `ink` border and a one-line message below in `body-sm`/`ink`. Never red. Applies to every field, select, date field and the page field. |
| **Checkbox** | `{components.checkbox}`. The browser's native checkbox, 16px, tinted with `accent` through CSS `accent-color` (the theme's token swap gives the `accent` dark twin; `color-scheme: dark` gives the dark unchecked box). Label to its right in `body-sm`/`ink`, the whole label clickable. Focus: `{components.focus-ring}` on the box. No custom drawing. Used by the Card note panel's **Add another**. |
| **Main book card** | See [Main book card](#main-book-card) below. |
| **Main book card — empty** | Same card frame and size. "No Main book." in `panel-heading`/`ink`. Up next suggestion below it: a 44×64 cover thumbnail (or placeholder) (a finished Book's cover: Finished covers and the stamp), serif title in `book-title-md`, author, and **Start reading** (or **Resume**) as `button-primary`. Catalog suggestion: a `link` "Choose a book in the Catalog". Which one shows: EXPERIENCE.md → State Patterns. No illustration. |
| **No-cover placeholder** | `surface-inset` fill, 1.5px dashed `spine-unread-outline` border, two short horizontal bars in `spine-unread-outline` suggesting a title. Same size as the cover it stands in for. On a finished Book it carries the FINISHED stamp and nothing else changes (it has no color to fade). Catalog tiles use the Typeset cover instead (Components → Catalog tile). |
| **Gauge** | `{components.gauge}`. Above the track: percentage in `gauge-figure` left, "p.N of M" in `ink-secondary` right. Below: tick labels 0 · half · total in `meta`/`ink-tertiary`; the half tick is rounded to a whole page and dropped when the Book has fewer than 4 pages. |
| **Page field** | `{components.page-field}` inside a `surface-inset` container: label "Page", the field, "of M" in `ink-tertiary`, and the **Update** `button-primary` pushed right. Focus and invalid as Text field. |
| **Re-entry line** | `{components.re-entry-line}`. Short facts separated by 6px `ink-tertiary` dots: "Last updated N days ago", "~N days left", "Last export: N days ago". Muted, never colored. |
| **Section pane** | `{components.section-pane}`. Used for Up next, Waiting for you (N), On the side. Each row: line 1, the serif title as a `link` in `ink` (2-line clamp); line 2, the content for that pane and one compact `button-secondary` (30px) right-aligned. Up next row: 44×64 cover thumbnail (or placeholder) at left (a finished Book's cover: Finished covers and the stamp), author, button **Start reading** or **Resume**. Waiting-for-you row: 60×5 mini bar (`accent-soft` track, `accent` fill), "p.N of M" in tabular figures, button **Resume**. On-the-side row: author, button **Start reading**. |
| **Library meter** | `{components.library-meter}`: thin continuous bar plus "X of Y finished" in `meta`/`ink-secondary`. One bar at any library size, never one dot per book. |
| **Bookcase** | `{components.bookcase}`. `shelf-wall` card; each row is spines standing on a birch plank (face, 4px front edge, and plank shadow). Header: "BOOKCASE" heading; on Home also the library meter right and a "See all in Catalog" `link`. On Catalog the library meter sits in its own row above the bookcase or list (see Catalog). Header line "Finished *X*." in `body-sm`/`ink-secondary` after a finish. Footer legend: finished (a faded mini spine) · not read yet · Main book, filled to its % · up next · waiting for you · favourite (a mini paper square with the gold star), each with a mini swatch. Every item is always shown. Visual reference: [key-home](mockups/key-home.html) (slice), [key-catalog](mockups/key-catalog.html) (full). |
| **Sort select** | Native `select` styled as Text field, label "Sort" to its left in `body-sm`/`ink-secondary`. Options: Author · Title · Date added · Pages. The Sort direction toggle is joined to its right edge, so the select's right corners are square. |
| **Sort direction toggle** | `{components.sort-direction-toggle}`. Joined to the Sort select as one compound field: the same height and border, the shared edge drawn once (the toggle has no left border of its own), the outer right corners `rounded.md`. `surface-inset` fill, so the toggle reads as a button and the select as a field. Content: an arrow glyph in `ink-secondary` (↑ natural, ↓ reversed), then the order's text in `body-sm`/`ink` ("A–Z", "Newest first"). Its minimum width fits the wider of the current key's two labels, so pressing it never moves the controls to its right; only a key change may change its width. No hover change, like `button-secondary`. Focus: the shared edge is the select's right border and turns `accent` when the select has focus; the toggle gets `{components.focus-ring}`. Whichever half has focus is raised above the other (`position: relative; z-index: 1`), so its ring or halo paints over the neighbor. Light and dark come from the tokens; no extra state colors. |
| **Filter chips** | See [Filter chips](#filter-chips) below. |
| **Spine** | See [Spine](#spine) below. |
| **Spine popover** | See [Spine popover](#spine-popover) below. |
| **Catalog view toggle** | Three-option segmented control (Bookcase · List · Tiles), same visual as the theme toggle. |
| **Card notes view toggle** | `{components.card-notes-view-toggle}`. Two-option segmented control (Boxes · List), the Catalog view toggle's visual, text only with no glyphs. |
| **Card notes count line** | `{components.card-notes-count-line}`. One line at the end of the toolbar, Boxes view only. Its text swaps in place, so nothing below it moves. Wording: EXPERIENCE.md → Card notes shelf. |
| **Card note box** | See [Card note box](#card-note-box) below. |
| **Open box strip** | `{components.open-box-strip}`. An 8px band, full width, in the Book's exact spine color (not faded for a finished Book: Colors → Finished fade), under the app shell, on the open box only (Layout & Spacing → Card notes). No edge, no label, no shadow. Same in both themes. A spine close to the page color (near-white on the light page, near-black on the dark one) makes the strip faint; that is accepted, since the strip is decoration (`aria-hidden`) and the "In *X*" chip names the box (Epic 14 retro, 2026-11-24). |
| **List view** | Compact table: Title (`book-title-sm`), Author, Pages, Status, Date added. `{components.list-view-row}`; header in `section-label`. Status shown as text plus a mini spine glyph (faded for a finished Book, outlined for an unread one). The favourite star follows the title in its cell (Favourite star). |
| **Favourite star** | See [Favourite star](#favourite-star) below. |
| **Catalog tile** | See [Catalog tile](#catalog-tile) below. |
| **Search field** | Text field with a leading magnifier glyph and a visible label in `body-sm`/`ink-secondary` to its left: "Search titles" (Catalog) or "Search card notes" (Card notes). No placeholder text. |
| **Back to top button** | `{components.back-to-top}`. A `button-secondary` (42px tall, `body-sm`, `0 {spacing.4}` padding): an up arrow "↑" (`aria-hidden`), then `{spacing.2}`, then the visible text "Back to top". Not an icon-only circle. On Catalog and Card notes only, fixed in the viewport's bottom-right corner, `{spacing.6}` above its bottom edge and `{spacing.page-x}` from its right edge, above the page's content (`z-index: 10`); the spine popover and the More actions menu (`z-index: 20`) open above it, and so do modal panels and dialogs. Shown only once the page is scrolled more than one window height (EXPERIENCE.md → Back to top). Flat: no shadow; its `input-border` border separates it from the content scrolling under it. The page ends with an empty block of the button's height, so at the very bottom it covers no Book, row, tile, card note or control. Focus: `{components.focus-ring}`. Light and dark come from the tokens. |
| **Book detail** | See [Book detail](#book-detail) below. |
| **New book panel** | `{components.side-panel}` with `side-panel` shadow. Header: "New book" (or "Edit book") in `panel-heading`, close "×" icon button. Body: one column of Text fields in Agent Label Contract order; Finished on is a date field; Tags is a text field with a suggestion list (`surface`, `rounded.lg`, `body-sm`). Spine color row: hex field plus the "From cover" chip and the eight swatches. Sticky footer: **Add book** (or **Save changes**) `button-primary`, **Cancel** `button-secondary`. |
| **Duplicate dialog** | `{components.dialog}`, centered, 440px. Heading "Possible duplicate", one sentence naming the matching Books (serif title, author, ISBN if present). Buttons right-aligned: **Don't add** (`button-secondary`), **Add anyway** (`button-primary`). No icon, no warning color. |
| **Start dialog** | `{components.dialog}`, 480px. Heading "Start *X*?" or "Resume *X*?" with *X* in serif. Up to two trade-off lines in `body`: "This pauses *Y* at p.120 (64%)." and "*Z* moves to Waiting for you.", "*Z* stays on the side." or "*Z* returns to the catalog." The "Which page?" number field (Text field, 110px). Optional Purpose field (one line, label "Purpose (optional)", hint in `ink-tertiary`). Buttons: **Start reading** or **Resume** (`button-primary`), **Cancel**. |
| **Finish dialog** | `{components.dialog}`, 440px. Heading "Finished *X*" in serif. **Finished on** date field (Text field). "Purpose fulfilled?" as a three-option radio group styled as a segmented control (yes · partly · not yet), with the Purpose sentence quoted above it in `ink-secondary`. "Rating" as five star radios: outline stars in `input-border`; selected and lower stars are filled `accent` (shape change, not only color); the "No rating" text option comes first. A line about Up next, when one applies (EXPERIENCE.md → Finish dialog), sits above the buttons in `body`, with titles in serif, like the Start dialog's trade-off lines. Buttons: **Done** (`button-primary`), **Cancel**. |
| **Card note panel** | `{components.card-note}` styled as an index card: `surface`, `rounded.lg`, 360px wide, small dialog. Heading "Card note" or "Edit card note" in `panel-heading`. Fields: Note (multi-line, `body`), Page. Under Page, add mode only: the **Add another** Checkbox, with the running count ("2 notes saved", `meta`/`ink-tertiary`, `{components.card-note.saved-count}`) right-aligned on the same line, shown after the first save in an opening. Buttons: **Save note**, **Cancel**; edit mode adds a **Delete** `button-secondary` at the left and has no checkbox or count. |
| **Card notes list** | Notes grouped under serif book titles (on Book detail, the Card notes block uses the same notes, ungrouped). Each note is a `card-note`: text in `body`, page ref ("p.42" or "pp.42–45") below as a compact `{components.chip}` button in `meta` (accessible name "Open p.42 in the pile"; opens the pile at that note, EXPERIENCE.md → Card notes list). Search matches are `<mark>`: `accent-soft` background plus weight 600 and a 1px `accent` underline. Scope chip ("In *X*", removable) when scoped to one Book. |
| **Pile** | Modal on `page` with `dialog` radius and shadow, over the scrim. A **Close** `button-secondary` (text label, not only a glyph) at the top right. One `card-note` at a time, centered, larger (`pile-text`), its page ref ("p.42" or "pp.42–45") below the text in `meta`, `ink-tertiary` (plain text, not the list's chip button), a faint stacked-card edge behind it (two 1px `line` offsets). Controls below: Previous · "N of M" · Next, and an order control (Page order · Shuffled) styled as a segmented control. At either end the inactive button keeps its shape with `ink-tertiary` text. Mock: [key-book-detail](mockups/key-book-detail.html) (Alternate); it predates Story 5.4, which drops its live region on the card (EXPERIENCE.md → Pile) and the Book title inside the card (the title is in the heading). |
| **Pace calculator** | Collapsed: `link` "How long until…?". Expanded (always, on Book detail and an open sequence): inline row on `surface-inset` — "pages/day" field (Text field, 80px; `type="text"` with `inputmode="decimal"`, so any text can be typed), result in `body` ("About 9 months · July 2027"). No error styling. With nothing left to read, "Nothing left to read." in `body-sm` / `ink-secondary` replaces the row. On an open sequence it is a section pane: field and "pages/day" on one line, the result under it, then "1,060 pages left" in `body-sm`/`ink-secondary`. |
| **Stats range picker** | Segmented presets (This month · This year · Last year · All time · Custom); Custom reveals two date fields ("From", "To"). |
| **Monthly bars** | `{components.monthly-bar}`. One vertical bar per month (one per year for ranges over 24 months), height proportional to pages finished; value label above the bar in `meta`; period label below. Two big numbers above the chart: books finished, pages finished, in `gauge-figure` with `meta` captions. Selected, dimmed and focused bars: [Monthly bars](#monthly-bars) below. |
| **Stats finished list** | See [Stats finished list](#stats-finished-list) below. |
| **Sequence bar** | See [Sequence bar](#sequence-bar) below. |
| **Sequence card**, **Sequence list**, **Add a Book**, **Sequence pane** | See [Sequences](#sequences) below. |
| **Sequence name dialog** | `{components.dialog}`, 440px. Heading "New sequence" or "Rename sequence" in `panel-heading`; one Text field, **Name**; **Create sequence** or **Save** (`button-primary`), **Cancel**. |
| **Add to sequence dialog** | `{components.dialog}`, 440px. Heading "Add *X* to a sequence" or "Move *X* to another sequence" with *X* in serif. Native radios tinted like the Checkbox, one per line in `body`/`ink`, the sequence's name in sans (it is an option here, not a title) and its size after it in `body-sm`/`ink-tertiary`; the list scrolls beyond 320px. **New sequence** is the last option, with the **Name** Text field under it when chosen. **Add** or **Move** (`button-primary`), **Cancel**. |
| **Backup page** | Three blocks on `surface` cards, stacked: Export (one `button-primary` "Export all data", "Last export: N days ago" below in `meta`/`ink-tertiary`, and the Dropbox backup line under it), Restore (`button-secondary` "Restore from file…", one-line explanation), and About this copy. |
| **About this copy** | `{components.about-card}`. The third Backup card, same frame as the other two. Heading "ABOUT THIS COPY" in `section-label`/`ink-tertiary`. Line 1 in `body-sm`/`ink-secondary`: "bookvie 1.1.0"; on a dev server "bookvie 1.1.0 (a1b2c3d) · Development server", the parts joined by " · " (space, middle dot, space, as in the tab title), not a drawn dot. Line 2, same style: "Data folder: ~/bookvie-data"; a long path wraps at any character (`overflow-wrap: anywhere`) inside the card. All sans, no monospace. This third card supersedes plan D9's "under Last export" placement (Oleg's pick B1). Mock: [epic11-options](mockups/epic11-options.html) B1, which shows the dev text on two lines and predates the " · " rule. |
| **Dropbox backup line** | `{components.dropbox-backup-line}`. A second `meta` line in the Export card, directly under "Last export", in the same left alignment; it wraps inside the card (a Failed reason can take two lines). Failed in `ink` (`text-color-strong`), like "Couldn't save"; every other state in `ink-tertiary`, like "Last export". Text only: no dot, glyph, icon, badge shape, tint or color, so it needs no forced-colors rule. The pattern "Dropbox backup: *detail*" carries it. Commands in a Failed reason stay in the body font, not monospace. Supersedes the colored dots in plan D11 (Oleg) and, since 2026-11-23, the five-state auto-backup line. |
| **Busy button** | Busy state of Export and Restore: the label reads "Exporting…" or "Restoring…", the button stays `accent` at 60% opacity, and there is no spinner animation. |
| **Failure message** | One line in `body-sm`/`ink` below the action that failed, for example, "Couldn't save. Your data wasn't changed." No icon, no red, no colored box. |
| **Confirm dialog** | `{components.dialog}` for Restore, Delete book, Delete card note, Remove sequence, and Pause (when Pause displaces an Up next). Heading states the consequence; confirm button labelled with the action ("Replace all data", "Delete book", "Delete card note", "Remove sequence", "Pause") in `button-primary`; **Cancel** beside it. No red. |
| **Empty state** | Bare bookcase: two or three empty birch planks on `shelf-wall`, the sentence "Your shelf is empty. Add your first book." in `body`/`ink-secondary`, and a **New book** `button-primary`. |
| **Focus ring** | `{components.focus-ring}` on every focusable element; spines use the two-tone `{components.spine.focus-ring}`. Never removed. |
| **Highlight ring** | `{components.highlight-ring}`: 2px `page` gap then 2px `accent` ring. Used on a newly added spine or row and on the spine during the finish moment. |
| **FINISHED stamp** | See [Finished covers and the stamp](#finished-covers-and-the-stamp) below. |
| **Finish fill** | The finished spine (or a re-read's re-ink) fills with its full color bottom to top, ease-out, with the highlight ring; then the ring and the color fade together to the finished fade (Colors → Finished fade). The Book's segment in Home's Sequence pane does the same left to right, without a ring. Timing and reduced motion: EXPERIENCE.md → State Patterns → Finish moment. Visual reference: the dark panel of [birch-v2-light-dark](mockups/birch-v2-light-dark.html) and the end state in [key-home](mockups/key-home.html) (Alternate 1). |

### Favicon

`{components.favicon}`. Our own drawing (MIT, like the repo; noted in a comment in the file). SVG only. Mock: [epic11-options](mockups/epic11-options.html), option F3.

- **Drawing:** a small shelf, three spines of different heights standing on one plank, on a 32-unit grid. Left spine 8 wide, 16 tall; middle 8 wide, 22 tall; right 7 wide, 14 tall; 1.5 units between spines; each spine has 2-unit rounded top corners (the spine's rounded top, scaled) and a square base. The plank runs nearly the full width (30 units), 4 units tall, 1 unit below the spines' bases. One flat fill, no outline, no label strips: at 16px they'd blur. The rest is transparent, so the tab strip shows around it. Path (fill `currentColor` in the mock): `M3 11a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14H3z M12.5 5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v20h-8z M22 13a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v12h-7z M1 26h30v4H1z`.
- **Production:** `{components.favicon.fill}`; under `@media (prefers-color-scheme: dark)` inside the SVG, `{components.favicon.fill-dark}`.
- **Dev:** the same drawing with `{components.favicon.dev-fill}`, and `{components.favicon.dev-fill-dark}` under the dark scheme.
- The SVG's `prefers-color-scheme` is Chrome's own color scheme (its Mode setting, which follows the OS by default), not bookvie's Theme toggle. The tab strip is drawn in that same scheme, so the fill always matches the strip it sits on. Check once by hand with Chrome's Mode set opposite to the OS.
- **Caching:** production and dev serve different files at the same `/favicon.svg`, and a dev server started with an explicit `--port 8765` would share the origin. The response should carry `Cache-Control: no-cache` (a note for the architecture step), so a tab never keeps the other mode's icon.

### Main book card

`{components.main-book-card}`.

- **Left column:** cover 200×300 with the cover shadow; under it a stack of `button-secondary` actions (Add card note; See card notes · N). A re-read's cover: Finished covers and the stamp.
- **Right column:** "MAIN BOOK" eyebrow in `accent` with a "⋯" icon button (`button-secondary`, 32×32, `ink-secondary` glyph) at the eyebrow's right end; title in `book-title-lg` as a `link` in `ink` (underline on hover and focus only); author in `author`; gauge; page field; re-entry line.
- **"⋯" menu:** a small `surface` list (`rounded.lg`, popover shadow) with the items "Pause" and "Open book" in `body`.

### Filter chips

`{components.chip}` toggle chips in labelled groups.

- **Favourites chip:** first in the row, before the first group name, with no group name of its own. A normal chip reading "Favourites" with a leading `{components.favourite-star.row-size}` star, filled with `{components.favourite-star.on}` (`on-dark` in dark) whether on or off. When on, it is the usual selected chip: `accent-soft` fill and 2px `accent` border, and the check glyph sits before the star. Gold marks what the chip is about; the selected style says it's on.
- **Groups:** names in `meta`/`ink-tertiary`: Status (Read · Unread), Type (Paperback · Hardcover · Ebook), Language ▾, Tag ▾, Publisher ▾.
- **Selected chip:** `accent-soft` fill, 2px `accent` border, and a leading check glyph.
- **Language ▾, Tag ▾ and Publisher ▾:** open a small `surface` list of checkboxes, each row in `body-sm`/`ink`, at most 320px tall and scrolling beyond that. When values are selected, the chip reads "Language: 2".
- **Publisher count:** after the name, one space apart, in `body-sm`/`ink-tertiary` ("Manning 49"). Not a right-aligned column. Language and Tag rows have no count.
- **Clear filters:** a `link` at the row end when any filter is on.

### Spine

`{components.spine}`. Visual reference: [key-home](mockups/key-home.html), [key-catalog](mockups/key-catalog.html).

- **Read (finished):** solid fill in the book's color faded `{components.finished.spine-fade}` toward the wall (Colors → Finished fade), `{components.spine.read-edge}` on the top and both sides (no bottom line; the spine stands on the plank), and the label in `spine-label` on the `spine-label-strip` plate.
- **Label strip:** Like a real spine label, it covers only the top of the spine. It is `{components.spine.label-strip-width}` wide with `{components.spine.label-strip-radius}` corners, centered on the spine, and starts `{components.spine.label-strip-top}` below the spine's top (`{components.spine.label-strip-top-marked}` on a spine with a marker, so the dot sits above it). Its length is the label's rendered length plus `{components.spine.label-strip-end-padding}` at each end, capped at `{components.spine.label-strip-max-length}` (96px), so the label is at most 88px long. Unread spines have no strip, so the strip also separates read from unread by shape, not only by color.
- **Label:** at the top, one line. A label that would make the strip longer than the cap is cut to one line ending in an ellipsis; the full title stays in the spine's accessible name and the popover.
- **Unread:** `spine-unread-fill` body, 1.5px `spine-unread-outline` on the top and sides (no bottom border), `spine-unread-text` label, no strip. Chromium draws a border in whole CSS pixels, so the outline renders 1px (2 device pixels on a 2× screen); that is accepted. The outline differs from the read edge in color, not width.
- **Main book, never finished:** unread body and outline. Its exact color fills the open part of the spine below the label strip, from the plank up to its reading percentage (0% at the plank, 100% at the strip's lower end), topped by `{components.spine.main-fill-line}` (2px `spine-edge`, full width) at the fill level. The fill line therefore never hides behind the strip and is always visible. On finish, the fill completes to the whole spine (Finish fill).
- **Re-read (Main or paused):** a read spine, faded, re-inked: the book's full color fills the open part below the label strip from the plank up to its reading percentage, with `{components.finished.reink-line}` at the fill level, exactly as a never-read Main book's fill; above the line the spine stays faded. Plus the Main-book marker, or the paused marker (sand, sky if Up next). On finish the re-ink fills to the top, then fades with the ring (Finish fill).
- **No stamp on spines.** A 28px spine has no room for it; the label strip already marks a read spine.
- **Favourite mark:** on a starred Book, a `{components.favourite-star.spine-mark-size}` `{components.favourite-star.spine-mark-background}` square with `{components.favourite-star.spine-mark-radius}` corners, centered, `{components.favourite-star.spine-mark-bottom}` above the plank, holding a `{components.favourite-star.spine-mark-star}` filled star in `{components.favourite-star.spine-mark-star-color}`. The same in both themes, like the label strip. On a Main book it sits over the fill. It isn't a marker dot, so a spine can show both.
- **Markers:** one 7px dot centered near the top with a 1.5px `marker-ring`: `spine-unread-text` (Main book), `marker-up-next` (Up next), `marker-waiting` (Waiting for you). Never two dots.
- **Focused or open:** `{components.spine.focus-ring}` — a two-tone ring (2px `page` band, then 2px `accent`), so it shows against neighboring spines, the shelf wall, and the walnut plank.

### Spine popover

`{components.spine-popover}`. Visual reference: [key-home](mockups/key-home.html) (Alternate 2).

- **Position:** anchored above the spine with a 14px rotated-square pointer; flips below the spine when there is no room above (top shelf row) and shifts inward at the viewport edges.
- **Left column:** title (`book-title-md`) followed by the favourite star (Favourite star), subtitle (`meta`, `ink-secondary`), authors, "N pages · year", status line with a mini spine glyph (faded for a finished Book), color line ("Color: Teal, from cover" in `meta`/`ink-secondary`).
- **Right column**, separated by a hairline: at most one `button-primary` (compact, 34px) with an optional hint line in `meta`/`ink-tertiary`; then `link`s ("Start reading" where applicable, "Open book →"); then the "Change color" block.
- **Change color block:** a "From cover" chip with the derived color dot, and the eight curated swatches (16px circles, each with its name as accessible name). Selected swatch or chip: 2px `accent` border plus `focus-halo` and a check glyph. On an unread book the block heading adds "· shown once read" in `ink-tertiary`. The swatches and the chip's dot always show full colors, even on a finished Book whose spine is faded (Colors → Finished fade).
- **Close:** "×" at the top right in `ink-tertiary`.

### Favourite star

`{components.favourite-star}`. One SVG star path, so it draws the same in every font: filled with gold when starred, a `{components.favourite-star.stroke-width}` outline with no fill when not. No glyph character. Mock: [epic16-options](mockups/epic16-options.html) (blocks 2–5). Where the mock and the spines differ, the spines win.

- **Book detail:** a plain icon button, `{components.favourite-star.button-size}` square target with no border, no fill and no hover background, holding a `{components.favourite-star.detail-size}` star, `{spacing.3}` after the `h1`'s text and centered on its first line. Starred: `{components.favourite-star.on}` (`on-dark` in dark). Unstarred: `{components.favourite-star.off-stroke}` outline. Focus: `{components.focus-ring}`.
- **Spine popover:** the same plain button with a `{components.favourite-star.popover-size}` star, after the title.
- **List view row:** the same plain button with a `{components.favourite-star.row-size}` star, `{spacing.2}` after the title link, with a `{components.favourite-star.row-target}` target that never makes the row taller. Unstarred, it is drawn only on row hover or focus within (EXPERIENCE.md → Favourite star); the reveal is instant, no fade.
- **Catalog tile:** no disc. The bare `{components.favourite-star.tile-size}` star, `{components.favourite-star.tile-inset}` in from the 2:3 cover box's top and left edges, with a paper halo: `{components.favourite-star.tile-halo}`. It is placed on the box, not the visible cover, so stars line up across a row; on a wide cover (covers sit at the box's bottom) it sits on the page just above the cover, where the halo still carries it (Oleg). An outline star draws a paper stroke 2 × 1.5px wider than its gray stroke, under it. Starred: filled `{components.favourite-star.tile-on}`. Unstarred: `{components.favourite-star.tile-off}` outline, drawn only on tile hover or focus within, instantly. The halo and colors are the same in both themes, like the stamp's paper: the cover, not the theme, is behind them. The star is drawn above the stamp and the wash. The button's target is `{components.favourite-star.tile-target}` around the star; its focus ring is `{components.focus-ring}` around that target.
- **Spine:** see Spine → Favourite mark.
- **No motion.** The star fills or empties at once; no pop, no sparkle, no animation (Brand & Style: no other reward).

### Finished covers and the stamp

Every cover of a finished Book, at every size, wherever covers are drawn (plan D2, D4–D10). The fade itself: Colors → Finished fade. Tokens: `{components.finished}`, `{components.finished-stamp}`. Mock: [finished-books-fade](mockups/finished-books-fade.html).

- **Picture cover:** `{components.finished.cover-filter}`, then a `{components.finished.cover-wash}` wash of `{components.finished.cover-wash-color}` over the visible cover. The cover hairline stays.
- **Typeset cover:** its fill faded as a spine's; the plate, title and author at full strength. A typeset cover is a wide spine, and graying it would make it look unlike its own spine.
- **No-cover placeholder:** unchanged, with the stamp.
- **Re-ink:** on a re-read (Main or paused), the visible cover shows its full picture or full color below the reading percentage (0% at the cover's bottom edge, 100% at its top) and the gray, washed cover above it, with `{components.finished.reink-line}` across the visible cover's width at the reading percentage. At 0%: Colors → Finished fade → Re-ink.
- **The stamp:** a rectangle on its own paper, turned `{components.finished-stamp.rotate}`, centered on the visible cover (not the empty part of a tile's box), above the wash and the re-ink. Built from the outside in: a `{components.finished-stamp.halo}` paper halo outside the paper, `{components.finished-stamp.paper}` paper with `{components.finished-stamp.paper-padding}` padding, a `{components.finished-stamp.outer-rule}` `{components.finished-stamp.ink}` rule drawn inside the paper's edge, over the padding (so 1px of paper shows between the two rules on the full stamp; on the mini they touch and read as one 2px rule, which is accepted), then a `{components.finished-stamp.inner-rule}` rule around the word with `{components.finished-stamp.word-padding}` padding. The word FINISHED in `{components.finished-stamp.font-family}` at weight `{components.finished-stamp.font-weight}`, `{components.finished-stamp.font-size}`, line height `{components.finished-stamp.line-height}`, `{components.finished-stamp.letter-spacing}` letter spacing, in `{components.finished-stamp.ink}`. Text never sits straight on a cover: the stamp brings its own paper. No shadow, no texture, no rough edge. `aria-hidden`.
- **Sizes:** the full stamp (tokens above) on covers 140px wide and up: Catalog tiles, the Main book card and Book detail. The mini stamp on the 44×64 thumbnails (Up next row, the empty Main book card's Up next suggestion, the Stats finished list, sequence rows), with the `mini-*` tokens and no halo. It shows at every size, even where the word is hard to read (Oleg, plan D10). Draw it so it scales exactly with the thumbnail (an SVG, for example): a browser can enlarge text below its minimum font size.
- **Fit:** the stamp has only these two sizes; it never grows or shrinks with the cover. On a short, wide cover it may overhang the visible cover onto the empty part of the tile's box. While a cover image is still loading (the box shows its loading fill), no stamp is drawn. It appears with the cover, so it never moves once drawn. A cover that fails to load becomes the typeset cover, stamped.
- **Read-ever:** the stamp shows on every Book with a finished Reading, a re-read included (plan D7).
- **Same in both themes:** the stamp, its paper and its ink. The wash and the typeset fade go toward each theme's own `shelf-wall`.
- **Never on** spines, sequence segments, Card note boxes or the open box strip.
- **No motion.** The stamp and the gray appear at once, wherever the cover is next drawn after a finish.

### Catalog tile

`{components.catalog-tile}`. Grid layout: Layout & Spacing → Tiles. Mock: [key-catalog-tiles](mockups/key-catalog-tiles.html). Reference: [catalog-tiles-reference](imports/catalog-tiles-reference.png); spines win over the reference where they differ (serif titles, no shadows).

- **Cover box:** 2:3, the column's width. The cover keeps its own shape inside it (`object-fit: contain`), at the bottom (`object-position: bottom`), with `{components.catalog-tile.cover-radius}` corners and a `{components.catalog-tile.cover-edge}` hairline so a white cover still has an edge on the page. Until the image arrives the box shows a flat `{components.catalog-tile.cover-loading}` fill with the same hairline, so the empty box still reads as a cover's place. No shadow, no crop. A cover is shown as is unless its Book is finished; a finished Book's cover is gray and stamped (Finished covers and the stamp).
- **Caption:** `{components.catalog-tile.caption-gap}` below the reading-bar slot. Every tile reserves the `{components.catalog-tile.reading-bar-slot}` slot under its box (the bar's gap plus its height), empty when there is no bar, so captions line up across a row. Line 1: the title in `book-title-sm` at weight 600, `ink`. Line 2: the first author in `body-sm`, `ink-secondary`, with "and N others" dropped (the accessible name carries it). Each is one line, cut with an ellipsis.
- **Finished:** the full FINISHED stamp on a gray cover (Finished covers and the stamp).
- **Reading bar:** on a Book with an unfinished Reading (Main or paused). A bar the cover box's width, `{components.catalog-tile.reading-bar-height}` tall, inside the reading-bar slot, `{components.catalog-tile.reading-bar-gap}` below the box, `{components.catalog-tile.reading-bar-track}` track with `{components.catalog-tile.reading-bar-fill}` fill to the Book's reading percentage (the catalog view's `percent`, ARCHITECTURE-SPINE AD-6), square ends. A re-read shows the stamp, the re-ink and the bar.
- **Unread:** no mark.
- **Typeset cover, read:** fills the whole box. The Book's spine color faded as a finished spine's (re-inked on a re-read), `{components.catalog-tile.typeset-edge}` all round, `{components.catalog-tile.cover-radius}` corners. A `{components.catalog-tile.typeset-plate}` plate inset `{components.catalog-tile.typeset-plate-inset}` from the sides, starting `{components.catalog-tile.typeset-plate-top}` from the top (a value kept from when it cleared the finished ribbon), with `{components.catalog-tile.typeset-plate-radius}` corners, holds the title (`book-title-sm` at its own weight 400, up to 4 lines, `{components.catalog-tile.typeset-text}`) and the first author (`meta`, 1 line). Like a spine's label strip, the plate keeps the text legible on any color.
- **Typeset cover, unread:** `{components.catalog-tile.typeset-unread-fill}` with `{components.catalog-tile.typeset-unread-outline}`, the title and author in `{components.catalog-tile.typeset-unread-text}`, no plate. It reads as an unread spine seen from the front.
- **Favourite star:** see Favourite star. It sits at the cover box's top left, clear of the stamp in the middle of the cover.
- **Focus and highlight:** the whole tile is one link; the `{components.focus-ring}` (and the `{components.highlight-ring}` after an add) goes around the cover box, not the visible cover, so every ring in the grid has the same size.
- **Dark theme:** same layout. The stamp and the plate are the same in both themes; a read typeset fill fades toward, and a picture cover's wash uses, the dark `shelf-wall` (Colors → Finished fade); `spine-edge`, the chrome colors and the unread typeset cover's `spine-unread-*` colors take their dark twins, as on unread spines.

### Card note box

`{components.card-note-box}`. One Book's card notes drawn as an open box with cards in it. Grid layout: Layout & Spacing → Card notes. Mocks: [epic14-options](mockups/epic14-options.html) and the claude.ai canvas "Card notes boxes — mockups" (private; boards 1, 2 and 5; not needed to build: this spine and epic14-options are enough). Oleg picked fade A, paper cards in both themes, and no edge line on the front. Where a mock and the spines differ, the spines win. The canvas uses a 32px column gap (it fits only 3 columns at 1024px), shows a placeholder in the search field, puts the search sentence on its own line, and puts the chip beside the `h1`.

- **Frame:** `{components.card-note-box.width}` × `{components.card-note-box.height}`. The whole box is one link, with `{components.card-note-box.radius}` corners for its focus ring. The cards and the front sit inside it, positioned absolutely.
- **Front:** the lower `{components.card-note-box.front-height}`, full width, `{components.card-note-box.front-radius}` corners, filled with the Book's exact spine color (Colors → Spine colors) whether the Book is read or unread. A finished Book's front isn't faded: on Card notes the color names the Book, not its state (Colors → Finished fade). It has the box-front shadow (Elevation & Depth) and no edge line, so a near-white front is outlined only by its shadow. The label carries the text, so the fill never has to.
- **Label:** a `{components.card-note-box.label-background}` plate (the spine label strip's paper), centered in the front with `{components.card-note-box.front-padding}` around it, `{components.card-note-box.label-radius}` corners, `{components.card-note-box.label-padding}` padding, `{components.card-note-box.label-gap}` between its lines. First comes the title in `book-title-sm`, `spine-label`, up to `{components.card-note-box.max-title-lines}` lines, then an ellipsis. Under it is the count ("12 card notes") in `meta`, `{components.card-note-box.count-color}`. Text never sits straight on the Book's color.
- **Cards:** `{components.card-note-box.card-width}` × `{components.card-note-box.card-height}` paper cards, `{components.card-note-box.card-background}` with `{components.card-note-box.card-border}`, `{components.card-note-box.card-radius}` corners, `{components.card-note-box.card-inset}` from the box's left edge. They stand behind the front, which hides their lower part. How many show depends on the note count (`{components.card-note-box.pile-steps}`; EXPERIENCE.md → Card notes shelf → A box). Card *i* of *k* (0 at the back) has its top at `{components.card-note-box.card-top}` − (*k* − 1 − *i*) × `{components.card-note-box.card-step}`, so a single card shows 10px above the front, and the back card of 7 shows 58px. Each card is turned slightly, by −1.6°, 1.2°, −0.6°, 1.8°, −1.2°, 0.8° and −1.8° in that order from the back; a smaller pile uses the first *k* angles. The pile looks handled, not stacked by a machine.
- **Match pill:** during a search it replaces the count on a box with matches: "3 of 12" in `meta` at weight 600, `{components.card-note-box.pill-foreground}`, on a `{components.card-note-box.pill-background}` pill, `{components.card-note-box.pill-height}` tall, `{components.card-note-box.pill-padding}` padding, `{components.card-note-box.pill-radius}` corners. A leading `{components.card-note-box.pill-dot-size}` dot in `{components.card-note-box.pill-dot}` comes `{spacing.2}` before the text. The pill is left-aligned in the label, where the count was.
- **Lift:** a box with matches moves up by 6px (`translateY({components.card-note-box.lift})`). No extra shadow, no scale.
- **Fade:** a box without a match shows its cards and front, label included, at `{components.card-note-box.fade}` opacity. One inner wrapper holds the cards and the front and takes the opacity, so they fade as one picture over `page` (the cards don't show through the front, nor the color through the label). The link around the wrapper is never faded, so the focus ring stays full strength. The faded contrast is a documented deviation (Colors → Contrast; EXPERIENCE.md → Accessibility Floor).
- **Motion:** the lift and the fade change over `{components.card-note-box.transition}`. Under `prefers-reduced-motion: reduce` they change at once.
- **Focus:** `{components.card-note-box.focus-ring}` at `{components.card-note-box.focus-offset}` offset around the whole box, faded or not. No hover change apart from the pointer cursor.
- **Dark theme:** the same box. The front keeps the Book's color, and the label, cards, count and pill keep the values above, like a spine's label strip. Only the page around the box and the shadow's strength change.

### Book detail

Accepted layout; mock [key-book-detail](mockups/key-book-detail.html). Mirrors the Main book card.

- **Left column (200px):** cover or no-cover placeholder (a finished Book's cover: Finished covers and the stamp); under it the action stack: one state-aware `button-primary`, then `button-secondary` actions in this order: Set as Up next, Pause, Mark finished, Mark as Side read or Remove from side, Add to sequence or Move to another sequence, Add card note, Edit, Delete. Edit Purpose is not in the stack; it is the `link` in the Current reading block.
- **Right column, top:** title in `book-title-lg` (the page `h1`) with the favourite star after it on the first line (Favourite star), subtitle, author in `author`, metadata grid in `body-sm`/`ink-secondary` (Pages, Edition when it isn't 1, Language, Publisher, Type, ISBN, Year), Tags as plain `chip`s. A Book in a sequence then has the `link` "Book 3 of 5 in Learn Rust" in `body-sm`, all sans.
- **Right column, blocks:** separated by hairlines, each under a `section-label` heading:
  - **Current reading:** status, gauge when active or paused, Purpose with an "Edit Purpose" `link`.
  - **Card notes (N):** Search card notes field, then up to the first three notes as `card-note`s in a three-column grid, each with an Edit `button-secondary`; below them the `link`s "Go through as a pile" and "See all card notes".
  - **Readings:** hairline-divided rows: started, finished, stars, Purpose fulfilled.
  - **How long until…?:** Pace calculator inline.
  - **Change color:** color line ("Color: Teal, from cover", "Color: Sage" or "Color: set by you") in `meta`/`ink-secondary` with a 16px swatch of the current color, then the "From cover" chip and the eight curated swatches, styled exactly as in the Spine popover; "· shown once read" on an unread Book.

### Stats finished list

The Books behind the Stats numbers (Epic 17). The bar that narrows them: [Monthly bars](#monthly-bars). Mock: [epic17-options](mockups/epic17-options.html). Oleg picked row R2 and bar B2. Where the mock and the spines differ, the spines win: the mock draws only the filled rating stars, and the list follows Book detail's five.

- **Heading:** the list's `h2` in `{typography.panel-heading}`, `ink`. **Show the whole range** is a `button` styled as a `link`, in `meta`, `{spacing.4}` after the heading's text, on its baseline.
- **Row:** `{components.stats-finished-row}`, an `ol` with no markers, each row divided by `{components.stats-finished-row.divider}` and `{components.stats-finished-row.padding-y}` above and below. Left to right, `{components.stats-finished-row.gap}` apart: the thumbnail, the text column (fluid), the end column (right-aligned).
  - **Thumbnail:** `{components.stats-finished-row.thumbnail-width}` × `{components.stats-finished-row.thumbnail-height}`, the size of the Up next row's, with `{components.stats-finished-row.thumbnail-radius}` corners. A cover is shown gray and washed (`object-fit: contain`, at the bottom) with a `{components.stats-finished-row.thumbnail-edge}` hairline and the mini FINISHED stamp (Finished covers and the stamp). Every Book listed is finished, so every thumbnail is faded and stamped, over Mary's "trophy shelf" objection (Oleg, plan D2: "faded too for consistency"). A Book being re-read now is re-inked to its percentage, as everywhere.
  - **Typeset cover:** a finished Book is always read, so its typeset cover is always the read variant: the Book's spine color faded as a finished spine's, `{components.stats-finished-row.typeset-edge}` all round, and a `{components.stats-finished-row.typeset-plate}` plate `{components.stats-finished-row.typeset-plate-inset}` in from the sides, `{components.stats-finished-row.typeset-plate-top}` from the top and `{components.stats-finished-row.typeset-plate-height}` tall, with `{components.catalog-tile.typeset-plate-radius}` corners. It holds no text at this size; the title is next to it. The mini stamp sits over it.
  - **Text column:** line 1, the title in `{components.stats-finished-row.title}` at weight `{components.stats-finished-row.title-weight}`, `{components.stats-finished-row.title-color}`; line 2, the author in `{components.stats-finished-row.author}`, `{components.stats-finished-row.author-color}`. Each is one line, cut with an ellipsis.
  - **End column:** line 1, "Finished 14 Mar 2026 · 611 pages" in `{components.stats-finished-row.meta}`, `{components.stats-finished-row.meta-color}`, tabular figures; line 2, the rating: five `{components.stats-finished-row.star-size}` stars `{components.stats-finished-row.star-gap}` apart, filled `{components.stats-finished-row.star-on}` up to the rating, the rest outlined in `{components.stats-finished-row.star-off}`, exactly as in Book detail's Readings. Never gold. An unrated row keeps the line's height, empty, so rows stay even. The word "Finished" is shown because the row's name says "finished 14 Mar 2026": a name must hold the visible text in one run (WCAG 2.5.3, axe `label-content-name-mismatch`; Oleg, Story 17.1, 2026-11-27).
  - **Link states:** the whole row is the link. Hover and `:focus-visible` underline the title only (the copy test, `frontend/scripts/copy.test.mjs`, needs a focus twin for every hover rule). Focus: `{components.focus-ring}` around the whole row.
  - **The stamp inside the link:** the thumbnail's mini FINISHED stamp sits inside the row link and is `aria-hidden`, so it adds nothing to the row's name. Its word is still a text node, and axe's `label-content-name-mismatch` reads it as part of the link's visible text. Oleg kept the stamp inside the link (Story 20.3, 2026-12-22, "keep it in"), so the stamp's word is set aside from that rule. This is the second accepted exception on Stats, next to the bar buttons' (UX-DR109, [Monthly bars](#monthly-bars) → Name and labels). It is narrower: the rows aren't skipped, and each row's name is still checked against its title, author and date. Only the stamp's word is left out of the visible text (`frontend/e2e/stats.ts` `statsAxeViolations`).
  - **No author:** the text column holds the title alone, vertically centered.
- **Dark theme:** the same layout. The tokens take their dark twins; the plate and the stamp are the same in both themes, and a typeset fill fades toward, and a cover's wash uses, the dark `shelf-wall`, as on tiles.
- **No motion.** Narrowing the list happens at once, like a range change.

### Monthly bars

`{components.monthly-bar}`. The states a bar takes once it can be selected (Epic 17; EXPERIENCE.md → Stats → Choosing a bar). Mock: [epic17-options](mockups/epic17-options.html), bar B2.

- **Selected bar:** the selected bar's track gets `{components.monthly-bar.selected-ring}`, and its value and period labels turn `{components.monthly-bar.selected-label}` at weight `{components.monthly-bar.selected-label-weight}`. The other bars with finishes keep their labels in `ink-secondary` at full contrast; only their fill drops to `{components.monthly-bar.dimmed-fill-opacity}` opacity. Bars with no finishes have no fill to dim. With no bar selected, every bar is drawn as before Epic 17.
- **Bar focus:** `{components.focus-ring}` around the bar's track. On the selected bar it moves out to a `{components.monthly-bar.selected-focus-offset}` offset, outside the highlight ring, so both show. Hover: the pointer cursor only, no other change.
- **No motion.** Selecting and dimming happen at once.
- **Name and labels.** A bar's name spells out its labels ("March 2026, 3 books, 1,335 pages" over "1,335" and "Mar"), so the short visible labels are not one run in the name. This is the accepted exception to the name-holds-the-visible-text rule (UX-DR109): axe's `label-content-name-mismatch` is excluded for the chart's bar buttons only, and the visually hidden table gives the same numbers (Oleg, Story 17.2, 2026-11-27).

### Sequence bar

`{components.sequence-bar}`. A sequence's Books as one row of segments (Epic 19). A segment is drawn like a spine lying on its side, so the bar reads as the same books in the same colors. Mock: [epic19-sequences](mockups/epic19-sequences.html) (E, both themes).

- **Size:** `{components.sequence-bar.height}` tall on a sequence card and on Home, `{components.sequence-bar.height-open}` on the open sequence. The bar is as wide as its card's content.
- **Segment width:** in proportion to the Book's pages (`flex: <pages> 1 0`), `{components.sequence-bar.gap}` apart, never narrower than `{components.sequence-bar.segment-min-width}`. When the Books don't all fit at that minimum, the minimum gives way to an equal share, so the bar never overflows or wraps: `min-width: min({components.sequence-bar.segment-min-width}, (100% − gaps) ÷ Books)`.
- **Finished:** filled with the Book's spine color faded as a finished spine's (Colors → Finished fade; toward `shelf-wall` even on a `surface` card, so one rule draws every finished fill), `{components.sequence-bar.read-edge}` all round. While it is re-read, its full color fills from the left to the re-read's percentage, ending in `{components.finished.reink-line}`; it still counts all its pages (EXPERIENCE.md → Sequence progress).
- **Not finished:** `{components.sequence-bar.unread-fill}` with `{components.sequence-bar.unread-outline}`. Pages read fill it from the left in the Book's exact spine color, ending in `{components.sequence-bar.fill-line}`, like the Main book's spine. At 0 pages there is no fill and no line. On its last page but not finished it is full and keeps the unread outline and the line.
- **No label strip:** a segment carries no text. Its contrast comes from the edge line and the outline, never from the fill (Colors → Contrast).
- **Numbers** (open sequence only): each Book's number centered `{components.sequence-bar.number-gap}` under its segment, in `{components.sequence-bar.number}`/`{components.sequence-bar.number-color}`, tabular figures; the Main book's in `{components.sequence-bar.number-current-color}` at weight `{components.sequence-bar.number-current-weight}`. When segments go below the minimum width, the numbers are left out.
- **Dark theme:** the same layout. A progress fill is the same in both themes; a finished fill fades toward the dark wall; the edge, outline and empty fill take their dark twins.
- **Motion:** only the fill after a finish and its fade (Finish fill). Any other change is instant.

### Sequences

Mock: [epic19-sequences](mockups/epic19-sequences.html), approved by Oleg 2026-12-18. Where it differs, the spines win. In the mock:

- the Home header, page field label and theme toggle don't follow this spine;
- the pace result leaves out the year (a date next year reads "23 January 2027");
- unread Books' covers are drawn in color (the spine: outlined, as on tiles);
- the bars give percentages in `aria-valuenow` (the spine: pages), and the list is named "Books in this sequence" (the spine: "Books in *Learn Rust*");
- the shelf in D lacks the "Finished *X*." line.

The parts:

- **Sequence card:** `{components.sequence-card}`. Line 1: the name in serif, `{components.sequence-card.name-size}` at weight `{components.sequence-card.name-weight}`, as a link in `ink` (underline on hover and focus only), and the "⋯" icon button of the Main book card at the right end. Then the numbers line in `{components.sequence-card.numbers}`/`{components.sequence-card.numbers-color}` with tabular figures, the bar, and the last line: text in `body-sm`/`ink-secondary` with the Book title as a serif `link` in `book-title-sm`/`ink`, and at its right end **Start reading**, **Resume** or **Remove sequence** as a `button-secondary`, 42px tall. The line keeps that height without a button.
- **Progress card** (open sequence): a `surface` card with `{spacing.6}` padding. The percentage in `gauge-figure` at the left, "2 of 5 Books finished · 840 of 1,900 pages" in `body`/`ink-secondary` at the right on the same baseline, then the bar with its numbers.
- **Sequence list:** one `surface` card, `{rounded.xl}`, holding `{components.sequence-row}` rows divided by hairlines. Left to right: the drag handle (six dots in `{components.sequence-row.handle-color}`, grab cursor, `{components.sequence-row.handle-target}` wide target); the number, right-aligned, `body`/`ink-secondary`; the cover at `{components.sequence-row.thumbnail-width}` × `{components.sequence-row.thumbnail-height}`, or the typeset cover of the Stats finished list, whose unread variant is the Catalog tile's without text (a finished Book's cover: Finished covers and the stamp); the title in `{components.sequence-row.title}`, up to 2 lines and then an ellipsis, over "author · N pages"; the status; the compact **Start reading** or **Resume** (30px `button-secondary`) on the next Book's row; then **Move up**, **Move down** and **Remove** as `{components.sequence-row.button-size}` square icon buttons (up arrow, down arrow, ×), `{components.sequence-row.button-gap}` apart.
- **The Main book's row** has a `{components.sequence-row.current-background}` background, and its status is `{components.sequence-row.status-main-color}` at weight `{components.sequence-row.status-main-weight}`. Every other status is `ink-secondary`.
- **Narrow list:** when the list is narrower than `{components.sequence-row.status-inline-min}` (a window under about 1256px), every row's status moves to its own line under "author · N pages", so at 1024px the title still has about 200px.
- **A disabled arrow** (first or last Book) keeps its shape with an `ink-tertiary` glyph, like the Pile's end buttons.
- **Dragging:** the row stays in place at `{components.sequence-row.drag-opacity}` opacity, and `{components.sequence-row.drop-line}` runs the list's full width between the rows where the Book will land. No shadow, no lift, no sliding rows.
- **Add a Book:** a section pane with the heading "ADD A BOOK", the field with its label above it (the column is too narrow for a label at the left), its results below, and hairline-divided result rows: title in `book-title-sm`, "author · N pages" or "In Leadership" in `meta`/`ink-secondary`, and a 30px `button-secondary` at the right. **Added** keeps the button's shape with `ink-tertiary` text.
- **Sequence pane** (Home): a section pane with `{components.sequence-pane.padding}`, the heading "SEQUENCE", then one line: the name in serif at `{components.sequence-pane.name-size}`, the place in `{components.sequence-pane.place}`/`{components.sequence-pane.place-color}`, and the numbers line at the right end; the bar under it. When the line is too narrow, the numbers line wraps under the name.
- **Long names:** a sequence's name is one line with an ellipsis on a card and in Home's pane, and up to 3 lines as the open sequence's `h1`.
- **Empty:** "No sequences yet. …" and "No Books in this sequence yet. …" are plain text in `body`/`ink-secondary`, in a `surface` card of the same frame, with no planks and no illustration; **New sequence** under the first is `button-primary`.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Keep color for the books; chrome stays neutral | Color chrome, headings, or status badges (except the DEV pill, see Colors → Dev amber; the filled favourite star, see Colors → Favourite gold; and the FINISHED stamp, see Colors → Stamp navy); the Dropbox backup line is words only |
| Use gold only to fill the favourite star | Gold text, borders, backgrounds, badges, gold rating stars or a gold outline for an unstarred Book; animate the star |
| Use sage only for actions, progress, focus, selection and search matches | Use sage decoratively or as a warning |
| Serif for book titles and sequence names only | Serif for UI text or numbers |
| Same 28px width for every spine; height in 8px steps within 120–200px | Variable widths, page-count-based widths, heights outside the range |
| Store and offer every Book's exact color (user-set, from cover, or curated); draw a finished spine faded 50% toward the wall, with the `spine-edge` line and the label strip at full strength | Lighten, darken or clamp a book's color for contrast, store the faded color, put the title straight on the fill, or gray a spine instead of fading it |
| Keep `spine-edge` fixed per theme so it is at least 3:1 against the wall for any fill | Derive the edge from the fill (fails for fills near the wall color) |
| Keep unread outlines and field borders at least 3:1 | Return to the pale decorative outline or `line`-colored field borders |
| Pair every marker with a legend, a ring, and an accessible name | Let a colored dot carry meaning alone |
| Show selection with a border or bar as well as a fill | Show selection with a tint alone |
| Flat surfaces, hairlines, tone | Shadows for hierarchy |
| Muted text for status facts and failures ("Couldn't save. Your data wasn't changed.") | Red, orange, warning icons, or alarm styling anywhere (dev amber is not a warning: Colors → Dev amber) |
| Use dev amber only for the dev favicon and the DEV pill | Amber in production, or amber on the update notice or any message |
| One quiet fill on finish, fading with the ring | Confetti, sound, bouncing, replays, an animated stamp |
| Show a never-finished cover as is; gray a finished Book's cover with the wall wash, re-ink it on a re-read, and stamp it FINISHED in navy on its own paper | Dim, tint or crop a cover for any other status; a red stamp; the stamp's word straight on a cover; the finished ribbon or any second finished mark |
| When a Card note box fades, keep its "M of N" pill or count, its accessible name and a full-strength focus ring | Let the fade alone say "no match", or fade the focus ring with the box |
| When a Stats bar is selected, ring it and dim only the other bars' fills | Dim the other bars' value or period labels, or let the dimming alone say which bar is selected |
| Draw a sequence's segments in the books' colors (a finished one faded, like its spine), with the edge line or the unread outline | A sage sequence bar, a check mark or badge on a finished sequence, or text on a segment |
| Same layout in light and dark; a Book's color, the label strips, the plate and the stamp identical in both; finished fills fade toward each theme's own `shelf-wall` | Theme-specific layouts, recolored book colors, or a fade toward one fixed color that glows on the dark wall |

## Direction history

### Phone layout (2026-12-24)

Deliberate reversals, from [phone-layout-plan](../../phone-layout-plan-2026-12-24.md) and a bmad-ux session with Oleg on the same day. A review that finds the old rule broken should cite this list, not file a bug. The desktop layout doesn't change.

| Was | Now | Why |
|---|---|---|
| Viewport: "Desktop Chrome only … No phone layout" | A phone layout for Chrome on Android; the desktop keeps its 1024px minimum and sideways scroll. | Oleg reads bookvie mostly on a Galaxy A34 once it is hosted (plan D1, D10, D12). |
| Navigation is the top nav on every page | On a phone, a bottom bar with a More sheet. | Four thumb-sized items fit; six don't (D3). |
| Catalog opens in the bookcase when no view is stored | On a phone it opens in Tiles. | On the phone Oleg is there to find one Book (D7). |
| New book fields in one fixed order | On a phone, required fields first and the rest under More details. | The required fields fit one screen (Oleg's pick B). |

Rejected in that session: a small popup or a page for More; filter lists on their own screen; filters unfolding in the page; two boxes or plain rows on the Card notes shelf; the desktop form order for New book; a side bar or a slim bar when held sideways. The option drawings stay in `.working/phone-*-options.html`.

### Earlier directions

[Birch Morning v2](mockups/birch-v2-light-dark.html) predates later decisions. Superseded there: its nav items, Home side panes, Main book buttons, header line, pale unread outline, ochre and sage spine values, spine labels set straight on the fill (no label strip, no edge line), two-line spine labels, and the bookcase scrolling inside Home. The three direction renders in `.working/` (lamplight-study, birch-morning, reading-room-ledger) are non-normative exploration.

### Finished books fade (2026-12-21)

Deliberate reversals, from [finished-books-fade-plan](../../finished-books-fade-plan-2026-12-21.md) (party-mode session with Oleg, 2026-12-21). A review that finds the old rule broken should cite this list, not file a bug. The old wording is quoted so it can be recognized.

| Was | Now | Why |
|---|---|---|
| Brand & Style: "A finished book has its color; an unread book is an outline waiting to be colored in. Uncovering the library … is the visible reward." | Finished books fade, the unread stand out, and re-reading inks a Book back in. | Oleg wants the eye on what's left to read: the reward is the shrinking set of Books still waiting, not more color on the shelf (D1). |
| Do: "Show a tile's cover as is, with status by ribbon and bar"; Don't: "Dim, desaturate, crop or tint covers to show status" | A finished Book's picture cover is gray with a 20% wall wash, a typeset cover is faded, both are stamped FINISHED, and a re-read re-inks them. | Oleg's ask was "grayed" and "a rectangle stamp", everywhere a finished Book appears (D2, D4–D6). |
| "Read spines use the book's own color, identical in both themes"; Do: "read spine fills … identical in both (only `spine-edge` has a dark twin)" | Finished fills fade 50% toward each theme's `shelf-wall`, so they differ by theme. The label strip, its label and `spine-edge` don't change. | Faded toward the wall, a spine sinks into the dark wall instead of glowing (Winston, D3). 50% is the session's pick from Murat's measurements (Colors → Contrast). |
| Catalog tile: the finished ribbon, with `ribbon-*` tokens | Retired. The FINISHED stamp is the one finished mark; tiles keep the reading bar and the favourite star. | One finished mark, not three (Sally, D9). |
| Don't: "Red, orange, warning icons, or alarm styling anywhere" (unchanged), and no colored status badges | A navy stamp on covers, the one new hue. | Navy, not red, keeps the no-red rule (D6). The stamp is a status mark, not a reward badge: Brand & Style's "no badges" means achievement badges. |
| Sequence bar: a finished segment "filled with the Book's exact spine color" | Faded like its spine; re-inked from the left while re-read. | A segment is a spine lying on its side (plan §3, change 6). |
| Finish fill: "then stays solid" | Fills in full color, then fades with the ring. | One last look at the color, then the Book steps back (Oleg, 2026-12-21). |
| EXPERIENCE.md Book states rule 1: "A re-read of a finished Book keeps its full-color spine" | A re-read is faded and re-inked to its percentage, Main or paused, and keeps the stamp. | Winston's re-ink idea (D8); the stamp means read-ever (D7). |

Kept on purpose: the Change color swatches show full colors (D11; that is why finished spines fade rather than go gray), accessible names don't change (D12), and the "X of Y finished" meter is unchanged (D15).

The mock [finished-books-fade](mockups/finished-books-fade.html) is a static copy of the claude.ai canvas "Finished books fade mockups" (five artboards, Oleg's calls on ink, fade and Stats applied). In the mock:

- the bookcase re-inks over the spine's whole height (the spec: the open part below the label strip, as a Main book's fill);
- the cover wash is the `page` color (the spec: `shelf-wall`), and the tiles board has no dark version;
- the stamp sits a little above the cover's middle (44% on tiles, 40% on Home; the spec: centered);
- the Main book card's cover is 140×210 with a 12px stamp (the spec: 200×300, the full stamp at 14px);
- the Stats thumbnails are 40×60 and their typeset covers have no plate (the spec: 44×64, with the plate);
- the tile's typeset plate starts 40px from the top (the spec: 34px);
- the Stats board shows a few rows with a "Finished in 2026" heading and a count, not the full list layout, washes its typeset thumbnails as well as its pictures, and puts the mini stamps at 44% (the spec: Stats finished list; a typeset cover is faded, not washed);
- the bookcase's label strips run the spine's whole height and its Main marker is a 10px sage dot with a 2px ring (the spec: Components → Spine);
- the tile's typeset plate is inset 12px and the reading bar is 4px tall (the spec: `{components.catalog-tile}`).
