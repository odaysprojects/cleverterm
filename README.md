# CleverTerm - Don't Sign in the Dark

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A privacy-first contract analysis platform that provides plain-English insights into legal documents for employees, contractors, and creatives.

## Overview

CleverTerm analyzes contracts in ~90 seconds, identifies red/yellow/green flags, and provides actionable next steps including:

- Generated legal riders and addendums
- Negotiation scripts in multiple tones
- Jurisdiction-aware lawyer referrals
- Export and sharing capabilities

### Key Features

- **Prototype status**: Use fictional documents only. Scheduled deletion has not been verified. Review storage and retention before using confidential material.
- **Green Guarantee**: No charge if no issues found in your contract
- **Educational Focus**: Provides information, not legal advice (UPL-safe)
- **Fast Analysis**: ~90 second processing time
- **Transparent**: Shows exact clause excerpts with confidence ratings
- **Cross-Platform**: Web app + native iOS app with on-device OCR

## Tech Stack

| Layer | Technology |
|-------|------------|
| Web Frontend | Next.js 16 (App Router), Tailwind CSS |
| iOS App | SwiftUI, Vision framework, PDFKit |
| Backend API | Fastify (Node.js) |
| Job Queue | BullMQ + Redis |
| Database | PostgreSQL via Supabase (with RLS) |
| Auth | Supabase Auth (magic links, email/password) |
| Storage | Supabase Storage (presigned URLs) |
| OCR | Google Document AI (server), Vision framework (iOS) |
| PII Redaction | Google Cloud DLP |
| LLM Analysis | OpenAI GPT |
| Email | Postmark |
| Payments | Stripe |

## Project Structure

```
cleverterm/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # Fastify API server
│   └── worker/       # BullMQ document processor
├── ios/
│   └── Clever/       # SwiftUI iOS app
├── packages/
│   ├── types/        # Shared TypeScript types + Zod schemas
│   ├── db/           # Supabase client utilities
│   └── ui/           # React component library
├── infra/
│   └── sql/          # Database migrations
└── docs/             # Documentation
```

## Getting Started

### Quick Start

```bash
# Clone and install
git clone https://github.com/SYFT8/cleverterm.git
cd cleverterm
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Build packages
pnpm --filter @cleverterm/types build
pnpm --filter @cleverterm/db build
pnpm --filter @cleverterm/ui build

# Start development
pnpm dev
```

This starts:
- Next.js frontend on http://localhost:3000
- Fastify API on http://localhost:4000
- Worker processes for job processing

### Detailed Setup

For complete setup instructions including Supabase, Google Cloud, and OpenAI configuration:

**[→ Full Setup Guide](docs/SETUP.md)**

### iOS App

See [ios/Clever/README.md](ios/Clever/README.md) for native iOS app setup

## Architecture

### Document Processing Pipeline

```
Upload → OCR (DocAI) → PII Redaction (DLP) →
Clause Extraction → LLM Analysis → Rules Engine →
Report Generation → Credit Processing → Notification
```

### Security Features

- Row Level Security (RLS) on all user tables
- PII redaction before any AI processing
- Presigned URLs with 5-minute TTL
- Document retention needs verification. The deletion job is not scheduled.
- No training on user data

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /documents/upload` | Get presigned upload URL |
| `POST /documents/:id/process` | Start document analysis |
| `GET /reports/:id` | Get report with flags |
| `POST /analyze` | Direct text analysis (mobile) |

## Environment Variables

See [`.env.example`](.env.example) for all required environment variables. Key services:

- **Supabase**: Database and authentication
- **Google Cloud**: Document AI for OCR, DLP for PII redaction
- **OpenAI**: GPT-4o for contract analysis
- **Redis**: Job queue for document processing
- **Postmark**: Transactional emails
- **Stripe**: Payment processing

## Current Status

This is a **working beta** with some features still in development.

### Working ✅
- Document upload and OCR processing
- Full analysis pipeline (OCR → PII redaction → LLM → scoring)
- Report display with Red/Yellow/Green flags
- Credit system with Green Guarantee refunds
- iOS app with on-device OCR
- Authentication (magic links, email/password)

### In Development 🚧
- **Rider generation** - UI exists, backend not connected
- **Negotiation scripts** - UI exists, backend not connected
- **PDF export** - Placeholder only
- **Share links** - UI exists, token system not complete
- **Stripe payments** - Schema ready, integration pending
- **Document auto-deletion cron** - Not yet scheduled

### Looking for Contributors
These features need implementation - great first issues for contributors!
See [CONTRIBUTING.md](CONTRIBUTING.md) for how to help.

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Disclaimer

CleverTerm provides educational information about contracts, not legal advice. Always consult with a qualified attorney for legal matters.
