# Uncle Pete Laboratories Website

Official Next.js (App Router) web application for **Uncle Pete Labs** — where Cyber-Egyptian aesthetics, interactive digital experiences, financial telemetry (`Project Akh`), and gated personal study archives converge.

- **Production Deployment:** Vercel (`peteblunk/unclepetelabs-website`, `master` branch)
- **Living Roadmap:** See [ROADMAP.md](./ROADMAP.md)

## Quick Start

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:9002` (`next dev --turbopack -p 9002`).

## Environment Variables

Create `.env.local` (never committed) or configure in Vercel Project Settings:

```env
STUDY_VAULT_PIN=0510
# Optional HMAC signing secret override:
# STUDY_VAULT_SECRET=your-random-secret
```

## Adding Study Materials (`study/`)

Drop any `.html`, `.pdf`, or `.md` document into the top-level [`study/`](./study) directory. It is automatically indexed on the server and protected behind the Cyber PIN gate (accessible via triple-clicking the Thoth Scarab Circuit lab illustration in the Contact section or navigating directly to `/study`).
