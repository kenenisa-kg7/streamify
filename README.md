# Streamify

A full-stack movie and TV discovery app. Browse titles from TMDB, watch trailers, save lists for each profile and ask an AI assistant for ideas. Built as a student portfolio project, and not affiliated with Netflix.

**Live demo:** https://YOUR-NEW-ADDRESS.vercel.app
(The first login may take about a minute while the free server wakes up.)

**Backend code:** https://github.com/kenenisa-kg7/streamify-backend

![Browse page](screenshots/browse.png)

> Streamify shows trailers, not full films, and watch progress is simulated. Please use demo accounts only, and don't reuse a password from another site.

## Features

- Register and log in with JWT authentication
- Up to 5 profiles per account
- My List, Favorites and Continue Watching for each profile
- Movies, TV shows, genres and search, using TMDB data
- Trailers, cast and similar titles
- Recommendations based on watch history
- AI movie picks and a movie assistant chat, using the Gemini API
- Responsive layout for phones and desktops

## Tech stack

| Part | Tools |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express, TypeScript, Prisma |
| Database | PostgreSQL (Neon) |
| AI | Gemini API |
| Hosting | Vercel (frontend), Render (backend) |

## Security

- Passwords are hashed with bcrypt
- Users can only access their own profiles and lists
- Rate limits on login and AI requests
- Helmet headers, restricted CORS and input validation
- The Gemini API key stays on the server

## Run locally

Start the backend first (see its repository), then:

```bash
git clone https://github.com/kenenisa-kg7/streamify.git
cd streamify
npm install
npm run dev
```

Create `.env.local` with:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_TMDB_API_KEY=your_tmdb_key
NEXT_PUBLIC_TMDB_BASE_URL=https://api.themoviedb.org/3
NEXT_PUBLIC_TMDB_IMAGE_URL=https://image.tmdb.org/t/p
```

Open http://localhost:3000.

## Credits

Movie data and images are provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.

## Author

Kenenisa Gemechu, software development student at ASTU, Ethiopia