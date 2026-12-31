# keyboard-comment-nav.js

A shared `@require` helper implementing this repo's comment-thread
keyboard navigation.

```js
// @require https://raw.githubusercontent.com/jshute96/userscripts/main/lib/keyboard-shortcuts.js
// @require https://raw.githubusercontent.com/jshute96/userscripts/main/lib/keyboard-comment-nav.js
```

Order matters: this file calls into `keyboard-shortcuts.js`. The
manager runs required files sequentially in the userscript's own
sandbox before the body, so the second sees the first.

## Summary

The comment-thread navigation shared by every site in this repo that
has it. A site config supplies its selectors and one tree accessor,
`parentOf`; this file supplies all nine keys and everything behind
them — which comment counts as current, how the page scrolls, which
comments are eligible, and the log lines.

### The keys

| Key | Action |
| --- | --- |
| `c` | Open the comments |
| `j` | Go to next comment |
| `k` | Go to previous comment |
| `h` | Go to next comment at this level |
| `l` | Go to previous comment at this level |
| `p` | Go to parent comment |
| `r` | Go to root comment of this thread |
| `n` | Go to next comment at parent level |
| `m` | Go to next comment at root level |

Plus `?` for the shared help overlay, from `keyboard-shortcuts.js`.

Registration order is what the help screen shows, so it runs outward:
get to the comments, move within one, then up, then past.

### Every key works on every site

Sites differ in how deep their threading goes, but all nine keys are
bound everywhere and each does the most sensible available thing. The
duplication in shallow cases is deliberate — there's one set of keys
to learn, not one per site.

| Key | Nested threads | One level of replies | Flat comments |
| --- | --- | --- | --- |
| `j` / `k` | next / previous comment | same | same |
| `h` / `l` | next / previous sibling | between roots, or between replies within a thread | same as `j` / `k` |
| `p` | parent | reply → its root; root → nothing | nothing |
| `n` | parent's next sibling | next thread (same as `m`) | same as `j` |
| `r` | thread root | reply → its root (same as `p`) | nothing |
| `m` | next thread | next thread | same as `j` |

`p` and `r` mean "go up", and there's no up from a root — so on a root
they log that they have nowhere to go and don't scroll.

## Visible changes

* All nine keys are bound on every site that uses this library.
* Hidden comments (collapsed threads, inactive filter tabs) are never
  jumped to.
* Repeated presses keep advancing instead of stalling while a smooth
  scroll is still animating.

## Implementation

### The tree model

The entire model is a flat display-ordered list of comments plus
`parentOf(el)`. Depth, thread root, next thread, and skip-past-subtree
all derive from those two:

```js
depthOf = el => { let d = 0; while ((el = parentOf(el))) d++; return d }
rootOf  = el => { while (parentOf(el)) el = parentOf(el); return el }
rootsOf = () => all.filter(c => !parentOf(c))
```

The level moves (`h`, `l`, `n`, `m`) are then a single primitive:
scan display order from the current comment for the first one no
deeper than a given depth — the current depth for `h`/`l`, one less
for `n`, zero for `m`.

Indexing into a sibling list would be the obvious implementation and
is the wrong one: it dead-ends. On a thread's last reply `h` found no
next sibling and reported "nowhere to go" with half the page still
below, and `n` did the same whenever the *parent* was itself a last
child. Scanning by depth escalates on its own, and where a sibling
does exist it *is* the first comment at or above the current depth
(everything in between is a descendant), so the common case is
unchanged.

Nothing is skipped in either direction. Forward, the comments passed
over are the current subtree; backward, they're the previous sibling's
subtree — and from a first child the previous comment at or above its
depth is the parent itself, which is why `l` there behaves like `p`.

Depth also carries the degradation: with no `parentOf`, every comment
is at depth zero, so `h` naturally becomes `j`.

`parentOf` returns live DOM elements, so identity comparison is valid.

