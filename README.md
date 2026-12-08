# HEAT Cybersecurity Bootcamp at CSE, BUET

![Students, teachers and organizers of the bootcamp at BUET, 7 December 2026](docs/bootcamp-group-photo.jpg)

*Students, their teachers and the organizers on the last afternoon of the bootcamp, 7 December 2026.*

A one-day, hands-on cybersecurity bootcamp for underprivileged Class 9–10 students from local schools, organized by the Department of Computer Science and Engineering (CSE), Bangladesh University of Engineering and Technology (BUET). The students worked in teams, 50% of them were girls, and their schoolteachers took part with them.

The bootcamp was part of CSE, BUET's sub-project *Transforming Campus Infrastructure for Future-Ready Teaching and Research in Computer Science*, which the department won under the HEAT (Higher Education Acceleration and Transformation) project of the University Grants Commission (UGC) of Bangladesh, funded by the Government of Bangladesh and the World Bank. The sub-project is led by Prof. Dr. Tanzima Hashem, Head of the Department of CSE, and training for local schools, with a focus on girls and underrepresented groups, is one of its aims.

Everything was taught in Bangla, through activities rather than lectures, and the day ended with a team Capture the Flag (CTF) contest. This repository holds what ran the day: the bilingual (বাংলা / English) web platform for the activities and the contest, the challenges with their solutions, and the slides and handouts.

## Planned and conducted by

**Kowshic Roy**, Department of CSE, BUET, planned and ran the bootcamp single-handedly:

- planned all the sessions and the day's schedule;
- prepared the session materials: the Bangla slides, handouts and facilitator kits;
- created the CTF problems and the group challenges;
- built this CTF website;
- was the resource person and conducted every session, from morning to afternoon.

Helping hands on the day, all from the Department of CSE, BUET, assisted with the arrangements (the sessions were conducted by Kowshic Roy):

- Shattik Islam Rhythm, Lecturer
- Nafis Tahmid, Lecturer
- Swastika Pandit, Lecturer
- Anup Halder Joy, Lecturer
- Mohammad Sadat Hossain, Lecturer
- Md. Nurul Muttakin, Assistant Professor

## At a glance

| | |
| --- | --- |
| **When** | 7 December 2026, 9:00 AM to 5:00 PM |
| **Where** | Department of CSE, BUET, Dhaka |
| **Organized by** | Department of CSE, BUET, under the UGC's HEAT project |
| **Resource person** | Kowshic Roy, Department of CSE, BUET |
| **Who** | About 30 underprivileged Class 9–10 students from local schools (50% girls) in teams, with their teachers |
| **Language** | Bangla, with every screen in the platform also in English |
| **Format** | 5 hands-on sessions, then a team CTF contest, results and certificates |
| **Learning gain** | The same short quiz and confidence questions at the start and at the end of the day |

## The day

| Time | Session | What the students did |
| --- | --- | --- |
| 9:00 | Registration | Start-of-day quiz |
| 9:30 | Welcome | Ethics pledge: use these skills only to protect |
| 9:45 | **1. The secret journey of a web page** | Role-played a page request through the internet; looked up real websites' IP addresses in the DNS Phonebook |
| 10:45 | **2. Crack the code!** | Strong passwords and passphrases, counting how many PINs a thief must try, Caesar cipher with a paper cipher wheel |
| 11:45 | **3. Spot the scam** | Decided, in teams, which SMS messages and web links were real and which were scams |
| 2:00 | **4. What is a CTF?** | How a Capture the Flag contest works and how to find and submit a flag |
| 2:30 | **5. Team CTF contest** | 10 challenges on the platform with a live scoreboard, plus 3 harder bonus challenges just for fun |
| 4:30 | Results, careers, closing | Winners, careers in computing and cybersecurity, end-of-day quiz, certificates |

## Photos from the day

| ![Kowshic Roy conducting a session in the computer lab](docs/teaching-a-session.jpg) | ![Students in the lab with the platform open on their screens](docs/students-on-the-platform.jpg) |
| --- | --- |
| *Kowshic Roy conducting a session in the lab* | *Students in the lab with the platform open on their screens* |

<p align="center"><img src="docs/certificate-from-the-head-of-cse.jpg" alt="Prof. Dr. Tanzima Hashem, Head of the Department of CSE, presenting a certificate to a student" width="75%"></p>
<p align="center"><em>Prof. Dr. Tanzima Hashem, Head of the Department of CSE, presenting certificates and prizes at the closing</em></p>

## The CTF challenges

All challenges are in [`data/challenges.json`](data/challenges.json), in Bangla and English, each with a worked solution that the organizers reveal after the contest.

