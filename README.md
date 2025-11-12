# Lumdeal - Don't Sign in the Dark

A privacy-first contract analysis platform that provides plain-English insights into legal documents for employees, contractors, and creatives.

## Project Overview

Lumdeal analyzes contracts in ~90 seconds, identifies red/yellow/green flags, and provides actionable next steps including:
- Generated legal riders and addendums
- Negotiation scripts in multiple tones
- Jurisdiction-aware lawyer referrals
- Export and sharing capabilities

### Key Features

- **Privacy-First**: No training on user files, automatic deletion, PII redaction before AI processing
- **Green Guarantee**: No charge if no issues found in your contract
- **Educational Focus**: Provides information, not legal advice (UPL-safe)
- **Fast Analysis**: ~90 second processing time (Time-to-First-Flag SLO)
- **Transparent**: Shows exact clause excerpts with confidence ratings

## Tech Stack

### Infrastructure
- **Runtime**: Railway (hosting for all services)
- **Database**: Supabase (Postgres with Row Level Security)
- **Storage**: Supabase Storage (private buckets with presigned URLs)
- **Queue**: BullMQ + Redis (Upstash or Railway Redis)

### Services
- **OCR**: Google Document AI
- **PII Redaction**: Google Cloud DLP
- **AI Analysis**: OpenAI GPT-4
- **Payments**: Stripe Checkout
- **Email**: Postmark (transactional)

### Frontend
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS v4
- **Components**: Custom UI library
- **Auth**: Supabase Auth (magic links)

## Project Structure

```
/apps
  /web              # Next.js frontend application
  /api              # Fastify API server
  /worker           # BullMQ job processors

/packages
  /ui               # Shared React components
  /types            # TypeScript types and schemas
  /db               # Database client and utilities

/infra
  /sql              # Database migrations
  /scripts          # Deployment and utility scripts

/fixtures           # Test documents and data
```

## Getting Started

### Prerequisites

- Node.js 18+ LTS
- pnpm 8+
- Supabase account
- Google Cloud account (for Document AI and DLP)
- OpenAI API key
- Stripe account
- Postmark account

### Environment Setup

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Fill in your service credentials in `.env`:
- Supabase URL and keys
- Google Cloud project details
- OpenAI API key
- Stripe keys
- Postmark token
- Redis URL

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Set up the database:
```bash
# Run migrations in Supabase
psql -h YOUR_SUPABASE_HOST -U postgres -d postgres < infra/sql/001_initial_schema.sql
```

### Development

Run all services in development mode:
```bash
pnpm dev
```

This starts:
- Next.js frontend on http://localhost:3000
- Fastify API on http://localhost:4000
- Worker processes for job processing

### Building for Production

```bash
pnpm build
```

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
- Automatic document deletion based on retention settings
- Comprehensive audit logging
- No training on user data

## API Documentation

### Key Endpoints

- `POST /documents/upload` - Get presigned upload URL
- `POST /documents/:id/process` - Start document analysis
- `GET /reports/:id` - Get report with flags
- `POST /reports/:id/riders` - Generate legal rider
- `POST /reports/:id/negotiate` - Generate negotiation script
- `POST /payments/checkout` - Create Stripe checkout session

## Database Schema

The database uses PostgreSQL with the following main tables:
- `users` - User accounts and preferences
- `documents` - Uploaded contract files
- `reports` - Analysis results with deal scores
- `flags` - Individual contract issues (red/yellow/green)
- `riders` - Generated legal addendums
- `credits_ledger` - Credit transactions
- `payments` - Payment history
- `audit_log` - Comprehensive activity tracking

## Credit System

- **Starter Pack**: $12 for 3 reports
- **Builder Pack**: $35 for 10 reports
- **Pro Pack**: $99 for 35 reports
- **Founder Pass**: $149 one-time for 2 years unlimited
- **Green Guarantee**: Automatic refund if no issues found

## Deployment

The application is designed to deploy on Railway:

1. Create Railway projects for web, api, and worker
2. Set environment variables in Railway
3. Deploy using Railway CLI or GitHub integration

## Contributing

This is a commercial project. Please contact the team for contribution guidelines.

## License

Proprietary - All rights reserved

## Support

For support, email hello@lumdeal.com

---

**Remember**: Lumdeal provides educational information about contracts, not legal advice. Always consult with a qualified attorney for legal matters.