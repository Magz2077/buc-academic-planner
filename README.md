# BUC Academic Planner

[Advisor sign-in](https://buc-advising-ma26.mahmoud-adel-1748.chatgpt.site/) · [Pages and sample plans](https://magz2077.github.io/buc-academic-planner/) · [Versions](https://github.com/Magz2077/buc-academic-planner/releases)

GitHub Pages serves the public entry page and a session-only demo. Sign-in opens the authenticated application on the hosted site. A static copy cannot enforce access to real student records.

The hosted Worker uses platform-provided authenticated identity, a private owner email setting and a D1 database. The first matching verified owner is bound to the site ID. Other advisors can register without approval. The server scopes records to each account and restricts timetable writes to the administrator. Never deploy the Worker where client-supplied identity headers would be trusted. PDFs remain in the browser profile where they were uploaded. Use a private browser profile and follow university data handling rules.

## Advisor dashboard

Sign in with ChatGPT on the hosted site. The owner uses the same profile setup and sees Admin. Open Dashboard to filter your students by warnings, incomplete plans or group conflicts. Choose Compare to review up to four alternatives. The search keeps courses and manual group choices fixed and may skip some combinations. Apply an option to use it on the weekly timetable and advising form.

## Releases

Use Node 24. Run `node build.mjs && node test.mjs` to validate the Worker and access checks locally. Preview the public site with `python -m http.server 8000` and open localhost port 8000. This needs no live credentials.

For each release, update web/version.json and test both interfaces. Deploy the authenticated version through the hosting project with its server bindings and migrations. Push the matching public version to main, then create a matching vMAJOR.MINOR.PATCH tag and GitHub release. Pages publishes from the main branch root. Publishing the static site alone does not update the backend. Keep private settings, student records, transcripts and database backups out of Git.
