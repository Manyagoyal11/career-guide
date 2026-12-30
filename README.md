# Disha: AI Career Guidance and Skill Recommendation System

A student uploads a resume. The app finds the skills in it, compares them with 8 tech careers, shows what is missing, builds a learning roadmap and answers career questions.

**Stack:** React (Vite), Tailwind, Framer Motion, Recharts, Node.js, Express, MongoDB, Gemini API.

## Run it on your computer

You need Node.js 22 or later. Check with `node -v`.

### Quick try, without MongoDB

```
npm run setup
npm run dev:local
```

Open http://localhost:5173. This uses a temporary database with 24 sample profiles. **Everything is deleted when you stop it.** The first start downloads MongoDB, which can take a few minutes.

### Full setup

1. Copy `server/.env.example` to `server/.env`.
2. `MONGODB_URI`: create a free cluster on MongoDB Atlas, add a database user, allow your IP under Network Access, then copy the connection string.
3. `JWT_SECRET`: run the command written in the file and paste the result.
4. `GEMINI_API_KEY`: create one at https://aistudio.google.com/apikey. The same key works with `npm run dev:local`.
5. Run `npm run dev` and open http://localhost:5173.

Without a Gemini key, login, manual profile, matches, a standard roadmap and insights still work. Resume reading and the chatbot need the key.

### Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the server tests. Gemini is replaced by a local stand-in, so no key is needed. |
| `npm run seed:demo` | Adds 24 made-up profiles for the Insights page. |
| `npm run seed:demo --prefix server -- --remove` | Removes them. |
| `npm run check:links` | Opens every course link and reports broken ones. |

## How the match score works

Each career lists skills with a weight: 3 core, 2 important, 1 useful.

```
match % = weight of the skills you have / weight of all skills the career needs * 100
```

Example: Java (3), SQL (3) and Git (2) give 8 of the 18 points for Java Developer, so 44%.

Before scoring, names are normalized (`ReactJS` becomes `React`) and implied skills are added (`Spring Boot` proves `Java`). AI is never used for the score. The weights are the project team's judgement. Edit them in `server/src/data/roles.js`.

## Structure

```
client/src/
  pages/        one file per page
  components/   shared parts
  context/      login state
  lib/          API calls, form helpers
server/src/
  routes/       URL to controller
  middleware/   auth, validation, rate limits, PDF upload, errors
  controllers/  read the request, send the response
  services/     the logic (matching, roadmap, Gemini, analytics)
  models/       MongoDB collections
  data/         8 careers, 43 skills, course links
```

## API

All routes start with `/api`. All need a login except register, login, logout, `/careers/roles` and `/health`.

| Method and path | Purpose |
|---|---|
| POST `/auth/register`, `/auth/login`, `/auth/logout` | Account |
| GET `/auth/me` | Current user |
| GET, PUT `/profile` | Read or save the profile |
| POST `/profile/extract` | Read a PDF (form field `resume`), returns a draft |
| GET `/careers/roles` | The 8 careers and their skills |
| GET `/careers/matches` | Ranked matches |
| PUT `/careers/target` | Choose a career |
| GET, POST `/roadmap` | Read or build the roadmap |
| PATCH `/roadmap/step` | Tick or untick a skill |
| GET `/analytics` | Numbers for the Insights page |
| GET, POST, DELETE `/chat` | Chatbot |

## Deploy: Render for the API, Vercel for the site

1. **GitHub.** Push this folder to a repository. `.env` is ignored by Git. Check that it is not in the repository.
2. **Atlas.** Under Network Access, allow the addresses of your Render service. Render lists them on the service page under Connect. If you allow `0.0.0.0/0` instead, anyone can try to connect, so use a long database password.
3. **Render.** Choose New, then Blueprint, and select the repository. It reads `render.yaml` and asks for `MONGODB_URI` and `GEMINI_API_KEY`. When it is live, open `https://YOUR-API-NAME.onrender.com/api/health`. It should say `ok`.
4. **Vercel.** In `client/vercel.json`, replace `YOUR-API-NAME` with your Render name and push. Import the repository in Vercel and set Root Directory to `client`.
5. Open the Vercel address and create an account.

The site calls `/api` on its own address and Vercel passes it to Render. This keeps the login cookie on one site, so no CORS setup is needed. Free servers can sleep when unused, so open the site a few minutes before a demo.

## Privacy and limits

- The PDF stays in memory while it is read. It is not written to disk or to the database.
- The PDF text does go to Google Gemini. Read Google's current terms for the free tier before using real students' resumes.
- The chatbot sends skills, projects, education and matches to Gemini, but not the name or email.
- AI can read a resume wrongly, so the student checks the draft before it is saved.
- The score covers listed skills only. It does not measure how good someone is, and does not predict a job.
