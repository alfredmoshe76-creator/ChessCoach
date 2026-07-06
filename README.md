# ♟️ ChessCoach

Play chess against AI coaches at 10 different skill levels, from absolute beginner (ELO 200) to super-engine (ELO 2500+).

**Live Demo:** [Deploy it yourself!](#deployment)

## Features

- 🤖 **10 AI Coaches** with unique personalities, specialties, and playing styles
- 📊 **Skill levels 1-10** — from "makes obvious mistakes" to "near-perfect play"
- 🎯 **Minimax engine** with alpha-beta pruning, piece-square tables, and configurable depth
- ⏱️ **10-minute chess timers** per side
- 📋 **Move history** in algebraic notation
- 💾 **Game persistence** — all games saved to PostgreSQL
- 📊 **Game history page** with win/loss/draw statistics
- 🎨 **Beautiful UI** — dark theme, responsive, with chess piece Unicode
- 🔄 **Board flip** — play as white or black
- 💬 **Coach thinking messages** based on position evaluation

## Coaches

| Level | Coach | ELO | Depth | Randomness | Specialty |
|-------|-------|-----|-------|------------|-----------|
| 1 | 🐣 Beginner Pete | 200-400 | 1 | 60% | Teaching basics |
| 2 | 🌱 Learner Lisa | 400-600 | 1 | 45% | Piece development |
| 3 | 📚 Student Sam | 600-800 | 2 | 30% | Basic tactics |
| 4 | ♟️ Intermediate Iris | 800-1000 | 2 | 20% | Positional play |
| 5 | ⚡ Tactical Tom | 1000-1300 | 3 | 15% | Tactical puzzles |
| 6 | 🧠 Strategic Sara | 1300-1600 | 3 | 10% | Endgame technique |
| 7 | 🏆 Master Max | 1600-1900 | 4 | 5% | Opening theory |
| 8 | 👑 FM Fiona | 1900-2200 | 4 | 3% | Practical play |
| 9 | 🌟 GM Greg | 2200-2500 | 5 | 1% | Deep calculation |
| 10 | 🤖 Super Stockfish | 2500+ | 5 | 0% | Perfect play |

## Tech Stack

- **Next.js 16** (App Router, React 19)
- **TypeScript**
- **Tailwind CSS 4**
- **chess.js** — Game logic & move validation
- **Drizzle ORM** — Database queries
- **PostgreSQL** — Game persistence

## 🚀 Quick Deploy (5 minutes)

### Step 1: Create a Free PostgreSQL Database

1. Go to [neon.tech](https://neon.tech) and sign up (free tier: 0.5 GB, enough for thousands of games)
2. Create a new project — you'll get a `DATABASE_URL` that looks like:
   ```
   postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/dbname?sslmode=require
   ```
3. Copy this URL — you'll need it in Step 3

### Step 2: Push to GitHub

1. Create a new repository on [github.com](https://github.com/new)
2. In your terminal (with this project's files), run:
   ```bash
   git init
   git add -A
   git commit -m "ChessCoach - AI chess coaching platform"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

### Step 3: Deploy to Vercel (Free)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"** and select your repo
3. Under **Environment Variables**, add:
   - **Key:** `DATABASE_URL`
   - **Value:** Paste your Neon database URL from Step 1
4. Click **Deploy** 🎉

### Step 4: Create Database Tables

After your first deploy, run the schema migration:

1. In Vercel, go to your project → **Settings** → **Storage**
2. Or use the Vercel CLI locally:
   ```bash
   npm i -g vercel
   vercel link
   vercel env pull .env.production
   npx drizzle-kit push
   ```

That's it! Your permanent chess website is live! 🎉

## Local Development

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your DATABASE_URL

# Apply database schema
npx drizzle-kit push

# Run development server
npm run dev
```

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── page.tsx              # Coach selection homepage
│   │   ├── layout.tsx            # Root layout
│   │   ├── globals.css           # Tailwind + custom styles
│   │   ├── game/[coachId]/page.tsx  # Game page
│   │   ├── history/page.tsx      # Game history
│   │   └── api/
│   │       ├── games/route.ts    # Game CRUD API
│   │       └── health/route.ts   # Health check
│   ├── components/
│   │   ├── ChessBoard.tsx        # Interactive chess board
│   │   ├── CoachCard.tsx         # Coach selection card
│   │   ├── GameInfo.tsx          # Player/coach info sidebar
│   │   ├── MoveHistory.tsx       # Move list panel
│   │   └── ColorSelector.tsx     # Color picker component
│   ├── lib/
│   │   ├── chess-engine.ts       # AI engine (minimax)
│   │   ├── coaches.ts            # Coach definitions
│   │   └── pieces.ts             # Unicode piece characters
│   └── db/
│       ├── index.ts              # Drizzle database client
│       └── schema.ts             # Database tables
├── drizzle.config.json           # Drizzle ORM config
└── package.json
```

## License

MIT — Build, modify, and deploy freely!