`depthOf` and `rootsOf` call it once per comment, so a `parentOf`
that *scans* the comment list to find the parent makes them quadratic.
Sites in that shape derive the whole map in one left-to-right pass and
wrap it in `CommentNav.parentMapper`:

```js
parentOf: CommentNav.parentMapper(all => {
  const map = new Map();
  // … one pass, map.set(comment, parent) …
  return map;
})
```

The library builds the comment array fresh on each keypress and passes
that same array everywhere, so keying the cache on it gives exactly one
build per keypress and O(1) lookups within it. A `WeakMap` means the
entry dies with the array. Sites whose parent is a DOM ancestor
(`closest`) are already cheap and don't need it.

### Site config

| Field | Required | Meaning |
| --- | --- | --- |
| `tag` | yes | Log prefix. |
| `comments()` | yes | Flat, display-ordered list of comment elements. |
| `body(el)` | | Element used for viewport intersection. Defaults to `el`. |
| `parentOf(el, all)` | | Parent comment, or null. Defaults to null — a flat site. |
| `id(el)` | | Label for logs. Defaults to `#<index>`. |
| `commentsTop()` | | Element `c` scrolls to. |
| `open` | | `{ canOpen(), click() }` for sites that don't render comments until a button is clicked. |
| `enabled()` | | Gate for everything but `c` (panel open, on a comments page). |
| `container()` | | Scroll container, when comments have their own. |
| `headerOffset(el)` | | Sticky-header height to offset scrolls and the current-comment test by. Called with the jump's target element when computing a scroll destination, and with no argument for the current-comment test — see below. |
| `strategy` | | Scroll strategy, below. |
| `capture` | | Passed through to `keyboard-shortcuts.js`. |

### Current-comment detection

The "current" comment is the first one whose **body** intersects the
viewport — never whichever has focus. Anchoring on the body rather
than the comment container matters: a container wraps the whole
subtree plus header and reply bar, so it stays intersecting long after
the user has visually scrolled into the next comment, and `j` gets
stuck.

A comment must have `MIN_VISIBLE_PX` (30) of its body visible *below*
`headerOffset()` to qualify. Without that slack, a comment that's just
been scrolled past still has a sliver bleeding behind the sticky
header, so a naive `bottom > 0` test re-picks it and `j` stalls.

#### Above the list, there is no current comment

Before any of that, `findCurrent` asks whether a jump to the first
comment would still carry us *downward*: if `jumpDistance(all[0])`
exceeds `ANCHOR_SLOP_PX` (4), it returns `null`.

This is the rule to get right on a new site, because the case is the
one every reader hits first. A comments pane or section that opens at
its top shows the first comment straight away, some way down the
viewport — under a heading, a tab strip, a "share your thoughts"
composer. Intersection alone calls that first comment "current", so
`j` steps *past* it to the second and the first one is skipped unless
the reader thinks to press `k`. Reporting no current comment instead
makes the downward keys (`j`, `h`, `n`, `m`) land on the first
comment, which is what "next" plainly means from above the list. The
upward keys report nowhere to go, which is also right.

**Ask it as a scroll distance, not as a position.** `jumpDistance`
mirrors `scrollToEl`'s arithmetic and clamps the destination to the
scrollable range, so it answers for the scroll that would really
happen. Two things go wrong when the question is asked geometrically
("is the first comment below the header line?"), and both were shipped
and reported before the distance form replaced them:

* **A jump parks the comment, not its body.** Every scroll strategy
  takes `el`; `findCurrent`'s visibility gate takes `bodyOf(el)`, and a
  body starts 20-30px below its comment's top — avatar, name,
  timestamp sit above it. Measuring the body therefore read a comment
  we had just landed on as still unreached, and the next key re-jumped
  to it instead of advancing. `j` after `j` hid this behind
  `lastJumpTarget`; `c` clears that deliberately, so the visible
  symptom was that the first `j` after `c` did nothing at all.
