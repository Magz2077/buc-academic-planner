# BUC Academic Planner

[Open planner](https://magz2077.github.io/buc-academic-planner/web/) · [Sample plans](https://magz2077.github.io/buc-academic-planner/web/?demo=1) · [Versions](https://github.com/Magz2077/buc-academic-planner/releases)

## Advisor profiles

The guided tour opens on first use for each local profile. Use Back, Next or Skip tour. Select How to use → Start guided tour to replay it.

The full planner runs on GitHub Pages. Choose Create profile and use a unique local password of at least 12 characters. Use a trusted browser and follow university data handling rules. Student records and statement PDFs are encrypted locally with Web Crypto (PBKDF2-SHA256, 600,000 iterations, random salt and AES-GCM). Upload defaults such as advisor name and group stay in browser preferences. Use Advisor → Lock profile when finished and close any other open tabs.

Use Advisor → Download encrypted backup regularly. Restore backup opens the records and plans under an unused profile name using the original password. Keep PDFs separately. Site data removal, browser storage eviction and private browsing may erase local records. Passwords cannot be recovered. The earlier hosted app uses a separate database. Its records do not sync with this edition.

## Administrator

Open [Admin](https://magz2077.github.io/buc-academic-planner/web/?admin=1) directly. The administrator profile is tied to the numeric GitHub ID of Magz2077 and is independent of local student records. On first use, select Set up with GitHub, create the private app under Magz2077, then install it on buc-academic-planner only. GitHub requires repository Contents read and write access. Return to Admin and choose Sign in with GitHub. No advisor profile or ChatGPT login is needed.

The existing hosted worker provides the GitHub App code exchange at /publisher. It stores the app client secret server-side. The Pages app keeps the GitHub user token in memory for the current page. Refreshing requires another GitHub sign-in. Use a trusted browser and restrict access to this Pages origin. Never commit credentials or personal data.

Manage schedules accepts schedule JSON or PDF imports. Saving publishes an inactive copy to web/shared.json on main. Select Make active to switch the semester for everyone. Reload advisor profiles once Pages has finished deploying. The admin interface does not upload student records. Shared schedules and their names are public. If a save detects another revision, reload and review before retrying.

## Advisor dashboard

Choose Dashboard to filter students by warnings, incomplete plans or group conflicts. Choose Compare to review up to four alternatives. The search keeps courses and manual group choices fixed and may skip some combinations. Apply an option to use it on the weekly timetable and advising form.

## Development

Serve the repository root on localhost with python -m http.server 8000. Use Node 24 to run node build.mjs and node test.mjs for the legacy worker and planner regression tests. GitHub Pages serves the static files directly. The legacy worker is separate from the GitHub deployment. Update web/version.json and index.html before tagging a release.
