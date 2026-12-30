# AI Career Guidance & Skill Recommendation System

> Original project brief, saved as given. Decisions made later are listed at the end.

This project is a web-based AI career guidance platform that analyzes a student's resume, skills, education, projects, and interests to recommend suitable career paths.

- **Resume Analysis:** User uploads their resume, and Claude AI extracts skills, education, projects, and experience.
- **Career Recommendation:** Claude compares the student's profile with predefined career requirements and suggests suitable roles such as Java Developer, Full Stack Developer, Data Analyst, etc.
- **Skill Gap Analysis:** The system identifies which skills the student already has and which skills are missing for their desired career.
- **Personalized Roadmap:** AI generates a learning roadmap based on the missing skills.
- **Course Recommendation:** Relevant courses/resources can be suggested for each skill gap.
- **Analytics Dashboard:** Shows data such as most demanded skills, popular career choices, common skill gaps, and career-wise skill requirements.
- **AI Career Chatbot:** Students can ask questions about careers, skills, roadmaps, and preparation.

Tech: React + Node.js/Express + MongoDB + Claude API + Python/Pandas for analytics

this is our project . plse make this project . Build my college Software Engineering project: "AI Career Guidance & Skill Recommendation System". First save this whole brief as SPEC.md in this folder, then start Phase 1.

## STACK

React (Vite) + Tailwind + Framer Motion + Recharts in /client. Node + Express in /server. MongoDB Atlas with Mongoose. JWT + bcrypt auth. Multer (memory storage). Gemini API through @google/genai; model from env GEMINI_MODEL (default gemini-3.8-flash). Check the current Gemini docs for SDK syntax.

## PAGES

1. Landing
2. Login / Register
3. Resume upload + editable extracted profile
4. Career recommendations: role, match %, matched and missing skills
5. Learning roadmap: timeline, progress checkboxes, course links
6. Analytics dashboard: popular roles, in-demand skills, common gaps
7. AI career chatbot

## LOGIC

- Gemini reads the PDF and returns skills, projects, education and experience as schema-validated JSON. It also writes roadmaps and chat replies.
- Compute match score in our own code: matched weight / total weight * 100.
- Normalize skill names (ReactJS = React).
- Seed 8 roles with weighted skills and real course links from official sources. Never invent links.
- Analytics uses MongoDB aggregation.

## BACKEND

routes / controllers / services structure, input validation, central error handler, rate limit on AI routes, retry on 429 with a clear user message, PDF only (max 5 MB), do not store the PDF file, secrets only in .env, provide .env.example.

## DESIGN

Dark theme, subtle glassmorphism, amber as main accent with small violet and coral highlights, CSS variables, fully responsive, distinctive typography. It must not look AI-generated: no purple-blue gradients, no emoji icons, no generic three-card sections. Add loading, empty and error states.

## PHASES

1. Project setup + auth
2. Resume upload + extraction + profile
3. Roles, match score, skill gap
4. Roadmap + resources
5. Analytics + chatbot
6. Landing page, UI polish, README, deploy guide (Vercel + Render)

## RULES

- Inspect existing code before creating new files.
- Build only one phase at a time. Run and test it, fix errors, then stop.
- After each phase, tell me in simple Hinglish what you built, how to run it, and likely viva questions with answers.
- Ask me when you need a key or a decision. Never put keys in code.

Start with Phase 1 now

---

## Decision log (added while building, not part of the brief)

- AI provider: Gemini, because the STACK section names it. The intro says Claude API. All AI calls are in `server/src/services/geminiService.js`, so changing provider means changing one file.
- Analytics: MongoDB aggregation only, as the LOGIC section says. No Python/Pandas.
- Phase 1: the JWT is kept in an httpOnly cookie. The client calls `/api` on its own origin (Vite proxy in development, a Vercel rewrite in production), so no CORS setup is needed.
- Phase 1: working product name is "Disha" (direction). Change it in `client/src/config.js` and `client/index.html`.
- Gemini is called through the Interactions API, which the current SDK recommends for new code. It needs Node.js 22 or later.
- The match score never uses AI. If the AI is down, the roadmap falls back to a standard plan and the page says so.
- Skill weights, learning weeks and role lists are our own judgement (`server/src/data`), not survey data.
