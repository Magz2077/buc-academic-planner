# BUC Academic Planner

[Open planner](https://magz2077.github.io/buc-academic-planner/web/) · [Sample plans](https://magz2077.github.io/buc-academic-planner/web/?demo=1) · [Versions](https://github.com/Magz2077/buc-academic-planner/releases)

## Advisor profiles

The guided tour opens on first use for each local profile. Use Back, Next or Skip tour. Select How to use → Start guided tour to replay it.

The full planner runs on GitHub Pages. Choose Create profile and use a unique local password of at least 12 characters. Use a trusted browser and follow university data handling rules. Student records and statement PDFs are encrypted locally with Web Crypto (PBKDF2-SHA256, 600,000 iterations, random salt and AES-GCM). Upload defaults such as advisor name and group stay in browser preferences. Use Advisor → Lock profile when finished and close any other open tabs.

Use Advisor → Download encrypted backup regularly. Restore backup opens the records and plans under an unused profile name using the original password. Keep PDFs separately. Site data removal, browser storage eviction and private browsing may erase local records. Passwords cannot be recovered. The earlier hosted app uses a separate database. Its records do not sync with this edition.

## Shared schedule

Open Schedules → Prepare schedule for GitHub. Import or edit a timetable, save the draft, then select Download to publish for the intended active schedule. A maintainer must replace web/shared.json on main and allow the Pages deployment to finish. Refresh the planner to use the new timetable. Only upload public schedule data. Never commit student records, transcripts, passwords or backups.

## Advisor dashboard

Choose Dashboard to filter students by warnings, incomplete plans or group conflicts. Choose Compare to review up to four alternatives. The search keeps courses and manual group choices fixed and may skip some combinations. Apply an option to use it on the weekly timetable and advising form.

## Development

Serve the repository root on localhost with python -m http.server 8000. Use Node 24 to run node build.mjs and node test.mjs for the legacy worker and planner regression tests. GitHub Pages serves the static files directly. The legacy worker is separate from the GitHub deployment. Update web/version.json and index.html before tagging a release.
