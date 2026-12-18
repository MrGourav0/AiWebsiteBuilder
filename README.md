# AI Website Builder

An AI-powered website builder that transforms natural language prompts into functional websites using React, Node.js, Firebase, MongoDB, and generative AI.

**Maintainer:** Gourav Verma ([@MrGourav0](https://github.com/MrGourav0))

---

## 1. Project Introduction

**AI Website Builder** is a full-stack web application designed to accelerate website prototyping and front-end creation. By combining **Firebase Google Authentication**, **MongoDB**, **Express**, **React + Monaco Editor**, and the **Groq Chat Completions API**, users can describe a website in plain English, preview the generated HTML/CSS/JavaScript output immediately, refine it conversationally with AI, edit the source code directly, and publish a slug-based preview.

---

## 2. Project Overview

The repository is organized into two decoupled services:

- **`Frontend/`**: A React 19 + Vite single-page application using Redux Toolkit for user state, Tailwind CSS v4 for styling, Motion/Framer Motion for transitions, Firebase Authentication for Google Sign-In, and `@monaco-editor/react` for in-browser code editing.
- **`Backend/`**: An Express 5 REST API connected to MongoDB via Mongoose 9, using `jsonwebtoken` HTTP-only cookies for session management, Google's public JWKs for server-side Firebase ID token verification, and Groq's `openai/gpt-oss-120b` model for generating and updating self-contained HTML websites.

---

## 3. Problem Statement

Building responsive multi-section websites from scratch—even for prototypes, landing pages, or client demos—requires repetitive boilerplate setup across HTML, CSS, responsive breakpoints, and interactive JavaScript. Existing static templates are rigid, while raw AI chat snippets require manual copy-pasting into local files before they can be previewed or edited. **AI Website Builder** unifies prompt generation, live `iframe` rendering, iterative AI modifications, and a Monaco code editor in a single authenticated workspace.

---

## 4. Key Features

- **Google OAuth Sign-In with Server-Side Token Verification:** Clients sign in via Firebase Google popup authentication (`signInWithPopup`) and send the Firebase ID token to the backend, which verifies the RS256 signature and project claims before issuing a 7-day `httpOnly` JWT cookie.
- **Natural-Language Website Generation:** Converts a user prompt into a complete single-file HTML/CSS/JS SPA using a structured system prompt and JSON-mode AI output (`50` credits per generation).
- **Conversational AI Website Editor (`WebEditor`):** Side-by-side chat history and live `iframe` preview allow follow-up modification requests (`25` credits per update) while preserving existing page behavior.
- **Embedded Monaco Code Editor & Full-Screen Preview:** Inspect and edit generated HTML with syntax highlighting and auto-formatting in a slide-over Monaco Editor drawer, or open a full-screen preview modal.
- **Credit System & Pricing Overview:** New users start with `500` credits (`free` plan), with credit balances tracked in MongoDB and displayed in the navbar and profile dropdown, alongside a `/pricing` plan comparison page.
- **Dashboard & Slug-Based Preview (`/site/:slug`):** Lists all websites created by the logged-in user and generates a `/site/:slug` preview URL with one-click copy support.

---

## 5. AI Website Generation Workflow

1. An authenticated user enters a prompt on `/generate` and clicks **Generate Website**.
2. `POST /website/generate` validates the prompt and verifies the user has at least `50` credits.
3. The backend injects the user prompt into `masterPrompt` (`Backend/controller/website.js`) and calls Groq (`Backend/config/openRouter.js`) in JSON mode (`response_format: { type: "json_object" }`).
4. `Extractjson` (`Backend/utils/extract.js`) parses `{ message, code }` from the model response (with up to one retry if parsing fails).
5. The backend saves the generated `website` document (title, `latestcode`, unique `slug`, and initial `converasation`) in MongoDB, deducts `50` credits, and returns `websiteId` and `remainingCredit`.
6. The frontend redirects to `/editor/:id`, where the user can preview the live site, inspect/edit HTML in Monaco, or send follow-up modification prompts via `POST /website/update/:id`.

---

## 6. Application Architecture

```mermaid
flowchart LR
    U[User Browser] --> FE["Frontend (React 19 + Vite + Redux)"]
    FE -->|Google Sign-In| FB[Firebase Auth]
    FB -->|Firebase ID Token| FE
    FE -->|Axios apiClient + Cookies| BE["Backend (Express 5 + Mongoose 9)"]
    BE -->|Verify Firebase RS256 Token| JWK[Google Public JWKs]
    BE -->|JSON-Mode Chat Completions| AI["Groq API (openai/gpt-oss-120b)"]
    BE -->|Users & Websites CRUD| DB[(MongoDB Atlas)]
```

---

## 7. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 7, Tailwind CSS v4, Redux Toolkit, React Router v7, Axios, Motion / Framer Motion, `@monaco-editor/react`, React Icons, Firebase Web SDK |
| **Backend** | Node.js, Express 5, Mongoose 9, `jsonwebtoken`, `cookie-parser`, `cors`, `dotenv`, `nanoid` |
| **Database** | MongoDB / MongoDB Atlas |
| **AI Inference** | Groq Chat Completions API (`openai/gpt-oss-120b`) |
| **Authentication** | Firebase Authentication (Google Provider) + HTTP-only JWT cookies |

---

## 8. Frontend Architecture

- **State Management:** `Frontend/src/redux/store.js` and `userSlice.js` manage `userData` (`setUserData`, `logout`).
- **Session Restoration:** `Frontend/hooks/Fetchdata.jsx` mounts inside `App.jsx` and calls `GET /user/currentData` on load to hydrate Redux from an existing HTTP-only cookie session (handling `401` quietly when logged out).
- **Centralized HTTP Client:** `Frontend/src/config/api.js` configures `apiClient` (`baseURL: VITE_API_URL`, `withCredentials: true`) with a response interceptor that dispatches `logout()` on `401` responses when a stale session expires.
- **Routing (`App.jsx`):**
  - `/` → `Home`
  - `/dashbord` → `Dashbord` (guarded by `userData`)
  - `/generate` → `Generate` (guarded by `userData`)
  - `/editor/:id` → `WebEditor`
  - `/site/:id` → `LiveSite`
  - `/pricing` → `Pricing`

---

## 9. Backend Architecture

- **Entry Point (`Backend/index.js`):** Loads `.env`, configures JSON parsing, CORS (`http://localhost:5173`, `credentials: true`), and `cookie-parser`, mounts `/auth`, `/user`, and `/website` routes, connects to MongoDB via `Databaseconnect()`, and then starts `app.listen(PORT)`.
- **Models (`Backend/model/`):**
  - `user.js` (`Userdata`): `name`, `email` (unique), `avatar`, `credit` (default `500`, min `0`), `plane` (`free`, `price`, `enterpricess`).
  - `website.js` (`website`): `user` (ObjectId ref), `title`, `latestcode`, `converasation` (`role`, `content`), `deployed`, `deployUrl`, `slug` (unique).
- **Middleware (`Backend/middleware/userbaa.js`):** `isAuthenticated` extracts `token` from cookies or `Authorization: Bearer`, verifies the JWT against `SECRET_KEY`, loads the user, and clears stale cookies on invalid/expired tokens.

---

## 10. Firebase Authentication

1. Create a project in [Firebase Console](https://console.firebase.google.com/) and register a **Web App**.
2. Copy the Web App config into `Frontend/.env` (`VITE_FIREBASE_*`).
3. Set `FIREBASE_PROJECT_ID` in `Backend/.env` to match your Firebase `projectId`.
4. In Firebase Console, open **Build → Authentication → Get started**, enable **Google** under **Sign-in method**, and ensure `localhost` (plus any production domain) is listed under **Settings → Authorized domains**.
5. On login, `Backend/utils/verifyFirebaseToken.js` fetches and caches Google's public JWKs (`securetoken@system.gserviceaccount.com`) and validates the ID token's `RS256` signature, `aud`, and `iss` claims before issuing the backend session cookie.

---

## 11. MongoDB Integration

1. Provision a cluster in [MongoDB Atlas](https://www.mongodb.com/atlas) (or run MongoDB locally).
2. Add your network IP (or `0.0.0.0/0` for development) under **Network Access → IP Access List**.
3. Set `MONGO_URL` in `Backend/.env`.
4. `Backend/config/db.js` validates `MONGO_URL`, configures `autoSelectFamilyAttemptTimeout` (`1500ms`) for dual-stack/NAT64 reliability without disabling TLS verification, connects via Mongoose (`serverSelectionTimeoutMS: 10000`), and logs `error`, `disconnected`, and `reconnected` lifecycle events.

---

## 12. Groq AI Integration

1. Generate an API key (`gsk_...`) at [Groq Console](https://console.groq.com/).
2. Set `GROQ_API_KEY` in `Backend/.env`.
3. `Backend/config/openRouter.js` sends requests to `https://api.groq.com/openai/v1/chat/completions` using `openai/gpt-oss-120b`, `response_format: { type: "json_object" }`, `reasoning_effort: "low"`, `temperature: 0.3`, and `max_tokens: 5500`.

---

## 13. Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/MrGourav0/AiWebsiteBuilder.git
cd AiWebsiteBuilder

# 2. Install Backend dependencies
cd Backend
npm install

# 3. Install Frontend dependencies
cd ../Frontend
npm install
```

---

## 14. Frontend Setup

1. Create `Frontend/.env` from `Frontend/.env.example`:
   ```bash
   cd Frontend
   cp .env.example .env
   ```
2. Populate `VITE_API_URL` and all `VITE_FIREBASE_*` variables with your Firebase Web App credentials.

---

## 15. Backend Setup

1. Create `Backend/.env` from `Backend/.env.example`:
   ```bash
   cd Backend
   cp .env.example .env
   ```
2. Populate `PORT`, `MONGO_URL`, `SECRET_KEY`, `FRONTEND_URL`, `GROQ_API_KEY`, and `FIREBASE_PROJECT_ID`.

---

## 16. Environment Configuration

### Backend (`Backend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Express server port | `8000` |
| `MONGO_URL` | MongoDB connection string | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/` |
| `SECRET_KEY` | JWT signing secret | `64-byte random hex string` |
| `FRONTEND_URL` | Frontend origin used for deployed preview URLs | `http://localhost:5173` |
| `GROQ_API_KEY` | Groq API key | `gsk_...` |
| `FIREBASE_PROJECT_ID` | Firebase project ID for token verification | `your_project_id` |

### Frontend (`Frontend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Backend API base URL | `http://localhost:8000` |
| `VITE_FIREBASE_API_KEY` | Firebase Web App API key | `AIza...` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain | `your_project_id.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | `your_project_id` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | `your_project_id.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID | `1234567890` |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID | `1:1234567890:web:...` |
| `VITE_FIREBASE_MEASUREMENT_ID` | Optional Analytics measurement ID | `G-...` |

---

## 17. Development Commands

### Backend (`Backend/`)
- `npm run dev` — Starts the API server using `nodemon index.js`.

### Frontend (`Frontend/`)
- `npm run dev` — Starts the Vite development server (`http://localhost:5173`).
- `npm run build` — Produces the production bundle in `Frontend/dist`.
- `npm run preview` — Serves the production build locally.
- `npm run lint` — Runs ESLint on the Frontend codebase.

---

## 18. API Documentation

### Auth (`/auth`)
- `POST /auth/login` — Public (requires Firebase `idToken` in body or `Authorization: Bearer`). Verifies the token, upserts the user, sets the `token` cookie, and returns `{ message, success, sabdata }`.
- `GET /auth/logout` — Protected. Clears the `token` cookie.

### User (`/user`)
- `GET /user/currentData` — Protected. Returns `{ message, sabdata }` for the authenticated user.

### Website (`/website`)
- `POST /website/generate` — Protected. Requires `{ prompt }` and `>= 50` credits; creates a website and returns `201 { websiteId, remainingCredit }`.
- `POST /website/update/:id` — Protected. Requires `{ prompt }` and `>= 25` credits; updates owned website and returns `201 { message, code, remainingCredit }`.
- `GET /website/getwebsite/:id` — Protected. Returns a single owned website document.
- `GET /website/getall` — Protected. Returns all website documents owned by the user.
- `GET /website/deploy/:id` — Protected. Marks the owned website as deployed and returns `{ url }`.
- `GET /website/getbyslug/:slug` — Protected. Returns an owned website matching `:slug`.

---

## 19. Project Folder Structure

```text
AiWebsiteBuilder/
├── .gitignore
├── LICENSE
├── README.md
├── Backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   ├── config/
│   │   ├── db.js
│   │   ├── openRouter.js
│   │   └── plan.js
│   ├── controller/
│   │   ├── userAuth.js
│   │   ├── userData.js
│   │   └── website.js
│   ├── middleware/
│   │   └── userbaa.js
│   ├── model/
│   │   ├── user.js
│   │   └── website.js
│   ├── routes/
│   │   ├── Auth.js
│   │   ├── User.js
│   │   └── website.js
│   └── utils/
│       ├── authCookie.js
│       ├── extract.js
│       └── verifyFirebaseToken.js
└── Frontend/
    ├── .env.example
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── hooks/
    │   └── Fetchdata.jsx
    ├── public/
    │   └── vite.svg
    └── src/
        ├── App.css
        ├── App.jsx
        ├── firebase.jsx
        ├── index.css
        ├── main.jsx
        ├── assets/
        │   └── react.svg
        ├── components/
        │   ├── Login.jsx
        │   └── Profile.jsx
        ├── config/
        │   └── api.js
        ├── pages/
        │   ├── Dashbord.jsx
        │   ├── Generate.jsx
        │   ├── Home.jsx
        │   ├── LiveSite.jsx
        │   ├── Pricing.jsx
        │   └── WebEditor.jsx
        └── redux/
            ├── store.js
            └── userSlice.js
```

---

## 20. Screenshots

Add application screenshots to your repository (for example under `docs/screenshots/`) and reference them below:

| Screen | Status |
| --- | --- |
| Home & Google Login Modal | _Add screenshot_ |
| Prompt Generator (`/generate`) | _Add screenshot_ |
| AI Chat + Live Preview + Monaco Editor (`/editor/:id`) | _Add screenshot_ |
| Dashboard (`/dashbord`) | _Add screenshot_ |

---

## 21. Future Enhancements

- Connect a payment gateway (Stripe or Razorpay) to the `/pricing` plans to support credit top-ups.
- Wire the **Deploy** button in `WebEditor` to `/website/deploy/:id` and allow public unauthenticated access to `/website/getbyslug/:slug` when `deployed: true`.
- Implement the **View Profile** button in `Profile` and add `.html` export from the editor.
- Make Backend CORS origin configurable via `process.env.FRONTEND_URL` for production hosting.
- Add automated unit and integration tests for routes and React components.

---

## 22. Author / Maintainer Information

- **Maintainer:** Gourav Verma ([@MrGourav0](https://github.com/MrGourav0))
- **Email:** gouravverma8319@gmail.com

---

## 23. License Information

This project is distributed under the **MIT License** — see the [LICENSE](./LICENSE) file for copyright and license terms.

---

## 24. GitHub Presentation Metadata

- **Repository Name:** `AiWebsiteBuilder`
- **Description:** An AI-powered website builder that transforms natural language prompts into functional websites using React, Node.js, Firebase, MongoDB, and generative AI.
- **Topics:** `ai`, `ai-website-builder`, `react`, `nodejs`, `mongodb`, `firebase`, `groq`, `generative-ai`, `website-generator`, `javascript`
