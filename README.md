# Class Reunion Planner Template

A self-contained, print-friendly HTML/CSS planning page for volunteer class-reunion committees. It puts the schedule, RSVP roster, lodging block, memory board, budget, and committee contacts on one page that works from a shared drive, a USB stick, or a plain local web server. No accounts, build step, CDN, or internet connection required.

The template ships with a complete fictional sample: Cedar Grove High School Class of 2007, 20-year reunion, September 24–26, 2027. Replace the sample details with your own class information.

Built and maintained by **Asdale Dynamics, LLC**.

## Why this template exists

Reunion committees usually run on a group chat, a pinned message, three spreadsheet versions, and the chair's paper binder. The facts drift apart. The caterer gets one head count, the treasurer uses another, and a classmate's access request disappears in a scroll of messages.

This template gives the committee one editable briefing page:

- Every section lives on a single page, so there is one place to check before a meeting.
- The file is plain HTML and CSS, so anyone with a text editor can update it.
- The page prints cleanly for volunteers who prefer paper.
- The structure is accessible: semantic headings, table captions, visible focus styles, and sufficient color contrast.
- There are no accounts, tracking scripts, third-party requests, or hidden data collection.
- Tests run offline and check page structure, internal links, print styles, and project documentation.

## What is included

| File | Purpose |
| --- | --- |
| `index.html` | The sample reunion page with six editable planning sections |
| `css/styles.css` | Screen layout, typography, responsive behavior, and accessibility styles |
| `css/print.css` | Dedicated print stylesheet with page margins and break rules |
| `tests/site.test.js` | Offline Node test suite for structure, links, print CSS, and docs |
| `package.json` | Test command, with no runtime dependencies |
| `LICENSE` | MIT license |
| `STATUS.md` | Build notes, verification results, and known gaps |
| `idea.md` | The product rationale and build decision |

## Requirements

- Any current browser for viewing and printing.
- A plain text editor for edits.
- Python 3 is optional; it only provides the local preview server.
- Node.js 20 or newer is optional; it only runs the offline test suite.

There is no package install step, and the page itself has no dependencies.

## Usage

### Preview locally

No install or build step is needed. From this folder, start a local server:

```bash
cd class-reunion-planner-template
python3 -m http.server 8000
```

Open <http://localhost:8000/> in your browser. Stop the server with `Ctrl+C`.

You can also open the page directly without a server:

```bash
# macOS
open index.html

# Linux
xdg-open index.html

# Windows (PowerShell)
start index.html
```

### Edit the sample reunion

1. Open `index.html` in any text editor.
2. Replace the school name, class year, dates, venue, budget amounts, names, and contact details.
3. Keep the section IDs (`overview`, `schedule`, `rsvp`, `lodging`, `memories`, `budget`, `contacts`) unless you also update the navigation links and `aria-labelledby` values.
4. Update the "Last updated" line in the footer.
5. Remove the sample-data notes once your real details are in place.
6. Run the tests before sharing the page.

Use shared role inboxes such as `chair@example.com` while planning, then replace them with the committee's real shared addresses. Never put home addresses, personal mobile numbers, medical details, or payment account numbers on a public page. Keep the private roster in a restricted shared drive.

### Editing map

| What to change | Where to look in `index.html` |
| --- | --- |
| Dates, venue, RSVP deadline, at-a-glance facts | `id="overview"` |
| Weekend timeline and access notes | `id="schedule"` |
| Reply counts, roster rows, meal notes | `id="rsvp"` |
| Hotel blocks, rates, booking codes | `id="lodging"` |
| Memory-board quotes and submission callout | `id="memories"` |
| Expense rows, income rows, budget totals | `id="budget"` |
| Committee roles, venue contact, privacy note | `id="contacts"` |
| Credit and last-updated date | `<footer class="site-footer">` |

### Keep the budget consistent

When changing budget amounts:

1. Edit the four numeric cells in the matching expense row.
2. Recalculate the four total cells in the expense footer.
3. Update the income rows and the three summary rows.
4. Run `npm test`. The budget test recalculates every column from the table and reports any mismatch.

The sample claims 178 seats and projects ticket income at a conservative $60 average per seat. The payment note explains the $75 adult and $35 child ticket prices.

### Run the tests

The test suite uses only the Node.js standard library and works offline. Node 20 or newer is recommended.

```bash
cd class-reunion-planner-template
npm test
```

You can also call the test runner directly:

```bash
node --test
```

The suite checks:

- document structure, required sections, headings, tables, and navigation;
- every internal link, anchor, stylesheet, and local file reference;
- the presence and content of the print stylesheet;
- expense and income arithmetic, including the shipped totals;
- that sample emails use `example.com` and sample phones use the 555-01xx range;
- the README, license text, test command, STATUS headings, and credit;
- that no external CDN, script, or network resource is referenced;
- that no common secret patterns appear in the project files.

