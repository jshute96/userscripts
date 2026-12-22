# <img src="../../site-icons/nytimes.com.ico" width="24" height="24" alt=""> The Athletic: Keyboard comment navigation

## Summary

This adds keyboard shortcuts for navigating comment threads on The Athletic.

`c` opens the comments, `j` / `k` go to next / previous. Other keys are listed below.<br>
`?` opens help showing all the keys.

Scripts adding the [same key bindings for several other sites are available here](https://github.com/jshute96/userscripts/blob/main/README.md#keyboard-comment-navigation).

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `c` | Open the comments, loading them if needed |
| `j` / `k` | Go to next / previous comment |
| `h` / `l` | Go to next / previous comment at this level, skipping the current subtree |
| `p` | Go to parent comment |
| `r` | Go to root comment of this thread |
| `n` | Go to next comment at parent level |
| `m` | Go to next comment at root level |
| `?` | Show all shortcuts on this page, from this and any other userscript |

Keys work anywhere on the article page.

## Visible changes

* The keyboard shortcuts above, using smooth scrolling.
* `c` on a page whose comments haven't been lazy-loaded yet clicks the
  "Open Comments" pill in the article toolbar, so the site loads and
  scrolls there itself — then, once the comments banner appears, `c`
  scrolls to it properly. One press, whatever state the article
  loaded in.
* No other visible markup changes — the script only attaches a
  `keydown` listener.

## Implementation

### What The Athletic's comment page looks like

The Athletic is the comments UI mounted at NYT under
`https://www.nytimes.com/athletic/<id>/<year>/<month>/<day>/<slug>`.
The comments UI is rendered with CSS-module classnames whose suffix
hashes rotate on every deploy (e.g.
`paginated-comments_ReplyBar__XYSma`). We match by prefix with
attribute-substring selectors: `[class*="ReplyBar"]`,
`[class*="Comment_BodyTypography"]`. Comments themselves are matched by
their `data-comment-id` attribute.

The site has two comment renderers, and picks one with the feature flag
`community-comments-pagination-enabled`. The markup described here is
the paginated renderer's. The older one uses `Comment_Base__…` for each
comment, `Comment_Reply__…` for replies and `Comment_BodyContainer__…`
for the text, with no `data-comment-id`. Each selector matches both
forms.

Threads are flat — exactly one level of replies:

- Each comment is rendered as
  `<div class="paginated-comments_Comment__…" data-comment-id="<uuid>">`.
- A reply also has `paginated-comments_ReplyBar__…` on the same
  element.
- Each thread has its own wrapper `div`, holding the root and then its
  replies, each in further unnamed wrappers. No comment element is
  nested inside another (verified by parsing a captured snapshot). The
  thread a reply belongs to is the most recent preceding non-reply
  comment in document order.
- The body text lives in a descendant
  `[class*="Comment_BodyTypography"]` paragraph. We test that paragraph
  (not the outer wrapper) for viewport
  intersection — the wrapper includes the avatar row, like / reply
  bar, etc., and can stay barely-intersected with the viewport
  after we've visually scrolled into the next comment.
- The comments UI is rooted at `<div id="comments-section">`
  (also carrying an `Article_CommentsWrapper__…` class), but that
  wrapper starts above a sponsored "Connections" puzzle tile, so
  scrolling there leaves the puzzle at the top of the viewport
  instead of the comments. The actual `COMMENTS <count>` banner
  row inside the wrapper carries a class prefixed
  `Comments_CommentBanner_` — that's the anchor we use for `c`,
  with `#comments-section` as a fallback if the banner class is
  ever renamed.
- The Athletic doesn't render any of the comments markup
  (`#comments-section`, banner, or any `data-comment-id` elements)
  until the section scrolls near the viewport. On a fresh article
  load both `c`-anchors above are missing. The article toolbar at
  the top of the page has a `<button aria-label="Open Comments"
  class="Pill_Pill__…">` whose own click handler scrolls the page
  to the comments and triggers the lazy load. When neither anchor
  is present, `c` clicks that button instead of scrolling.
- **Where the pill leaves you is unreliable, and not ours to
  control.** Its scroll runs while the page is still growing — a
  sponsored puzzle tile and a "What did you think of this story?"
  module both render above the banner — so it overshoots or
  undershoots by hundreds of pixels. Measured on one article the
  document grew 9417px → 15350px during the press and the banner
  finished 651px *above* the viewport; on another it ended up ~800px
  *below*. Because the library never scrolled on that press, no
  scroll strategy could fix it.

  So the script sets `open.anchorAfterOpen`, which has the library
  poll for `commentsTop()` after clicking (up to 5s) and then scroll
  to it. It also sets `strategy: 'settle'`, without which the
  re-anchor inherits the same growth problem — settle reports
  corrections of 271px and 797px on that first jump. A single `c`
  then lands the banner at the header offset (measured 119.5 and
  119.7 against a 120px `scroll-padding-top`).

  A pending re-anchor is cancelled if the reader moves the viewport
  or presses a nav key while it waits.

Log lines identify comments by position in the flat list (`#3`).

The comments are typically lazy-loaded — a "Load more" button at
the bottom expands the list. The script doesn't need to coordinate
with that: every keypress re-queries the live DOM, so newly
appended comments are picked up automatically.

### What we assume stays stable

The script breaks if any of these change:

1. Each comment element has a `data-comment-id` attribute (older
   renderer: a `Comment_Base__` class).
2. Replies are distinguished from roots by an additional class
   containing `ReplyBar` (older renderer: `Comment_Reply__`).
3. Each comment contains an element with a class starting with
   `Comment_BodyTypography` (older renderer: `Comment_BodyContainer`)
   that holds the comment text.
4. The `COMMENTS <count>` banner row inside the comments wrapper
   carries a class prefixed `Comments_CommentBanner_`. As a
   fallback if that class is renamed, the wrapper still has
   `id="comments-section"`.
5. Threads stay flat (one level of replies, each root followed by
   its replies in document order). If The Athletic introduces nested
   replies, `p` will need to walk up the reply chain instead of
   resolving to the most recent non-reply, and `j`/`k` may
   need a "skip subtree" variant (`h`/`l`).

### URL handling

The `@match` is `https://www.nytimes.com/athletic/*`, broad enough
to cover both article pages (where comments exist) and any sibling
paths under `/athletic/`. The script always registers its keydown
listener; the handler queries the DOM on every keypress, so on
non-article pages it simply logs `no comments on page` and does
nothing. NYT navigates between articles client-side, so a narrow
article-only `@match` would miss in-app navigations (see the
`SourceMonkey-userscripts` skill's `references/spa-navigation.md`); the broad `@match` plus
DOM-time gating avoids that problem without needing URL-change
detection.

### If this breaks in the future

Triage in order (see the `SourceMonkey-userscripts` skill's "When a
script stops working" for the general process):

1. Open DevTools, look for `[athletic nav] initializing`. Missing
   → `@match` or install issue.
2. Press `c` while the comments section is fully off-screen. If
   it logs `no comments anchor or open button found`, the
   `aria-label="Open Comments"` selector has broken — find the
   toolbar pill in DevTools (it lives in the article header and
   shows a chat icon + count) and update `SEL.openButton`. If it
   logs `no comments anchor found` while comments are visible on
   screen, both the `Comments_CommentBanner_` class prefix and
   the `#comments-section` id have changed; update
   `SEL.sectionTop`.
3. Press `j`. If it logs `no comments on page`, the
   `data-comment-id` attribute has changed; re-check the comment markup and update `SEL.comment`.
4. Press `p` while on a reply. If it logs `is already a root`,
   the `ReplyBar` class has been renamed or moved off
   the comment element; update `SEL.reply`.
5. If `j`/`k` feel one comment "off" (current detection seems to
   lag the actual viewport), re-check the
   `Comment_BodyTypography` class prefix — falling back to the
   wrapper rect changes the viewport-intersection answer.

### How we modify the page

We do not modify the DOM. The navigation itself lives in
[`lib/keyboard-comment-nav.js`](../../lib/keyboard-comment-nav.js) —
current-comment detection, the remembered jump target that keeps
chained presses advancing during a smooth scroll, the hidden-comment
filter, the scroll strategies, and all nine key bindings are shared
with the other comment-navigation scripts and documented there. Key
dispatch, the typing guard, and the `?` help overlay come from
[`lib/keyboard-shortcuts.js`](../../lib/keyboard-shortcuts.js).

What's left in this script is the site config:

* `comments()` — `[data-comment-id]`, or `[class*="Comment_Base__"]` in
  the older renderer. This isn't limited to `#comments-section`, because
  only article pages have that id.
* `body()` — `[class*="Comment_BodyTypography"]`, or
  `[class*="Comment_BodyContainer"]` in the older renderer. The Athletic uses
  CSS-modules with hashed suffixes that rotate every deploy, so class
  selectors match only the stable part of the name.
* `parentOf()` — threads are one level deep, and no comment
  element contains another: a root and its replies follow in document
  order.
  So a reply's parent is the nearest preceding non-reply. Tracked in
  one left-to-right pass through `CommentNav.parentMapper` rather than
  scanned backwards per comment, which would be O(n) inside the
  library's O(n) sibling scan.
* `headerOffset()` — NYT sets `scroll-padding-top` on `<html>` to
  clear its fixed top nav; we reuse that value so a comment mostly
  hidden behind the nav isn't treated as "current".
* `commentsTop()` — `[class*="Comments_CommentBanner"]`, falling back
  to `#comments-section`. The banner is preferred because
  `#comments-section` sits above it with a sponsored puzzle tile in
  between, which is not where `c` should land.
* `open` — `button[aria-label="Open Comments"]`. The Athletic doesn't
  render the comments markup until it scrolls near the viewport, so
  when neither anchor exists we click the pill and let the site load
  and scroll there itself.