| # | Challenge | Skill |
| --- | --- | --- |
| 1 | Warm Up | Writing a flag |
| 2 | Free Flag | Copying a flag exactly |
| 3 | DNS Phonebook | Finding a website's IP address (live DNS lookup) |
| 4 | Shift 3 | Decoding a Caesar cipher with a known shift |
| 5 | Count the Lock | Counting all possible PIN codes |
| 6 | Strongest Password | Choosing the hardest password to guess (one try only) |
| 7 | Guess Rahim's Password | Why passwords from public profile facts are weak |
| 8 | Check Before You Click | Checking the address bar on a fake prize page |
| 9 | Secret Shift | Caesar cipher with a given shift |
| 10 | Totally Secret Shift | Breaking a Caesar cipher with no key (frequency guess or brute force) |
| 11 | Year Key *(bonus)* | Vigenère cipher with the key 2026 |
| 12 | Secret Website *(bonus)* | Decoding a website name, then looking up its IP address |
| 13 | Guess Nusrat's Password *(bonus)* | Piecing a password together from several posts |

## The platform

One server on the lab network; students open it in a browser on the lab PCs, with no installation and no internet needed.

- **Home page** with one card per activity, and a **Materials** page with the day's slides and handouts.
- **CTF:** group logins (printable login cards), team member names, attempt limits where needed, a live scoreboard, a separate bonus scorecard, and an admin switch that opens every solution after the contest.
- **DNS Phonebook:** a real DNS lookup shown like `nslookup` output, with a built-in backup list for a lab without internet.
- **Spot the Scam:** rounds of real and fake SMS messages and links, with the reason shown after each answer.
- **TakaPay fake prize page:** a safe imitation of a scam page (with a made-up brand) that teaches students to check the address bar. Nothing typed into it is sent or saved.
- **Built with** React and Material UI (with a bundled Bangla font), Node.js and Express, PostgreSQL, and Docker Compose.

## What is where

| Folder | What it holds |
| --- | --- |
| [`client/`](client) | The website (React + MUI) |
| [`server/`](server) | The API, DNS lookup and database setup (Node.js + Express) |
| [`data/`](data) | The challenges, Spot the Scam rounds and DNS backup list |
| [`materials/`](materials) | Session slides, handouts and facilitator kits (PDF, in Bangla) |
| [`docs/`](docs) | Photos from the day |

# Run it yourself

## Quick start

```bash
cp .env.example .env            # then change every password in .env
docker compose up -d --build
```

The real challenges (`data/challenges.json`) and the slides (`materials/`) are in the repo, so a fresh clone is ready to run. To update a running server later: `git pull`, then `docker compose up -d --build`.

Set `PUBLIC_URL` in `.env` to the server's address on the lab network, e.g. `http://192.168.11.2` (find the IP with `ipconfig getifaddr en0` on Mac, `hostname -I` on Linux, `ipconfig` on Windows). Challenge links and login cards use this address, so student PCs can open them. After changing it, run `docker compose up -d`.

Open `http://<server-ip>` (port 80, or the `APP_PORT` you chose) and log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`.

On first start, **20 group accounts** are created: `G01` … `G20`, each with a random 2-digit password (set `DEFAULT_GROUPS` and `GROUP_PREFIX` in `.env` to change this). They are created only once, so a group you delete stays deleted. Usernames are not case-sensitive (`G01` = `g01`).

On a group's first login, it must write its members' names (5 boxes, more can be added, up to 10) before it can see the challenges. Groups can edit the names later on the **Members** page; the Admin page shows them under each group.

On the **Admin** page, click **Download login cards (PDF)**: type the lab server's address (e.g. `http://192.168.11.2`), then download or print the A4 cards (10 per page) and hand them out. Extra groups can be added on the Admin page.

**CTF solutions switch.** The Admin page has a **CTF solutions** card. It is off by default. When the contest is over, turn it on (it asks you to confirm): every group then sees a **See the solution** button on each challenge, with the solution and the flag. While it is on, answers are practice only (nothing is saved, no points, no attempt limit), so the scoreboard stays as it was. Turn it off to hide the solutions again. The setting is kept in the database, so it survives restarts.

Students on the same lab network open `http://<server-ip>` on their PCs. That is the **home page**: one card per activity (the CTF at `/ctf`, Spot the Scam, ...). To add a card — a new page or an outside link such as slides — add one entry to [`client/src/activities.jsx`](client/src/activities.jsx) and rebuild (`docker compose up -d --build`).

## What is in the repo

| File | Committed? | What it holds |
| --- | --- | --- |
| `.env.example` | yes | Settings with placeholder values |
| `.env` | **no** | Real passwords and the session secret |
| `data/challenges.json` | yes | The real challenges, flags and solutions |
| `data/challenges.example.json` | yes | Two example challenges with fake flags, used only when `challenges.json` is missing |
| `materials/` (PDFs, `materials.json`) | yes | The slides and handouts, and who may see them |
| `materials/materials.example.json` | yes | Example list for the Materials page |

The flags and answer keys are public on purpose: this is a teaching event, not a locked-down contest. Only `.env` stays private, and so does any file named `*PRIVATE*` (it is git-ignored, and the site never serves it).

