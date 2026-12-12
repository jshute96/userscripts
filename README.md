# My userscripts repository

These are some of my userscripts.
Scripts are arranged by target site under [sites/](sites/).

For background, the [awesome-userscripts](https://github.com/awesome-scripts/awesome-userscripts#tutorials) list has good tutorials,
and [Greasy Fork](https://greasyfork.org/) hosts thousands of existing scripts to browse and install.

Some of my scripts are generally useful and are
[published on Greasy Fork here](https://greasyfork.org/en/users/1604620-jeff-shute).
Some are just my personal tweaks or preferred defaults that probably don't make sense for others.

My scripts here were mainly developed using Claude Code.  I'm working on an optimized setup for agentic development for userscripts.  See below.

My modest ambition: **Fix the internet.**  Every broken or annoying website I use, I can fix it.  Every time I wish a site had some missing feature, I can add it.  Claude Code makes this possible now, with the right tools and workflow around it.

## My userscripts

All scripts have a `doc`, describing what it does and how it works in more detail.
<br>
Scripts uploaded to Greasy Fork have a `GF` link.

### Miscellaneous

<!-- update_readme.py category=default -->
| &nbsp;Site&nbsp; | Script | Doc | GF | Description |
| :---: | --- | --- | --- | --- |
| <img src="site-icons/amazon.com.ico" width="16" height="16" alt=""> | [Amazon: Show orders not yet delivered](sites/amazon.com/show-not-yet-delivered.user.js) | [doc](sites/amazon.com/show-not-yet-delivered.md) | [GF](https://greasyfork.org/scripts/604064-amazon-show-orders-not-yet-delivered) | Adds a "Not Yet Delivered" tab on the "Your Orders" page, next to "Not Yet Shipped". |
| <img src="site-icons/chrome-logo.png" width="16" height="16" alt=""> | [Chrome: Better JSON viewer](sites/any/chrome-json-viewer.user.js) | [doc](sites/any/chrome-json-viewer.md) | [GF](https://greasyfork.org/scripts/601162-chrome-better-json-viewer) | Replace Chrome's JSON viewer with one that pretty-prints by default, and has syntax highlighting. |
| <img src="site-icons/chrome-logo.png" width="16" height="16" alt=""> | [Chrome Image Viewer: Simple zoom and pan](sites/any/image-zoom-pan.user.js) | [doc](sites/any/image-zoom-pan.md) | [GF](https://greasyfork.org/scripts/601159-chrome-image-viewer-simple-zoom-and-pan) | Enhance Chrome's standalone image viewer (for links to PNG, JPG, etc. files) with zoom and pan, controlled by mouse, keyboard or trackpad. |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Hide translated text](sites/example.com/hide-translations.user.js) | [doc](sites/example.com/hide-translations.md) |  | Removes the copies of the page's text in other languages, keeping only the one in your browser's language. |
| <img src="site-icons/feedly.com.png" width="16" height="16" alt=""> | [Feedly: Add Oldest/Newest buttons for single-click order toggle](sites/feedly.com/sort-filter-presets.user.js) | [doc](sites/feedly.com/sort-filter-presets.md) | [GF](https://greasyfork.org/scripts/591538-feedly-add-oldest-newest-buttons-for-single-click-order-toggle) | Adds Oldest and Newest buttons to a feed's toolbar, applying sort order and unread-only filters in one click instead of four. |
| <img src="site-icons/feedly.com.png" width="16" height="16" alt=""> | [Feedly: Scroll Index page to top](sites/feedly.com/scroll-index-to-top.user.js) | [doc](sites/feedly.com/scroll-index-to-top.md) | [GF](https://greasyfork.org/scripts/591537-feedly-scroll-index-page-to-top) | Fixes the Index page landing part-way down: navigating to it (e.g. with G-then-I) now opens scrolled to the top, as expected. |
| <img src="site-icons/github.com.png" width="16" height="16" alt=""> | [GitHub: Link to github.io pages](sites/github.com/github-pages-link.user.js) | [doc](sites/github.com/github-pages-link.md) | [GF](https://greasyfork.org/scripts/602798-github-link-to-github-io-pages) | Adds a github.io button next to Raw on file pages, opening the file on the repo's GitHub Pages site. Shown only when the site has that file. |
| <img src="site-icons/github.com.png" width="16" height="16" alt=""> | [GitHub: Show line counts for each commit](sites/github.com/commit-list-line-counts.user.js) | [doc](sites/github.com/commit-list-line-counts.md) | [GF](https://greasyfork.org/scripts/601164-github-show-line-counts-for-each-commit) | Shows lines added and removed for each commit, in commit history, pull request, and issue pages. Merge commits are grayed out. |
| <img src="site-icons/github.com.png" width="16" height="16" alt=""> | [GitHub: View HTML files inline](sites/github.com/html-file-preview.user.js) | [doc](sites/github.com/html-file-preview.md) | [GF](https://greasyfork.org/scripts/601165-github-view-html-files-inline) | Adds a Preview view to .html files, next to Code and Blame, just like Markdown files have. The HTML is sandboxed and doesn't run scripts. |
|  | [go-grip: Add path box and Up button](sites/go-grip/directory-nav.user.js) | [doc](sites/go-grip/directory-nav.md) |  | Add a bar with an editable path and an Up button to the go-grip markdown preview's pages and directory listings, and list directories before files. |
|  | [go-grip: Add toggle to pause auto-reload](sites/go-grip/auto-reload-toggle.user.js) | [doc](sites/go-grip/auto-reload-toggle.md) |  | Add a button to the go-grip markdown preview to pause auto-reload while you read, and skip reloads when this page's file didn't change. |
| <img src="site-icons/developers.google.com.png" width="16" height="16" alt=""> | [Google APIs Explorer: Save / copy / fullscreen buttons for JSON response](sites/developers.google.com/api-explorer-response-controls.user.js) | [doc](sites/developers.google.com/api-explorer-response-controls.md) | [GF](https://greasyfork.org/scripts/601163-google-apis-explorer-save-copy-fullscreen-buttons-for-json-response) | The API explorer shows a huge JSON response in a tiny box. This makes it easier to see, search or get the content. |
| <img src="site-icons/calendar.google.com.png" width="16" height="16" alt=""> | [Google Calendar: Highlight matching meeting rooms](sites/calendar.google.com/highlight-local-rooms.user.js) | [doc](sites/calendar.google.com/highlight-local-rooms.md) | [GF](https://greasyfork.org/scripts/591535-google-calendar-highlight-matching-meeting-rooms) | Highlights meeting locations matching a regex you configure, so your own building stands out in a long room list. Also formats the room list one room per line. |
| <img src="site-icons/google.com_maps.ico" width="16" height="16" alt=""> | [Google Maps: Correct names: Lake Ontario & Gulf of Mexico](sites/maps.google.com/correct-names.user.js) | [doc](sites/maps.google.com/correct-names.md) | [GF](https://greasyfork.org/scripts/594854-google-maps-correct-names-lake-ontario-gulf-of-mexico) | Google shows wrong place names for US users. Use the correct labels the rest of the world sees. |
| <img src="site-icons/instagram.com.ico" width="16" height="16" alt=""> | [Instagram: Fullscreen images and video, video seek bar, keyboard shortcuts](sites/instagram.com/fullscreen-and-keyboard.user.js) | [doc](sites/instagram.com/fullscreen-and-keyboard.md) | [GF](https://greasyfork.org/scripts/601161-instagram-fullscreen-images-and-video-video-seek-bar-keyboard-shortcuts) | View images and videos full screen, add a progress bar on videos, and add keyboard shortcuts to step through posts |
| <img src="site-icons/linkedin.com.ico" width="16" height="16" alt=""> | [LinkedIn: Block extension scanning](sites/linkedin.com/block-extension-scanning.user.js) | [doc](sites/linkedin.com/block-extension-scanning.md) | [GF](https://greasyfork.org/scripts/604327-linkedin-block-extension-scanning) | LinkedIn constantly scans your browser for installed extensions, and reports them to LinkedIn. This script blocks that. |
| <img src="site-icons/cnrfc.noaa.gov_ol.php.png" width="16" height="16" alt=""> | [NOAA CNRFC: Default precipitation map view (Bay Area, 24-hour)](sites/cnrfc.noaa.gov/precip-default-view.user.js) | [doc](sites/cnrfc.noaa.gov/precip-default-view.md) |  | Opens NOAA's map zoomed to the SF Bay Area with 24-hour precipitation selected by default (avoiding several navigation clicks to get there). |
| <img src="site-icons/nytimes.com_puzzles_spelling-bee.ico" width="16" height="16" alt=""> | [NYTimes Spelling Bee: Word definitions and other tweaks](sites/nytimes.com/spelling-bee.user.js) | [doc](sites/nytimes.com/spelling-bee.md) | [GF](https://greasyfork.org/scripts/591403-nytimes-spelling-bee-word-definitions-and-other-tweaks) | Shows definitions when you hover or click a word, adds a toolbar link to Spelling Bee Buddy, and closes the splash screens for you. |
| <img src="site-icons/members.onepeloton.com.png" width="16" height="16" alt=""> | [Peloton: Default filters on class lists](sites/members.onepeloton.com/classes-default-filters.user.js) | [doc](sites/members.onepeloton.com/classes-default-filters.md) | [GF](https://greasyfork.org/scripts/591539-peloton-default-filters-on-class-lists) | Applies your preferred filters on class lists by default, so browsing starts from a useful view. Defaults are configurable per class type from the script menu. |
| <img src="site-icons/members.onepeloton.com.png" width="16" height="16" alt=""> | [Peloton Player: Fix bad video overlay on tall screens](sites/members.onepeloton.com/fix-bad-video-overlay.user.js) | [doc](sites/members.onepeloton.com/fix-bad-video-overlay.md) | [GF](https://greasyfork.org/scripts/590890-peloton-player-fix-bad-video-overlay-on-tall-screens) | Fixes a bug in Peloton's video player where, on large monitors, a fixed-size overlay is added over the video, creating an ugly horizontal seam. |
| <img src="site-icons/members.onepeloton.com.png" width="16" height="16" alt=""> | [Peloton Player: Keep the Now-Playing song visible](sites/members.onepeloton.com/keep-now-playing.user.js) | [doc](sites/members.onepeloton.com/keep-now-playing.md) | [GF](https://greasyfork.org/scripts/590887-peloton-player-keep-the-now-playing-song-visible) | Stops the class player auto-hiding its Now-Playing widget, so the current song is always readable. |
| <img src="site-icons/open.spotify.com.png" width="16" height="16" alt="">&nbsp;<img src="site-icons/last.fm.png" width="16" height="16" alt=""> | [Spotify: Mark recently played tracks, from last.fm history](sites/open.spotify.com/mark-recently-played.user.js) | [doc](sites/open.spotify.com/mark-recently-played.md) |  | Marks tracks in playlists and albums that your last.fm history shows you played in the past week, so you can see where you left off. |
| <img src="site-icons/substack.com.ico" width="16" height="16" alt=""> | [Substack: Auto-close the subscribe, referral, and sign-in popups](sites/substack.com/close-popups.user.js) | [doc](sites/substack.com/close-popups.md) | [GF](https://greasyfork.org/scripts/594856-substack-auto-close-the-subscribe-referral-and-sign-in-popups) | Closes the "Discover more from" subscribe popup, the "shared this with you" referral popup, and the full-page welcome interstitial, and stops the browser's sign-in bubble from appearing at all. |
| <img src="site-icons/techcrunch.com.png" width="16" height="16" alt=""> | [TechCrunch: Auto-close the newsletter popup](sites/techcrunch.com/close-newsletter-popup.user.js) | [doc](sites/techcrunch.com/close-newsletter-popup.md) | [GF](https://greasyfork.org/scripts/591543-techcrunch-auto-close-the-newsletter-popup) | Closes the annoying "TechCrunch in your inbox" newsletter popup as soon as it appears. |
| <img src="site-icons/theatlantic.com_games.ico" width="16" height="16" alt=""> | [The Atlantic Games: Link to today's puzzle](sites/theatlantic.com/games-todays-puzzle-link.user.js) | [doc](sites/theatlantic.com/games-todays-puzzle-link.md) | [GF](https://greasyfork.org/scripts/591544-the-atlantic-games-link-to-today-s-puzzle) | Adds a Today's Puzzle link to the puzzle-completed screen, so you can get to the new puzzle instead of back to the previous one you solved. |
| <img src="site-icons/xfinity.com_stream.png" width="16" height="16" alt=""> | [Xfinity Stream: Allow watching on Linux](sites/xfinity.com/stream-on-linux.user.js) | [doc](sites/xfinity.com/stream-on-linux.md) | [GF](https://greasyfork.org/scripts/601166-xfinity-stream-allow-watching-on-linux) | Bypass the OS check and let Linux users in. |
| <img src="site-icons/youtube.com.png" width="16" height="16" alt=""> | [YouTube: Simple zoom and pan](sites/www.youtube.com/zoom-pan.user.js) | [doc](sites/www.youtube.com/zoom-pan.md) | [GF](https://greasyfork.org/scripts/596511-youtube-simple-zoom-and-pan) | Zoom and pan the video with the mouse, trackpad or keyboard. Drag a box and zoom to that region. Zoom Shorts to full width. |

### SourceMonkey scripts

These are some of my scripts published in the
[SourceMonkey](https://github.com/jshute96/SourceMonkey) repo.<br>
That repo also has a large collection of
[example scripts](https://github.com/jshute96/SourceMonkey/tree/main/userscripts/examples)
demonstrating userscript `GM_*` APIs.

<!-- update_readme.py manifest=https://github.com/jshute96/SourceMonkey/blob/main/userscripts/script_manifest.json category=greasyfork,debugging -->
| Site | Script | Doc | GF | Description |
| :---: | --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/jshute96/SourceMonkey/main/userscripts/site-icons/greasyfork.org_script_versions_new.png" width="16" height="16" alt=""> | [Greasy Fork: Fill post/update/import forms from URL parameters](https://github.com/jshute96/SourceMonkey/blob/main/userscripts/greasyfork/prefill-forms-from-hash.user.js) | [doc](https://github.com/jshute96/SourceMonkey/blob/main/userscripts/greasyfork/prefill-forms-from-hash.md) |  | Fills Greasy Fork's new script, new version, and import script forms from URL parameters, so they can be opened pre-filled. |
| <img src="https://raw.githubusercontent.com/jshute96/SourceMonkey/main/userscripts/site-icons/greasyfork.org.png" width="16" height="16" alt=""> | [Greasy Fork: Show SourceMonkey's userscript test results](https://github.com/jshute96/SourceMonkey/blob/main/userscripts/greasyfork/show-test-results.user.js) | [doc](https://github.com/jshute96/SourceMonkey/blob/main/userscripts/greasyfork/show-test-results.md) |  | On Greasy Fork script pages, for scripts that have been tested with SourceMonkey, show the test results |
|  | [Navigate without clicking (test helper)](https://github.com/jshute96/SourceMonkey/blob/main/userscripts/debugging/no-click-nav.user.js) | [doc](https://github.com/jshute96/SourceMonkey/blob/main/userscripts/debugging/no-click-nav.md) |  | Hovering a link 2s follows it, hovering Back goes back; Alt-C (hovered link), Alt-B (back) and Alt-L (asks for a URL) navigate after 3s |

### Bike sites

<!-- update_readme.py category=bikes -->
| &nbsp;Site&nbsp; | Script | Doc | GF | Description |
| :---: | --- | --- | --- | --- |
| <img src="site-icons/connect.garmin.com_app.ico" width="16" height="16" alt=""> | [Garmin Connect: Improve UI in MTB Dynamics jumps view](sites/connect.garmin.com/mtb-jumps-map-link.user.js) | [doc](sites/connect.garmin.com/mtb-jumps-map-link.md) | [GF](https://greasyfork.org/scripts/591536-garmin-connect-improve-ui-in-mtb-dynamics-jumps-view) | Colors jumps by size, links jumps on the map to rows in the jumps table, and adds filtering by minimum jump size. Find the large jumps easily! |
| <img src="site-icons/connect.garmin.com_app.ico" width="16" height="16" alt=""> | [Garmin Connect: One-click TCX download](sites/connect.garmin.com/activity-tcx-download.user.js) | [doc](sites/connect.garmin.com/activity-tcx-download.md) |  | Adds a Download button to the activity page toolbar that exports the activity as a TCX file in one click, instead of three clicks inside the More… menu. |
| <img src="site-icons/connect.garmin.com.ico" width="16" height="16" alt="">&nbsp;<img src="site-icons/strava.com.png" width="16" height="16" alt=""> | [Garmin Connect → Strava: Upload new activities with one click](sites/connect.garmin.com/upload-to-strava.user.js) | [doc](sites/connect.garmin.com/upload-to-strava.md) | [GF](https://greasyfork.org/scripts/594858-garmin-connect-strava-upload-new-activities-with-one-click) | Adds an Upload to Strava button to Garmin's toolbar and an Upload from Garmin item to Strava's upload menu. Either sends all new rides you haven't uploaded yet. |
| <img src="site-icons/pinkbike.com.ico" width="16" height="16" alt=""> | [Pinkbike: Auto-close the floating footer ads](sites/pinkbike.com/close-sticky-footer-ad.user.js) | [doc](sites/pinkbike.com/close-sticky-footer-ad.md) | [GF](https://greasyfork.org/scripts/591541-pinkbike-auto-close-the-floating-footer-ads) | Stops the sticky ad banners that cover article text at the bottom of the page from ever sliding in, and closes any that still appear. |
| <img src="site-icons/pinkbike.com_news.ico" width="16" height="16" alt=""> | [Pinkbike: Keyboard navigation for article photos](sites/pinkbike.com/article-image-navigation.user.js) | [doc](sites/pinkbike.com/article-image-navigation.md) | [GF](https://greasyfork.org/scripts/591540-pinkbike-keyboard-navigation-for-article-photos) | Adds i and Shift-I shortcuts that jump from photo to photo through an article, for nicer viewing in photo-heavy stories. |
| <img src="site-icons/strava.com.png" width="16" height="16" alt=""> | [Strava: Fix the broken climb filter on segment search](sites/strava.com/fix-climb-slider.user.js) | [doc](sites/strava.com/fix-climb-slider.md) | [GF](https://greasyfork.org/scripts/590960-strava-fix-the-broken-climb-filter-on-segment-search) | Bug fix for broken layout on the segment search page: Strava currently draws it vertically rather than horizontally because of missing CSS. |
| <img src="site-icons/strava.com.png" width="16" height="16" alt=""> | [Strava: Rescale segment my-efforts graph to handle outliers better](sites/strava.com/rescale-recent-efforts.user.js) | [doc](sites/strava.com/rescale-recent-efforts.md) | [GF](https://greasyfork.org/scripts/594855-strava-rescale-segment-my-efforts-graph-to-handle-outliers-better) | Strava's Recent Efforts graph scales its y-axis (time) to include your slowest ride. Rescale the graph so a few slow outliers don't flatten everything else. |
| <img src="site-icons/strava.com.png" width="16" height="16" alt=""> | [Strava: Segment search location filter and unpaged view](sites/strava.com/segment-search-location-filter.user.js) | [doc](sites/strava.com/segment-search-location-filter.md) | [GF](https://greasyfork.org/scripts/590976-strava-segment-search-location-filter-and-unpaged-view) | Adds a Location filter box in segment search, and makes search results unpaged. |
| <img src="site-icons/strava.com.png" width="16" height="16" alt=""> | [Strava: Show elevation gain *and loss* for segments and activities](sites/strava.com/show-elevation-loss.user.js) | [doc](sites/strava.com/show-elevation-loss.md) | [GF](https://greasyfork.org/scripts/590975-strava-show-elevation-gain-and-loss-for-each-segment) | Strava shows climbing but never descending. This adds Elevation Loss next to Elevation Gain on the segment and activity pages. |
| <img src="site-icons/strava.com.png" width="16" height="16" alt=""> | [Strava: Show multiple rank summaries on segment leaderboard pane](sites/strava.com/segment-leaderboard-ranks.user.js) | [doc](sites/strava.com/segment-leaderboard-ranks.md) |  | Enhances the segment leaderboard to show the ranks for multiple dimensions all at once, computes a rank for My Results, and adds month and week views. |
| <img src="site-icons/strava.com_upload.png" width="16" height="16" alt=""> | [Strava Upload: One-click defaults for my preferred commute settings](sites/strava.com/upload-commute-preset.user.js) | [doc](sites/strava.com/upload-commute-preset.md) |  | Adds a Set button beside the Commute tag on the upload page that titles the activity, tags it as a commute, sets my usual bike, and makes it private. |
| <img src="site-icons/trailforks.com.png" width="16" height="16" alt=""> | [Trailforks Map: Show star rating in trail popups](sites/www.trailforks.com/map-popup-star-rating.user.js) | [doc](sites/www.trailforks.com/map-popup-star-rating.md) | [GF](https://greasyfork.org/scripts/594857-trailforks-map-show-star-rating-in-trail-popups) | The trail summary popup on maps lists several things, but leaves out the star rating. This adds it. |
| <img src="site-icons/trailforks.com.png" width="16" height="16" alt="">&nbsp;<img src="site-icons/strava.com.png" width="16" height="16" alt=""> | [Trailforks ↔ Strava: Cross-link maps](sites/www.trailforks.com/strava-map-crosslink.user.js) | [doc](sites/www.trailforks.com/strava-map-crosslink.md) | [GF](https://greasyfork.org/scripts/596136-trailforks-strava-cross-link-maps) | Adds a button on each site's maps that opens the other site's map at the same location and zoom level. |

### Keyboard comment navigation

These scripts are all adding keyboard navigation in comments or forum pages,
using the same hotkeys.

<!-- update_readme.py category=keyboard-comments -->
| Site | Script | Doc | GF | Description |
| :---: | --- | --- | --- | --- |
| <img src="site-icons/news.ycombinator.com.svg" width="16" height="16" alt=""> | [Hacker News: Keyboard comment navigation](sites/news.ycombinator.com/keyboard-comment-navigation.user.js) | [doc](sites/news.ycombinator.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/592127-hacker-news-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the comments on a story — next and previous comment, parent, next thread, and jump to the comments section. |
| <img src="site-icons/medium.com.png" width="16" height="16" alt=""> | [Medium: Keyboard comment navigation](sites/medium.com/keyboard-comment-navigation.user.js) | [doc](sites/medium.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/595304-medium-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the responses on a story — next and previous response, parent, next thread, and open or jump to the responses drawer. |
| <img src="site-icons/nytimes.com.ico" width="16" height="16" alt=""> | [NYTimes: Keyboard comment navigation](sites/nytimes.com/keyboard-comment-navigation.user.js) | [doc](sites/nytimes.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/592199-nytimes-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the comments panel on an article — next and previous comment, parent, next thread, and open or jump to the panel. |
| <img src="site-icons/pinkbike.com_news.ico" width="16" height="16" alt=""> | [Pinkbike: Keyboard comment navigation](sites/pinkbike.com/keyboard-comment-navigation.user.js) | [doc](sites/pinkbike.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/591542-pinkbike-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the comments on an article — next and previous comment, parent, next thread, and jump to the comments section. |
| <img src="site-icons/reddit.com.png" width="16" height="16" alt=""> | [Reddit: Keyboard comment navigation](sites/reddit.com/keyboard-comment-navigation.user.js) | [doc](sites/reddit.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/592205-reddit-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the comments on a post — next and previous comment, parent, next thread — taking over reddit's own j/k. |
| <img src="site-icons/substack.com.ico" width="16" height="16" alt=""> | [Substack: Keyboard comment navigation](sites/substack.com/keyboard-comment-navigation.user.js) | [doc](sites/substack.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/594859-substack-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the comments on a post — next and previous comment, parent, next thread, and jump to the comments section. |
| <img src="site-icons/nytimes.com.ico" width="16" height="16" alt=""> | [The Athletic: Keyboard comment navigation](sites/nytimes.com/athletic-keyboard-comment-navigation.user.js) | [doc](sites/nytimes.com/athletic-keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/592206-the-athletic-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the comments on an article — next and previous comment, parent, next thread, and jump to the comments section. |
| <img src="site-icons/theatlantic.com.ico" width="16" height="16" alt=""> | [The Atlantic: Keyboard comment navigation](sites/theatlantic.com/keyboard-comment-navigation.user.js) | [doc](sites/theatlantic.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/592204-the-atlantic-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the discussion drawer on an article — next and previous comment, parent, next thread, and open or jump to the drawer. |
| <img src="site-icons/theverge.com.png" width="16" height="16" alt=""> | [The Verge: Keyboard comment navigation](sites/theverge.com/keyboard-comment-navigation.user.js) | [doc](sites/theverge.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/592203-the-verge-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through an article's comments drawer — next and previous comment, parent, next thread. Also closes the pill that obscures comments. |
| <img src="site-icons/washingtonpost.com.ico" width="16" height="16" alt=""> | [Washington Post: Keyboard comment navigation](sites/washingtonpost.com/keyboard-comment-navigation.user.js) | [doc](sites/washingtonpost.com/keyboard-comment-navigation.md) | [GF](https://greasyfork.org/scripts/592202-washington-post-keyboard-comment-navigation) | Adds keyboard shortcuts for moving through the comments drawer on an article — next and previous comment, parent, next thread, and open or jump to the drawer. |

### Testing and experimentation

These are fixtures against [example.com](https://example.com/), not scripts
anyone would install. They exercise specific userscript-manager behaviors —
storage, context menus, `@require`, error reporting, update-on-reload — so
those can be tested without depending on a real site. The directory also has
`installed-list.js`, a shared `@require` helper rather than a userscript of
its own ([doc](sites/example.com/installed-list.md)).

<!-- update_readme.py category=examples -->
| Site | Script | Doc | GF | Description |
| :---: | --- | --- | --- | --- |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Bold word on hover](sites/example.com/bold-on-hover.user.js) | [doc](sites/example.com/bold-on-hover.md) |  | Test fixture: bolds and reddens the single word under the mouse cursor while hovering over text. |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Config value with context-menu update](sites/example.com/config-value.user.js) | [doc](sites/example.com/config-value.md) |  | Test fixture: adds a "shows the stored message_value: &lt;value&gt;" bullet whose value is set via the userscript context menu and saved in GM storage. |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Error buttons](sites/example.com/error-buttons.user.js) | [doc](sites/example.com/error-buttons.md) |  | Test fixture: adds "Error" buttons that throw when clicked (one from the script body, one from @require'd code), and a "Warning" button that makes the manager log a warning. |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Error on load](sites/example.com/error-on-load.user.js) | [doc](sites/example.com/error-on-load.md) |  | Test fixture: throws an unhandled error during initial injection. |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Run from context menu](sites/example.com/run-at-context-menu.user.js) | [doc](sites/example.com/run-at-context-menu.md) |  | Test fixture: runs only when chosen from the right-click menu, and shows how many times it has run on the page. |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Show GM_info](sites/example.com/show-gm-info.user.js) | [doc](sites/example.com/show-gm-info.md) |  | Test fixture: adds a "Show GM_info" button that prints the GM_info payload under the bullet. |
| <img src="site-icons/icon-raw.githubusercontent.com_jshute96_userscripts_main_sites_example.com_example-icon.png" width="16" height="16" alt=""> | [example.com: Updated script](sites/example.com/updated-script.user.js) | [doc](sites/example.com/updated-script.md) |  | Test fixture: bullet text includes a version constant so manual edits to the source file are visible on reload. |

### Shared libraries

These are shared libraries used by some of the scripts above, loaded with
`@require`.  Scripts published on Greasy Fork can't reference libraries from
GitHub. Instead, they reference specific versions of the library files, also
published on Greasy Fork.

<!-- update_readme.py libraries -->
| Library | Doc | GF | Description |
| --- | --- | --- | --- |
| [image-zoom-pan.js](lib/image-zoom-pan.js) | [doc](lib/image-zoom-pan.md) | [GF](https://greasyfork.org/scripts/601158-image-zoom-pan) | Shared mouse-wheel, trackpad, drag, and keyboard zoom-and-pan helper for image viewers. |
| [keyboard-comment-nav.js](lib/keyboard-comment-nav.js) | [doc](lib/keyboard-comment-nav.md) | [GF](https://greasyfork.org/scripts/592124-keyboard-comment-nav) | Shared comment-thread keyboard navigation for userscripts. |
| [keyboard-shortcuts.js](lib/keyboard-shortcuts.js) | [doc](lib/keyboard-shortcuts.md) | [GF](https://greasyfork.org/scripts/592123-keyboard-shortcuts) | Shared keyboard-shortcut helper for userscripts. |

## Development setup and workflow

### Code structure

Scripts are organized by site under `sites/`:
- `sites/<site>/<name>.user.js` - the userscript
- `sites/<site>/<name>.md` - documentation describing what it does and how it works
- `sites/<site>/<name>.spec.js` - (sometimes) a test
- `sites/<site>/screenshots/` - (sometimes) before/after screenshots shown in the documentation

Screenshots are referenced in a script's docs when a picture explains the change
better than prose does.

### My typical workflow

This is what building a new userscript usually looks like.
The referenced tools are described below.

1. Open Claude Code CLI in this directory, and start `/see-what-i-see-watch` so
   Claude watches for new screenshots from the SeeWhatISee Chrome extension.
2. Open the web page I want to fix, and click the SeeWhatISee extension icon to
   take a screenshot.
3. Annotate the screenshot with the drawing tools — boxes or arrows highlighting
   the part I want to change.
4. Enable the "Save HTML" checkbox so it also saves the live page's DOM.
5. Write a prompt explaining what I want the userscript to change, and click
   Capture to send it to Claude.

Claude then does the rest on its own:

- Reads the screenshot, HTML, and prompt, and starts building a userscript,
  following the file layout, documentation, and testing patterns described in
  [CLAUDE.md](CLAUDE.md) and this repo's skills.
- Tests the userscript against the static HTML snapshot, in a real browser via
  Playwright, with SourceMonkey's own injection and `GM_*` APIs behind it — and
  optionally against the live page (which may require me to log in once in the
  Playwright browser).
- Optionally writes a test verifying the userscript against the snapshot and/or
  the live page.
- Documents the userscript: what it was trying to do, what the page looked like
  before and after, what it found in the DOM, and any interesting details of how
  it got there.  The documentation and tests make the script easily fixable later,
  if the site changes.
- Registers the userscript in SourceMonkey (or Tampermonkey) and tells me it's
  ready to try.

Then I reload the page and it picks up the new userscript.

To refine or fix anything, now or later: I send more annotated screenshots and
instructions, or just ask in Claude directly.  Claude updates the code, tests
the new behavior, and updates the documentation; I reload and try the site again.

The general workflow and tips now ship with SourceMonkey as skills (below). Eventually I'd like to extract the rest of `CLAUDE.md` and these skills into a packaged template that's easy to clone when starting a new userscript repo.

### Claude Code

I do most userscript development in Claude Code CLI, with code in GitHub.
This works quite well.

I have instructions in [CLAUDE.md](CLAUDE.md) and some skills mentioned below to drive this workflow.

Other coding agents should also work.  I have done some userscript development in [Antigravity](https://antigravity.google/) using this workflow.

### Userscript reference skills

[Wookstar plugins](https://github.com/henkisdabro/wookstar-claude-plugins) have a good skill with reference material and tips for userscript development.
The skill is called [Tampermonkey](https://github.com/henkisdabro/wookstar-claude-plugins/tree/main/plugins/tampermonkey) but it's actually about userscripts generally, and isn't specific to Tampermonkey.

Install in Claude:
```
/plugin marketplace add henkisdabro/wookstar-claude-plugins
/plugin install tampermonkey@wookstar-claude-plugins
```

### Skills for writing scripts and managing them

I have skills for the general workflow of building userscripts, for interacting with userscript managers (currently SourceMonkey or Tampermonkey), for workflows like installing or updating scripts, and for keeping a repo of scripts organized and publishing them. These live in the SourceMonkey repo, linked into this one's skills directory:

- [SourceMonkey-userscripts](https://github.com/jshute96/SourceMonkey/tree/main/skills/SourceMonkey-userscripts): the workflow for building a script, and tips for things sites do that break scripts (single-page apps, React, CSP-sandboxed pages, hashed class names, and more).
- [SourceMonkey-dev](https://github.com/jshute96/SourceMonkey/tree/main/skills/SourceMonkey-dev): running, debugging and testing a script with SourceMonkey's `sm-dev` tool and test harness (see [Test harness](#test-harness)).
- [install-in-SourceMonkey](https://github.com/jshute96/SourceMonkey/tree/main/skills/install-in-SourceMonkey): installing and refreshing scripts in SourceMonkey.
- [install-in-Tampermonkey](https://github.com/jshute96/SourceMonkey/tree/main/skills/install-in-Tampermonkey): automates the copy-paste flow, putting the script on the clipboard and opening Tampermonkey's script page ready to paste.
- [userscript-collections](https://github.com/jshute96/SourceMonkey/tree/main/skills/userscript-collections): this repo's layout, with a manifest, a doc per script, and the generated README tables and site icons.
- [publish-on-GreasyFork](https://github.com/jshute96/SourceMonkey/tree/main/skills/publish-on-GreasyFork): publishing and updating scripts on Greasy Fork, through forms prefilled by a [userscript](https://github.com/jshute96/SourceMonkey/blob/main/userscripts/greasyfork/prefill-forms-from-hash.md).

### Skills for repeated patterns

Skills can be used to automate building similar userscript features applied across multiple pages.

For example, I wrote a script to add keyboard navigation on one forum site, and then decided I wanted the same keyboard navigation on many other sites.  The [add-comment-navigation-script](.claude/skills/add-comment-navigation-script/SKILL.md) skill describes my desired keyboard actions, and some patterns I found were required for this on different sites.  Now looking at any other forum site, I can ask for a userscript to add my keyboard navigation features, and Claude can usually one-shot a working script from a one-line prompt.

Another example is the [config-settings](https://github.com/jshute96/SourceMonkey/blob/main/skills/SourceMonkey-userscripts/references/config-settings.md) reference in SourceMonkey-userscripts, which adds a user-configurable setting to an existing script, stored in the userscript manager's storage and edited from the script's context menu.

The same could apply for other common patterns: adding dark mode, clearing popups, etc.

### SeeWhatISee - Chrome extension screenshot tool

[SeeWhatISee](https://github.com/jshute96/SeeWhatISee) is a Chrome extension that can capture screenshots and HTML (live page DOM).  The bundled Claude skills can watch for new screenshots and then automatically load and process them.

I use this to capture and annotate web pages, add directions on what I want to change, and then send it to Claude, to create or update the userscript code.

Install the [extension from the Chrome web store](https://chromewebstore.google.com/detail/seewhatisee/mdfeigicgahogllcdiibkeidfllhddae).
Install the Claude skills with
```
/plugin marketplace add jshute96/SeeWhatISee-claude
/plugin install see-what-i-see@see-what-i-see-marketplace
```

### SourceMonkey - My userscript manager

I tried various other userscript managers, but didn't find one that supported this workflow with external dev tools and Claude Code as smoothly as I wanted.

So I've been experimenting with building my own, optimized for this development workflow: [SourceMonkey](https://github.com/jshute96/SourceMonkey).

In SourceMonkey, the userscript manager's job is read-only script hosting, injection into web pages,
and other script management and debugging.  The userscript manager inside Chrome *is not an editing or development environment*.
Scripts under development live on local disk, and are developed using standard coding tools.
Then SourceMonkey picks up new or updated scripts automatically.

Scripts can also be installed from standard web sources, and the exact same script content works as a local script or web-installed script.  For local development, `@require`d helper libraries can also load locally rather than from the deployed web version.

This makes it easy to work locally (in Claude Code or other dev tools), manage code in GitHub, upload and download released versions of scripts, and diff across versions.

SourceMonkey is still experimental and under development.
There's no published extension yet, so it has to be built from source.

### Tampermonkey - Alternate userscript manager

My workflow also works with Tampermonkey, with a bit more friction pasting new scripts into Tampermonkey and managing updates.

One useful shortcut during development: create a stub script whose body is just a `@require` pointing at the local file, so each run picks up the newest version without re-pasting.  My [install-in-Tampermonkey](https://github.com/jshute96/SourceMonkey/tree/main/skills/install-in-Tampermonkey) skill can do this transformation automatically.

### Test harness

Tests live next to each script (`sites/<site>/<name>.spec.js`) and
run via Playwright against a manually-launched Chromium.

The userscript manager's half of the picture comes from SourceMonkey,
installed as a dev dependency: a script is prepared with the
extension's own install pipeline and injected behind its real prelude
and `GM_*` runtime, so `@match`, `@grant`, `@require` and the `GM_*`
APIs all behave in a test as they do installed. The same package
provides `sm-dev`, a command-line loop for developing a script against
a live page without writing a spec.

Tests can run against live web pages to make sure the script still works as intended, and so fixing the script after the site changes can be automated.

Some sites require login to get to the pages where the script is active.
These can run by getting the user to log in to the site in the Chromium test browser (and the logins will persist there).

In some cases, to avoid login or other live-site issues, tests are written against static snapshots of the target page.

During development, Claude can also explore sites and test scripts interactively
using `sm-dev`, plus raw CDP (Chrome DevTools Protocol) for the few things
`sm-dev` has no command for, like resizing the window. The
[SourceMonkey-dev](https://github.com/jshute96/SourceMonkey/tree/main/skills/SourceMonkey-dev)
skill, from the SourceMonkey repo, teaches Claude how to use both, and how to
turn what it checked by hand into a spec.

One-time setup:

```
pnpm install
pnpm exec playwright install chromium

# Only for sites that need a login: the test browser (see below).
scripts/open-browser.sh &
pnpm sm-dev --existing-browser manager install   # load SourceMonkey into it, once
```

`sourcemonkey` is a dev dependency, taken from a sibling SourceMonkey
checkout while both are being developed (`package.json` names the
directory; point it at whichever checkout has the harness). Two things
about that, in `package.json` and `pnpm-workspace.yaml`:

- `dependenciesMeta.sourcemonkey.injected` copies it into this
  project's store rather than symlinking the checkout, so its
  Playwright is this project's one. Without it two copies load and
  Playwright refuses to start.
- `allowBuilds` lets it run its own build on install, which produces
  the `lib/` the harness lives in.

To run tests:

```
# Specs that need a login use the test browser, with a persistent
# session. They start it when it isn't running; log in to the sites
# they need there, once. To open it yourself:
scripts/open-browser.sh

pnpm test                                                       # all tests
pnpm exec playwright test sites/feedly.com                      # one site's tests
pnpm exec playwright test sites/feedly.com/sort-filter-presets.spec.js  # one file
pnpm exec playwright test -g "Newest preset"                    # by test name
```

To drive a script without writing a spec. `sm-dev` launches a
throwaway browser of its own, with SourceMonkey loaded;
`--existing-browser` uses the test browser instead, for a site that
needs a login:

```
pnpm sm-dev start sites/news.ycombinator.com/keyboard-comment-navigation.user.js https://news.ycombinator.com/item?id=1 --watch --detach
pnpm sm-dev probe '.comtr'             # which selectors match
pnpm sm-dev key j                      # next comment
pnpm sm-dev stop
pnpm sm-dev --existing-browser start sites/feedly.com/sort-filter-presets.user.js --watch --detach   # a site with a login
pnpm sm-dev -i start sites/news.ycombinator.com/keyboard-comment-navigation.user.js https://news.ycombinator.com/item?id=1 --watch   # or: a prompt to type commands at
pnpm sm-dev validate sites
pnpm sm-dev --help
```

A spec that needs the browser launches it if it isn't already running on CDP (Chrome DevTools Protocol) port 9233; later runs reuse it.
Specs that need no login run in a throwaway hidden browser of their own, so they don't need it. `pnpm test:temp` runs every spec that way.

See [CLAUDE.md](CLAUDE.md)'s "Testing" section for why we don't let Playwright
launch the browser itself and what a spec has to work with, and
[test/fixtures.js](test/fixtures.js) for the shared fixtures.

## License

All code in this repository is MIT licensed.  See [LICENSE](LICENSE).
