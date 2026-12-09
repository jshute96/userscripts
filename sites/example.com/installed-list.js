// installed-list.js — shared via @require for example.com userscripts.
//
// Each script that @require's this calls
// jshuteAddInstalledScript(filename, ...descriptionParts) to advertise
// itself in a single "Installed userscripts" section appended to
// <body>. The first script to call it creates the heading + list;
// later scripts find them by ID and add bullets, sorted by filename.
//
// `filename` is the full userscript basename (e.g.
// 'bold-on-hover.user.js') and is rendered as inline <code>.
// `descriptionParts` are appended after `: `; each part may be a
// string (text node) or a DOM Node (e.g. a <code> built by
// jshuteCode). Use jshuteCode(text) to get a styled inline filename
// or keyword.
//
// Use jshuteAppendAboveInstalledList(node) to insert other UI elements
// (e.g. a button) above the installed-list section, so the bullet list
// stays the visual bottom of the page.

/* exported jshuteAddInstalledScript, jshuteAppendAboveInstalledList, jshuteCode */

const JSHUTE_INSTALLED_HEADING_ID = 'jshute-installed-userscripts-heading';
const JSHUTE_INSTALLED_LIST_ID = 'jshute-installed-userscripts-list';

function jshuteCode(text) {
  const el = document.createElement('code');
  el.textContent = text;
  return el;
}

function jshuteAddInstalledScript(filename, ...descriptionParts) {
  let list = document.getElementById(JSHUTE_INSTALLED_LIST_ID);
  if (!list) {
    // example.com caps <body> at 26em, which wraps most bullets. Let
    // the heading and list run wider than <body>, centered on it. The
    // page centers all text, so set theirs back to left-aligned.
    const sectionStyle = {
      textAlign: 'left',
      width: 'min(44rem, calc(100vw - 4rem))',
      boxSizing: 'border-box',
      position: 'relative',
      left: '50%',
      transform: 'translateX(-50%)',
    };

    const heading = document.createElement('h2');
    heading.id = JSHUTE_INSTALLED_HEADING_ID;
    heading.textContent = 'Installed userscripts';
    // A rule along the heading's top edge separates the section from
    // the page, at the section's width.
    Object.assign(heading.style, sectionStyle, {
      borderTop: '1px solid color-mix(in srgb, currentColor 35%, transparent)',
      paddingTop: '0.75em',
    });
    document.body.appendChild(heading);

    list = document.createElement('ul');
    list.id = JSHUTE_INSTALLED_LIST_ID;
    Object.assign(list.style, sectionStyle);
    document.body.appendChild(list);
  }

  const item = document.createElement('li');
  item.dataset.filename = filename;
  item.appendChild(jshuteCode(filename));
  item.appendChild(document.createTextNode(': '));
  for (const part of descriptionParts) {
    item.appendChild(part instanceof Node ? part : document.createTextNode(String(part)));
  }
  // Scripts register in whatever order the manager runs them, so
  // insert each bullet in filename order.
  const next = [...list.children].find((li) => li.dataset.filename > filename);
  list.insertBefore(item, next || null);
}

function jshuteAppendAboveInstalledList(node) {
  const heading = document.getElementById(JSHUTE_INSTALLED_HEADING_ID);
  if (heading) {
    document.body.insertBefore(node, heading);
  } else {
    document.body.appendChild(node);
  }
}
