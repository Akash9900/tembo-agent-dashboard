# Tembo Agent Observability Dashboard

A feature concept for [Tembo](https://tembo.io) — observability for autonomous coding agents.

Engineering teams using Tembo's background agents need visibility into what their agents are doing, whether they're helping, and where they're burning tokens. This dashboard answers those questions.

**[Live Demo →](https://tembo-agent-dashboard.vercel.app)** · **[Source →](https://github.com/Akash9900/tembo-agent-dashboard)**

## What it shows

- Real-time agent activity feed across automations
- PR merge rate trending over time (are agents getting better?)
- Token spend by provider with Tembo Proxy failover visibility
- Per-automation performance breakdown
- Estimated engineering hours saved

## Stack

Next.js 14, TypeScript, Tailwind CSS, Recharts

## Run locally

```bash
npm install && npm run dev
```

Replace the Live Demo link in this README with your Vercel deployment URL after deploying:

```bash
npx vercel login
npx vercel
```

Update the footer in `components/Dashboard.tsx` with your name and GitHub profile if needed.

Built as a pitch for the Full Stack Engineer role at Tembo.
