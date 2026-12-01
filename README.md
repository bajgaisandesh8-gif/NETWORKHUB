# 🚀 NET-LAB — Interactive Networking Laboratory Platform

> **Build. Simulate. Understand Networks.**  
> Built by **Sandesh Bajgai** (Networking • Cybersecurity • AI • Software Development)

## Overview

NET-LAB is a local-first networking education and simulation workspace for students and network engineers. Its core workflows are topology design, packet-flow simulation, diagnostics, IPv4/VLSM planning, protocol learning, practical labs, quizzes, and a simulated command terminal.

## Core modules

- **Topology Builder:** Design virtual networks with hosts, routers, switches, firewalls, VLANs, addressing, and links.
- **Packet Journey:** Explore simulated packet forwarding and OSI encapsulation.
- **Diagnostics:** Inject faults into a virtual topology and inspect evidence-based troubleshooting suggestions.
- **Engineering Tools:** IPv4 subnetting, VLSM, IP analysis, configuration templates, bandwidth planning, PoE planning, and port references.
- **Learning:** Protocol library, OSI model, guided practical labs, quizzes, and challenges.
- **Workspace:** Save local projects, topology versions, notes, IPAM data, VLAN plans, and exports.
- **Cybersecurity Education:** Conceptual, defensive simulations using synthetic lab data. The application does not perform real-world network scans or attacks.

## Technology

- React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Motion, Three.js
- Node.js and Express API
- Supabase Auth/Postgres integration (optional; requires correctly configured RLS)
- Browser localStorage for local/demo workspace data

## Quick start

### Requirements
- Bun (the repository's committed lockfile is `bun.lock`)
- Node.js 22 or newer

### Install and run

```bash
git clone https://github.com/bajgaisandesh8-gif/NETWORKHUB.git
cd NETWORKHUB
bun install --frozen-lockfile
cp .env.example .env
bun run dev
```

Open http://localhost:3000.

### Environment

Supabase is optional for local exploration. Without Supabase, authentication is a **demo identity only** and must not be used to protect sensitive data. Workspace data is stored in the current browser and is not automatically shared across devices.

For cloud accounts, configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and verify the database schema and Row Level Security policies before enabling user data. Never put a Supabase service-role key or other server secret in a `VITE_*` variable.

## Quality checks

```bash
bun run lint
bun run test
bun run build
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md). The Express API requires a Node.js server process; a static Vite deployment alone does not provide the API routes.

## License

MIT License. Built by Sandesh Bajgai.