* **The scroll may not be able to reach the anchor.** The Verge's
  drawer scrolls 144px in total, and on a short thread its first
  comment sits ~500px down and simply cannot come up. A geometric test
  stays true there forever, so every `j` after a `c` costs a wasted
  press, permanently. Clamping catches it: a jump that cannot move
  reads as no jump, and the comment counts as reached.

The `ANCHOR_SLOP_PX` tolerance is what keeps the rule from firing on a
comment we *have* arrived at: a smooth scroll settles a pixel or so off
its target and `headerOffset()` is a fractional measurement, so an
exact comparison would read a landed comment as not yet reached. It is
the same idea and the same value as the settle scroller's
`DRIFT_TOLERANCE_PX`.

The rule is deliberately scoped to the first comment rather than
generalized to "any comment we haven't reached". Mid-list, the comment
you have scrolled into is genuinely current even when a jump to it
would still move the page a little, and treating it as "not arrived"
would make `k` ambiguous.

`lastJumpTarget` holds the comment we most recently scrolled to and is
treated as "current" on the next keypress. With smooth scrolling the
viewport hasn't caught up when the next key arrives, so a pure
viewport check would re-pick the same source, recompute the same
target, and look like the script is doing nothing. It's invalidated by
`wheel`, `touchmove`, and any unbound keypress (PageDown, arrows,
space) — all signs the user moved the viewport themselves.

#### Testing: move the page as a user would

A scroll made from code (`scrollIntoView` or `scrollTo` in `sm-dev eval`)
fires none of those events, so `lastJumpTarget` survives it. The next
key then moves from the comment the script last jumped to, not the one
now on screen. It looks like a bug, but the script is right: a real
user can't scroll without one of those events. Position the page with
a real input instead: a `mouseWheel` event through the
`SourceMonkey-dev` skill's `cdp.mjs`, or an unbound key such as
`PageDown`.

### `headerOffset` is asked two different questions

`headerOffset` is called from two places, and a site with a header that
appears and disappears wants to answer them differently:

* **From `scrollToEl`, with the target element** — "how much room
  should this jump leave at the top?" A site whose header's visibility
  depends on scroll direction can compare the target's current
  `getBoundingClientRect().top` against the viewport to work out which
  way the page is about to move, and reserve the header's height only
  when it's about to reappear. (Substack hides its bar on scroll-down
  and slides it back on scroll-up, so a constant is wrong half the
  time in each direction.)
* **From `findCurrent`, with no argument** — "how much of the viewport
  is covered *right now*?" This one wants the header's actual current
  occlusion, since it's deciding which comment the user is looking at.

Sites whose header simply sits there answer both with the same number
and can ignore the argument entirely.

### The comment list is never cached

`comments()` is re-queried on every keypress. The visible set can
change from lazy "show replies" expansion, SPA navigation, filter tabs,
sort changes, or new comments arriving, and re-querying handles all of
them without subscribing to any site event. Results are filtered by
`offsetParent !== null` to drop comments inside a `display: none`
ancestor — they have zero-area rects so they never qualify as
"current", but `j` from the comment before them would pick them as a
target and the scroll would resolve to a degenerate position, looking
exactly like `j` being stuck.

### Scroll strategies

These differ between sites for real reasons, so this stays pluggable:

