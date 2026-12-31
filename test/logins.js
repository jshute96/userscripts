// The sites whose specs need a login in the test browser. Used by
// `failIfLoggedOut` (fixtures.js) and scripts/check-logins.js.
//
// - `site`: the site's name, for messages.
// - `url`: a page that shows whether the browser is logged in. Logged
//   out, most sites send it to their sign-in page.
// - `loginUrl`: matches the site's sign-in page, or wherever it sends a
//   logged-out visitor.
// - `loggedIn`: a selector for something on `url` that only shows when
//   logged in. The site's specs look for the same thing.
// - `loggedOut`: for a site that doesn't send `url` to a sign-in page, a
//   selector for something there that only shows when logged out.
// - `loginPage`: with `loggedOut`, the sign-in page's address.
// - `optIn`: for a site whose specs are skipped by default, the
//   environment variable that turns them on when it's 1. The site's
//   login is only checked then.
export const LOGINS = {
  feedly: {
    site: 'Feedly',
    url: 'https://feedly.com/i/feedIndex',
    loginUrl: /^https:\/\/feedly\.com\/homepage/,
    loggedIn: 'a[href*="/i/subscription/content/feed"]',
    optIn: 'FEEDLY_TESTS',
  },
  garmin: {
    site: 'Garmin Connect',
    url: 'https://connect.garmin.com/app/home',
    loginUrl: /^https:\/\/sso\.garmin\.com\//,
    loggedIn: 'button[class*="TopHeaderBarView_navToggle"]',
  },
  peloton: {
    site: 'Peloton',
    url: 'https://members.onepeloton.com/classes/strength',
    loginUrl: /^https:\/\/auth\.onepeloton\.com\//,
    loggedIn: 'a[href^="/classes/yoga"]:not([href*="classId="])',
  },
  strava: {
    site: 'Strava',
    url: 'https://www.strava.com/dashboard',
    loginUrl: /^https:\/\/www\.strava\.com\/login/,
    // The + button on the dashboard. (Some other pages have an older
    // header without it.)
    loggedIn: '#create-menu',
  },
  // Its maps are public, but a logged-out visitor can only open a few.
  trailforks: {
    site: 'Trailforks',
    url: 'https://www.trailforks.com/',
    loginUrl: /^https:\/\/www\.trailforks\.com\/login\//,
    loggedIn: '.tfnh-account .tfnh-avatar',
    loggedOut: 'a.tfnh-login',
    loginPage: 'https://www.trailforks.com/login/',
  },
};

// How long a page has to stay on a sign-in page to count as logged out.
// A site can bounce a logged-in page through its sign-in page briefly.
export const LOGIN_PAGE_GRACE_MS = 2000;
