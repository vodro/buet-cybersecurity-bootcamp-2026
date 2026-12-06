# HEAT Cybersecurity CTF

A small, bilingual (বাংলা / English) Capture the Flag website for the HEAT Cybersecurity and Digital Wellbeing Bootcamp for Class 9–10 students, Department of CSE, BUET.

- **Frontend:** React + MUI (Material UI), Bangla font bundled (works without internet)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- Everything runs with **Docker Compose**.

## Quick start

```bash
cp .env.example .env                                    # then change every password in .env
cp data/challenges.example.json data/challenges.json    # then write the real challenges
docker compose up -d --build
```

Set `PUBLIC_URL` in `.env` to the server's address on the lab network, e.g. `http://192.168.1.50` (find the IP with `ipconfig getifaddr en0` on Mac, `hostname -I` on Linux, `ipconfig` on Windows). Challenge links and login cards use this address, so student PCs can open them. After changing it, run `docker compose up -d`.

Open `http://<server-ip>` (port 80, or the `APP_PORT` you chose) and log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`.

On first start, **20 group accounts** are created: `G01` … `G20`, each with a random 2-digit password (set `DEFAULT_GROUPS` and `GROUP_PREFIX` in `.env` to change this). They are created only once, so a group you delete stays deleted. Usernames are not case-sensitive (`G01` = `g01`).

On a group's first login, it must write its members' names (5 boxes, more can be added, up to 10) before it can see the challenges. Groups can edit the names later on the **Members** page; the Admin page shows them under each group.

On the **Admin** page, click **Download login cards (PDF)**: type the lab server's address (e.g. `http://192.168.1.50`), then download or print the A4 cards (10 per page) and hand them out. Extra groups can be added on the Admin page.

Students on the same lab network open `http://<server-ip>` on their PCs. That is the **home page**: one card per activity (the CTF at `/ctf`, Spot the Scam, ...). To add a card — a new page or an outside link such as slides — add one entry to [`client/src/activities.jsx`](client/src/activities.jsx) and rebuild (`docker compose up -d --build`).

## Keeping secrets out of the public repo

| File | Committed? | What it holds |
| --- | --- | --- |
| `.env.example` | yes | Settings with placeholder values |
| `.env` | **no** | Real passwords and the session secret |
| `data/challenges.example.json` | yes | Two example challenges with fake flags |
| `data/challenges.json` | **no** | The real challenges and flags |

`data/` is mounted read-only into the app container, so flags are never baked into the Docker image.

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
  "flag": "HEAT{...}"
}
```

- `max_attempts` is optional (leave it out for unlimited tries).
- In descriptions, `` `text` `` is shown in a code box, new lines are kept, and `{{BASE_URL}}` becomes the server's own address.
- Answers are checked without caring about upper/lower case or spaces.
- Challenges are reloaded on every start: edit the file, then run `docker compose restart app`.

The same file has a `pages` section for the two challenge web pages (they open without logging in):

- **`/dns`** — the DNS Phonebook: students type a real website name (e.g. `cse.buet.ac.bd`) and the server does a live DNS lookup, shown like `nslookup` output. If the lab has no internet, `pages.dns.records` is used as a backup list. A challenge with `"dns_flag": "cse.buet.ac.bd"` accepts `HEAT{<live IP of that site>}`, so a changed IP never breaks it.
- **`/spot-the-scam`** — Session 3 practice, not a CTF challenge (no login, no points): one SMS at a time, students choose Real or Fake and immediately see the answer and why, then a score screen. Messages and answers are in `pages.scam.messages`.
- **`/takapay-gift`** — a fake prize page (made-up brand "TakaPay"). Typing a PIN only shows a "You've been scammed" lesson; nothing typed is ever sent or saved. "Report this page" asks for the address shown in the browser's address bar and then reveals `pages.takapay.flag`.

## Useful commands

```bash
docker compose logs -f app       # see what the app is doing
docker compose restart app       # reload challenges after editing the file
docker compose down              # stop (data is kept)
docker compose down -v           # stop and DELETE all data (accounts, answers)
```

## Local development without Docker

Run PostgreSQL somewhere, then:

```bash
cd server && npm install && DATABASE_URL=postgres://... SESSION_SECRET=dev ADMIN_USERNAME=admin ADMIN_PASSWORD=admin DATA_DIR=../data npm run dev
cd client && npm install && npm run dev      # http://localhost:5173, API calls go to port 3000
```

## API

| Method | Path | Who |
| --- | --- | --- |
| POST | `/api/auth/login`, `/api/auth/logout` | anyone |
| GET | `/api/auth/me`, `/api/config` | anyone |
| GET | `/api/challenges` | logged in (flags are never sent) |
| POST | `/api/challenges/:id/submit` | logged in |
| GET | `/api/scoreboard` | logged in |
| GET / POST / DELETE | `/api/admin/users` | admin |