* `intoView` (default) — plain `scrollIntoView` on the window, or a
  computed `window.scrollTo` when `headerOffset()` is non-zero, since
  `scrollIntoView` has no offset option. Comments with a
  `scroll-margin-top` (Substack's have 80px) use the computed `scrollTo`
  too, since `scrollIntoView` would stop that far short.
* `settle` — `intoView` plus drift correction. `scrollIntoView`
  computes its destination once and animates to that fixed offset; a
  page that lazy-loads images and injects ad slots keeps growing
  *above* the target during the animation, so we land short. After the
  scroll settles, re-measure and re-issue if the target moved. Bails
  when the scroll is clamped at the document end — that's the browser
  doing all it can, not drift.

  **The offset is re-asked for on every correction**, not captured
  once. A correction is a new scroll, and on a site whose header
  appears and disappears the right offset can have changed since the
  original: correcting a 12px overshoot means scrolling *up* 12px,
  which is exactly what makes Substack's header slide back in, so the
  destination that was right a moment ago now has 72px of header over
  it. Re-asking converges in one extra correction; capturing the
  offset leaves the target under the header.
* `container` — `scrollTo` on the panel's own scroll container.
* `raf` — hand-rolled cosine easing writing `container.scrollTop`
  directly, for containers where both `scrollIntoView` and `scrollTo`
  silently no-op (observed on WaPo's fixed drawer with
  `scrollbar-gutter: stable`).

Both container strategies fall back to a window scroll, with a log
line, when `container()` comes up empty. A site's container lookup is a
search — NYT walks the drawer for a computed `overflow-y`, WaPo walks
composed ancestors for a scrollable host — and either can fail against
a redesign. Landing in roughly the wrong place beats throwing out of
the keydown handler, where nothing surfaces without DevTools open.

### Logging

Every action logs `<tag> <key>: <action> -> <target>`, or
`<key>: <action> — nowhere to go from <target>`. The shape is
identical across sites, so a spec (or a person) can grep for it
without knowing which site it came from.

### `c`

`c` scrolls to `commentsTop()`. When that returns nothing and the site
provides `open`, it clicks the button that renders the comments
instead. If neither is available its `when` predicate returns false, so
the keystroke passes through to the site rather than being swallowed.

#### `open.anchorAfterOpen`

Opening normally ends the press: most `open` controls reveal a panel
that is already at its top, so `c` opens and the *next* `c` anchors.
Set `open.anchorAfterOpen` when the site's own control **scrolls the
page itself**, because then where the press ends is decided by the
site, not by us, and no scroll strategy can help — the library never
scrolled.

The Athletic's "Open Comments" pill is the case this exists for. On a
fresh article neither anchor is rendered yet, so `c` clicks the pill;
the pill scrolls, and lazily-loaded content lands above the comments
banner while it does. Measured on one article, the document grew from
9417px to 15350px and the banner finished 651px *above* the viewport;
on another the reader saw it ~800px *below*. Either way `c` looked like
it missed.

With the flag, once `commentsTop()` appears (polled for up to 5s) we
scroll to it ourselves, and a single `c` lands the banner at the header
offset. Pair it with `strategy: 'settle'` where the page is still
growing, or the re-anchor inherits the very undershoot it's correcting
— on The Athletic settle then reports corrections of 271px and 797px on
that first jump.

The pending re-anchor is cancelled by anything that invalidates
`lastJumpTarget` (wheel, touchmove, an unbound key) and by any nav key,
since a scroll arriving seconds later on a reader who has since moved
is worse than not finishing the job.

It deliberately does **not** set `lastJumpTarget`: `c` means "go to the
top of the section", and the next `j` should advance from whatever
comment the viewport actually lands on.

Where `c` lands therefore decides what the next `j` does, and both
landings are fine. If `c` stops above the first comment (Pinkbike,
Reddit, The Athletic, WaPo anchor on the section or drawer header),
"above the list, there is no current comment" above means the next `j`
goes *to* the first comment. If `c` lands *on* the first comment
(Hacker News, Substack, Medium, The Verge, The Atlantic all anchor
there), the next `j` advances to the second. What still needs checking
on a site with a sticky header is the opposite error: if `c` leaves the first comment's body above
`headerOffset() + MIN_VISIBLE_PX`, it's scrolled past rather than
short of, and the next `j` starts from the *second* comment. The fix
belongs in the site's landing position, not here — see
`sites/substack.com/keyboard-comment-navigation.md`, where the header's
own animation was making the landing and the gate disagree.