### Print the page

Open the page in a browser and use the browser's Print command (`Ctrl+P` or `Cmd+P`). The print stylesheet:

- switches to a white background and black text;
- hides navigation, buttons, and editing instructions;
- keeps table headers on each printed page;
- avoids breaking cards, quotes, and table rows across pages;
- adds a short print-only reminder to confirm time-sensitive details.

### Troubleshooting

- **The page has no styling.** Confirm that `css/styles.css` and `css/print.css` are still inside the `css/` folder beside `index.html`.
- **Print preview shows the navigation.** Use the browser's Print command rather than saving the screen view. The print stylesheet is linked with `media="print"` and hides navigation automatically.
- **Port 8000 is already in use.** Start the preview on another port, then open the matching address:

  ```bash
  python3 -m http.server 8080
  ```

  Open <http://localhost:8080/>.
- **A test fails after an edit.** The budget test names the column that no longer adds up, and the link test names the missing file or anchor. Fix the source and rerun `npm test`.

## Page sections

### Overview

The hero area states the date, venue, RSVP deadline, committee size, budget status, and the two most useful actions. It doubles as the committee's one-paragraph briefing for new volunteers.

### Schedule

A Friday-to-Sunday timeline covers the informal meetup, check-in, campus tour, family picnic, quiet room, dinner, program, music, and farewell brunch. Each item includes enough detail for a volunteer to answer questions without opening another document.

### RSVP tracking

Summary counts sit above a roster excerpt. Reply counts are invitation responses, while seats claimed include named guests. The table records party size, reply status, meal or access notes, payment status, and the next follow-up step. The page explains how to add a row without publishing private information.

### Lodging

Three options cover different budgets and needs: a host hotel with an accessible shuttle, a lower-cost inn, and a campground with an accessible cabin and shower house. Each entry includes a booking code, rate, deadline, and phone number.

### Memory board

Six short memories show the tone the committee is collecting. A callout invites classmates to submit a memory by email and confirms that the committee checks permission before publishing.

### Budget

An expense table tracks planned, committed, paid, and still-due amounts. A second table projects income from 178 seats at a conservative $60 average, sponsorship, and a grant, then shows the expected surplus. The totals are internally consistent and easy to update by hand.

### Contacts

Six committee roles use shared inboxes, followed by venue details, emergency guidance, and a privacy reminder. The section deliberately avoids personal addresses and mobile numbers.

## Accessibility notes

- The page uses a skip link, landmarks, one `h1`, and ordered heading levels.
- Navigation has an accessible name, and each section is labelled by its heading.
- Tables include captions, column headers, row headers, and scrollable regions with keyboard focus.
- Status is written in text, not conveyed by color alone.
- Focus outlines are visible, and the layout respects reduced-motion preferences.
- Text and background colors meet WCAG AA contrast targets for normal text.
- The print stylesheet increases clarity and removes nonessential controls.

## Customization checklist

- [ ] Replace the school, class year, and reunion dates.
- [ ] Update the overview and all six planning section headings and body copy.
- [ ] Edit or remove the RSVP sample rows.
- [ ] Confirm room-block rates, codes, deadlines, and access features.
- [ ] Replace memory-board quotes and obtain permission for each one.
- [ ] Recalculate budget totals after changing any amount.
- [ ] Update committee roles, shared inboxes, and venue details.
- [ ] Remove the fictional sample notice from the fact card and footer.
- [ ] Print a draft and check page breaks.
- [ ] Run `npm test`.

## Project structure

```text
class-reunion-planner-template/
├── css/
│   ├── print.css
│   └── styles.css
├── tests/
│   └── site.test.js
├── idea.md
├── index.html
├── LICENSE
├── package.json
├── README.md
└── STATUS.md
```

## Browser support

The page uses modern CSS features such as custom properties, grid, and `clamp()`. Current versions of Chrome, Edge, Firefox, and Safari support them. The HTML remains readable in older browsers, and the print stylesheet uses conservative rules.

## Privacy and safety

The sample content is fictional. Names, email addresses, phone numbers, and rates are included only to demonstrate the layout. Email addresses use the reserved `example.com` domain, and phone numbers use the fictional 555-01xx range.

Before publishing a real reunion page:

1. Remove private contact details and medical information.
2. Use role-based shared inboxes.
3. Keep the private roster and payment records in a restricted drive.
4. Confirm permission before publishing memories or photos.
5. Check that the venue's accessibility claims are accurate.

## Project status

See `STATUS.md` for the latest verification results, run commands, and known gaps.

## License

MIT License. See `LICENSE`.

Copyright (c) 2026 Asdale Dynamics, LLC.

Template credit: **Asdale Dynamics, LLC**.
