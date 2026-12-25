# Streamify

A full-stack, Netflix-style web app for browsing movies and TV shows, watching trailers and saving lists for each profile.

**Live demo:** https://streamify-five-sand.vercel.app
(The first login may take about a minute while the free server wakes up.)

**Backend code:** https://github.com/kenenisa-kg7/streamify-backend

![Browse page](screenshots/browse.png)

## Features

- Register and log in with JWT authentication
- Up to 5 profiles per account
- My List, Favorites and Continue Watching for each profile
- Movies, TV shows, genres and search, using TMDB data
- Personalized recommendations based on watch history
- AI movie picks using the Gemini API
- Trailers, cast and similar titles
- Responsive layout for phones and desktops

## Tech stack

| Part | Tools |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express, TypeScript, Prisma |
| Database | PostgreSQL (Neon) |
| Hosting | Vercel (frontend), Render (backend) |

## Security

- Passwords are hashed with bcrypt
- Users can only access their own profiles and lists
- Login rate limiting, Helmet headers, restricted CORS and input validation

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

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Author

Kenenisa Gemechu, software development student at ASTU, Ethiopia