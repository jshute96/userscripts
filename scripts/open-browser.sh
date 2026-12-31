#!/usr/bin/env bash
#
# Opens the test browser: Playwright's bundled Chromium, with a
# remote-debugging port, the project-local profile dir, and
# SourceMonkey installed. Tests then attach via chromium.connectOverCDP.
# test/fixtures.js runs this script when no browser is up, rather than
# launching through Playwright.
#
# - The browser runs in the background, and stays open after this
#   script ends. If it's already running, this uses it.
# - SourceMonkey is installed only if it's missing. The profile keeps it
#   after that, so usually only a new profile needs an install.
# - Exits with an error if the browser or SourceMonkey isn't usable.
#
# Why: when Playwright launches Chromium itself (launchPersistentContext,
# storageState load, etc.) Google detects the automation flags and
# blocks sign-in. Manual launch + CDP-attach gets around that — the
# browser looks "real" to Google, and tests connect to an already
# authenticated session.
#
# Usage:
#   scripts/open-browser.sh                 # opens about:blank
#   scripts/open-browser.sh https://feedly.com
#
# First-time setup:
#   pnpm install
#   pnpm exec playwright install chromium
# Then run this script, log in to whatever sites you'll test, and
# leave the browser running for `pnpm test`, which also starts it if
# it isn't running.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
PROFILE_DIR="$PROJECT_DIR/.playwright-profile"
# This repo's own port, so test runs don't hit the wrong browser. Not
# 9222 (the usual CDP port, which many tools use) or 9233 (sm-dev's
# default). Keep it in sync with CDP_ENDPOINT in test/fixtures.js.
DEBUG_PORT=9255
CDP="http://127.0.0.1:$DEBUG_PORT"
LOG="${TMPDIR:-/tmp}/userscripts-test-browser-$(id -u).log"
URL="${1:-}"

cdp_up() { curl -sf -m 2 -o /dev/null "$CDP/json/version"; }
# Whether a browser is running with our profile, on any port.
profile_in_use() { pgrep -f -- "--user-data-dir=$PROFILE_DIR( |\$)" >/dev/null; }

if cdp_up; then
  if ! profile_in_use; then
    echo "Another program's browser is using port $DEBUG_PORT, without this repo's profile." >&2
    echo "Close it and run this again." >&2
    exit 1
  fi
  echo "Found the test browser already running on port $DEBUG_PORT."
  if [[ -n "$URL" ]]; then
    # Encoded, or Chrome cuts it off at the first `&`.
    ENCODED=$(node -p 'encodeURIComponent(process.argv[1])' "$URL")
    curl -sf -m 10 -o /dev/null -X PUT "$CDP/json/new?$ENCODED"
    echo "Opened $URL in a new tab."
  fi
elif profile_in_use; then
  echo "A browser is already using the test profile, but not on port $DEBUG_PORT." >&2
  echo "Close it and run this again. Profile: $PROFILE_DIR" >&2
  exit 1
else
  # Use Playwright's bundled Chromium — same binary the test runner
  # would have launched, but started here without automation flags so
  # Google won't refuse logins.
  CHROME=$(find "$HOME/.cache/ms-playwright/chromium-"*/chrome-linux64/chrome 2>/dev/null | sort -V | tail -1)
  if [[ -z "$CHROME" ]]; then
    echo "Playwright's bundled Chromium not found." >&2
    echo "Install it with: pnpm exec playwright install chromium" >&2
    exit 1
  fi
  mkdir -p "$PROFILE_DIR"

  # --disable-features=IsolateOrigins,site-per-process puts cross-origin
  # iframes in the parent's renderer process instead of running them as
  # out-of-process iframes (OOPIFs). With OOPIFs, Playwright's
  # connectOverCDP issues Page.createIsolatedWorld for each iframe during
  # initial attach, and Chrome 147 silently never responds for some
  # embeds (Feedly's Twitter widget, Google's New Tab Page widgets) —
  # the whole connect hangs until timeout. Same-process iframes
  # respond to createIsolatedWorld synchronously, so the hang
  # disappears. Acceptable for a test browser we control; we wouldn't
  # want this in a regular browsing profile.
  #
  # --mute-audio: tests play videos (YouTube), and nobody needs to hear
  # them.
  #
  # setsid and the log file detach it from this terminal, or from the
  # test run that started it.
  setsid "$CHROME" \
    --user-data-dir="$PROFILE_DIR" \
    --no-first-run \
    --no-default-browser-check \
    --mute-audio \
    --disable-features=IsolateOrigins,site-per-process \
    --remote-debugging-port="$DEBUG_PORT" \
    "${URL:-about:blank}" </dev/null >"$LOG" 2>&1 &

  for ((i = 0; i < 60; i++)); do
    cdp_up && break
    sleep 0.25
  done
  if ! cdp_up; then
    echo "The test browser didn't start on port $DEBUG_PORT. Its output ($LOG):" >&2
    tail -10 "$LOG" >&2
    exit 1
  fi
  echo "Started the test browser on port $DEBUG_PORT."
  echo "Binary:   $CHROME"
  echo "Profile:  $PROFILE_DIR"
fi

# Reports whether SourceMonkey was already installed. If it was, the
# only thing this changes is turning on "Allow User Scripts" if it's off.
if ! (cd "$PROJECT_DIR" && node_modules/.bin/sm-dev --existing-browser --browser "$DEBUG_PORT" manager install 2>&1); then
  echo "The browser is running, but SourceMonkey could not be installed in it." >&2
  exit 1
fi