`data/` and `materials/` are mounted read-only into the app container, so changing them needs no rebuild: `docker compose restart app` reloads the challenges, and new PDFs show up at once.

## Materials page

The home page's **Materials** card opens `/materials`: slides and handouts as PDF files that open in a new tab (or download). The PDFs are in `materials/` and listed in `materials/materials.json` (`materials/materials.example.json` shows the format). Each entry has `file`, `group`, `title`, and optional `time` and `description`, all in Bangla and English, plus `for`:

- `"for": "everyone"` — anyone on the lab network, no login.
- `"for": "admin"` — only when logged in with the admin account (e.g. facilitator kits with answer keys). This is the default if `for` is missing.

Only files named in the list are served (at `/files/<file>`), and a file whose name contains `PRIVATE` is never served, even if listed. The list and the files are read on every request, so new or rebuilt PDFs show up without a restart.

## Challenges file

Each challenge in `data/challenges.json`:

```json
{
  "slug": "shift-3",
  "order": 4,
  "points": 10,
  "max_attempts": 1,
  "title": { "en": "Shift 3", "bn": "শিফট ৩" },
  "description": { "en": "...", "bn": "..." },
  "hint": { "en": "...", "bn": "..." },
  "solution": { "en": "...", "bn": "..." },
  "flag": "HEAT{...}"
}
```

- `max_attempts` is optional (leave it out for unlimited tries).
- `solution` is optional. Groups see it, together with the flag, only after the admin turns on the solutions switch.
- In descriptions and solutions, `` `text` `` is shown in a code box, new lines are kept, and `{{BASE_URL}}` becomes the server's own address.
- Answers are checked without caring about upper/lower case or spaces.
- Challenges are reloaded on every start: edit the file, then run `docker compose restart app`.
- The file is the full list: a challenge that is no longer in it is hidden on the next start (points already won for it stay on the scoreboard). So if a server once started with the two examples, they disappear once the real file is there.

The same file has a `pages` section for the web pages that open without logging in:

- **`/dns`** — the DNS Phonebook: students type a real website name (e.g. `cse.buet.ac.bd`) and the server does a live DNS lookup, shown like `nslookup` output. If the lab has no internet, `pages.dns.records` is used as a backup list. A challenge with `"dns_flag": "cse.buet.ac.bd"` accepts `HEAT{<live IP of that site>}`, so a changed IP never breaks it.
- **`/spot-the-scam`** — Session 3 activity, not a CTF challenge (no login, no points). It has rounds, listed in `pages.scam.sets` and shown as buttons at the top (`/spot-the-scam?set=<id>` opens one directly). A round of `"kind": "messages"` shows one SMS at a time (`from`, `time`, `text`, optional `note` with extra context); a round of `"kind": "links"` shows one web address at a time in a browser-style address bar, and after answering highlights its `owner` (the name that really owns it). Students choose Real or Fake and immediately see the answer and why, then a score screen with a button to the next round. Answers are only sent back one at a time, after a choice; results stay in the browser tab (sessionStorage), nothing is saved on the server. An older file with a plain `pages.scam.messages` list still works as a single round.
- **`/takapay-gift`** — a fake prize page (made-up brand "TakaPay"). Typing a PIN only shows a "You've been scammed" lesson; nothing typed is ever sent or saved. "Report this page" asks for the address shown in the browser's address bar and then reveals `pages.takapay.flag`.

## Useful commands

```bash
git pull && docker compose up -d --build   # update to the latest version from GitHub
docker compose logs -f app       # see what the app is doing
docker compose restart app       # reload challenges after editing the file
docker compose down              # stop (data is kept)
docker compose down -v           # stop and DELETE all data (accounts, answers)
```

## Local development without Docker

Run PostgreSQL somewhere, then:

```bash
cd server && npm install && DATABASE_URL=postgres://... SESSION_SECRET=dev ADMIN_USERNAME=admin ADMIN_PASSWORD=admin DATA_DIR=../data MATERIALS_DIR=../materials npm run dev
cd client && npm install && npm run dev      # http://localhost:5173, API calls go to port 3000
```

## API

| Method | Path | Who |
| --- | --- | --- |
| POST | `/api/auth/login`, `/api/auth/logout` | anyone |
| GET | `/api/auth/me`, `/api/config` | anyone |
| GET | `/api/challenges` | logged in (flags and solutions are sent only while the solutions switch is on) |
| POST | `/api/challenges/:id/submit` | logged in |
| GET | `/api/scoreboard` | logged in |
| GET / POST / DELETE | `/api/admin/users` | admin |
| GET / PUT | `/api/admin/settings` (`{ "solutions_open": true/false }`) | admin |
| GET | `/api/materials` (the PDFs this visitor may see) | anyone; admin also gets `"for": "admin"` files |
| GET | `/files/:name` (one listed PDF) | same as above |
| GET | `/api/pages/scam` (rounds without answers) | anyone |
| POST | `/api/pages/scam/check` (`{ "id", "answer": "real"/"fake" }`) | anyone |
