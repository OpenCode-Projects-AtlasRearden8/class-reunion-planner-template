# Status

## What was built

A complete static HTML/CSS class-reunion planning template for volunteer committees. The page includes:

- an overview with event facts and RSVP deadline;
- a Friday-to-Sunday schedule;
- RSVP summary counts and a labelled roster table;
- three lodging options with rates, booking codes, and access notes;
- a memory board with six sample stories;
- expense and income budget tables with reconciled totals;
- committee roles, venue details, emergency guidance, and a privacy note;
- a dedicated print stylesheet and responsive screen layout;
- a fictional sample reunion for Cedar Grove High School Class of 2007.

The project also includes an offline Node test suite, an MIT license with the required Asdale Dynamics, LLC copyright line, a README with copy-paste usage commands, and this status file.

## How to run

No install or build step is required.

```bash
cd class-reunion-planner-template
python3 -m http.server 8000
```

Open <http://localhost:8000/>. You can also open `index.html` directly in a browser.

Run the offline tests:

```bash
cd class-reunion-planner-template
npm test
```

Or call the test runner directly:

```bash
node --test
```

## Verification results

- `npm test`: passes all 12 tests with Node 20.19.2.
- Tests cover required files, document structure, section labels and navigation, table captions and headers, budget arithmetic, internal links and anchors, self-contained assets, print stylesheet presence and rules, README usage commands, license text, package metadata, and secret/unfinished-content scans.
- The page has no scripts, CDN references, remote fonts, or network requests.
- The page was checked for one `h1`, a skip link, labelled landmarks, table captions, header scopes, and visible focus styles.
- A Python `html.parser` pass found no mismatched or unclosed tags and confirmed 15 unique IDs.
- Both stylesheets and the page were served over `python3 -m http.server` and returned HTTP 200 with the expected byte sizes.
- Key foreground/background color pairs were measured between 5.48:1 and 14.75:1, meeting WCAG AA for normal text.
- The sample data is fictional. Emails use `example.com` and phone numbers use the 555-01xx range.

## Known gaps

- RSVP updates are manual edits to `index.html`; there is no form, database, or login system. This is intentional for a local-first, no-build template.
- Large rosters need more table rows added by hand; there is no CSV import or bulk editor.
- The budget tables use static numbers, so the committee must recalculate totals after changing amounts. The test suite checks that the shipped sample totals are consistent.
- Automated accessibility checks are limited to structural tests. A manual screen-reader and keyboard pass is still recommended before publishing a real reunion page.
- There is no automated visual-regression or cross-browser screenshot test; CSS is checked structurally and by source review.
- The template uses a fictional sample school, venue, committee, and roster. All details must be replaced and fact-checked before use.
- No hosted deployment, remote repository, or publishing step is included.
