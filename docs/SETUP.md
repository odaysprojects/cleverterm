# CleverTerm Setup Guide

Complete guide to setting up CleverTerm for local development.

## Prerequisites

### Required Software

| Software | Version | Installation |
|----------|---------|--------------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) or `brew install node` |
| pnpm | 8+ | `npm install -g pnpm` |
| Redis | 7+ | `brew install redis` (macOS) |
| Git | 2.x | `brew install git` |

### Required Accounts

| Service | Purpose | Free Tier |
|---------|---------|-----------|
| [Supabase](https://supabase.com) | Database, Auth, Storage | Yes (2 projects) |
| [Google Cloud](https://cloud.google.com) | Document AI, DLP | $300 credit |
| [OpenAI](https://platform.openai.com) | GPT-4 analysis | Pay-as-you-go |
| [Postmark](https://postmarkapp.com) | Transactional email | 100 emails/month |

---

## Step 1: Clone & Install

```bash
# Clone the repository
git clone https://github.com/yourusername/cleverterm.git
cd cleverterm

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env
```

---

## Step 2: Supabase Setup

### 2.1 Create Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose organization, name it `cleverterm`
4. Set a strong database password (save this!)
5. Select region closest to your users
6. Wait for project to provision (~2 minutes)

### 2.2 Get API Keys

1. Go to **Settings → API**
2. Copy these values to your `.env`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...
```

### 2.3 Run Database Migrations

The schema files in `infra/sql/` must be run in order:

| File | Description |
|------|-------------|
| `001_initial_schema.sql` | All tables, enums, RLS policies, functions |
| `002_storage_policies.sql` | Supabase Storage bucket policies |
| `003_drop_duplicate_constraint.sql` | Fixes constraint issue |
| `004_enhanced_flag_fields.sql` | Additional flag columns |
| `005_expand_norm_hint.sql` | Increases norm_hint field size |

**Option A: Supabase Dashboard (Recommended)**
1. Go to **SQL Editor**
2. Copy/paste contents of each file in order
3. Click "Run" for each

**Option B: Using psql**
```bash
# Get connection string from Supabase Settings → Database → Connection string
export DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"

# Run all migrations in order
psql "$DATABASE_URL" -f infra/sql/001_initial_schema.sql
psql "$DATABASE_URL" -f infra/sql/002_storage_policies.sql
psql "$DATABASE_URL" -f infra/sql/003_drop_duplicate_constraint.sql
psql "$DATABASE_URL" -f infra/sql/004_enhanced_flag_fields.sql
psql "$DATABASE_URL" -f infra/sql/005_expand_norm_hint.sql
```

**What Gets Created:**
- 11 tables with proper constraints
- 12 custom enum types
- Row Level Security on all tables
- Indexes for query performance
- Trigger functions for retention/cleanup

### 2.4 Configure Storage

1. Go to **Storage**
2. Create a new bucket called `documents`
3. Set it to **Private**
4. Add policy for authenticated uploads:

```sql
CREATE POLICY "Users can upload documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents');
```

---

## Step 3: Google Cloud Setup

### 3.1 Create Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create new project: `cleverterm`
3. Note the Project ID

### 3.2 Enable APIs

Enable these APIs in **APIs & Services → Library**:

- Cloud Document AI API
- Cloud Data Loss Prevention (DLP) API

### 3.3 Create Document AI Processor

1. Go to **Document AI → Processors**
2. Click "Create Processor"
3. Select **Document OCR** (not Form Parser)
4. Choose region: `us` (recommended)
5. Name it: `cleverterm-ocr`
6. Copy the Processor ID (e.g., `62e59ab19a69245b`)

### 3.4 Create Service Account

1. Go to **IAM & Admin → Service Accounts**
2. Click "Create Service Account"
3. Name: `cleverterm-worker`
4. Grant roles:
   - Document AI API User
   - DLP User
5. Click "Done"
6. Click on the service account → Keys → Add Key → JSON
7. Save the JSON file as `credentials/google-service-account.json`

### 3.5 Update Environment

```bash
GOOGLE_PROJECT_ID=cleverterm
GOOGLE_REGION=us
GOOGLE_DOCAI_PROCESSOR_ID=62e59ab19a69245b
GOOGLE_DOCAI_LOCATION=us
GOOGLE_DLP_LOCATION=us
GOOGLE_APPLICATION_CREDENTIALS=./credentials/google-service-account.json
```

---

## Step 4: OpenAI Setup

### 4.1 Get API Key

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create new secret key
3. Copy to `.env`:

```bash
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4o
```

### 4.2 Usage Limits (Recommended)

Set spending limits at [platform.openai.com/account/limits](https://platform.openai.com/account/limits):
- Monthly limit: $50 (for development)
- Per-request timeout: 60 seconds

---

## Step 5: Redis Setup

### Local Development

```bash
# macOS
brew install redis
brew services start redis

# Verify running
redis-cli ping
# Should return: PONG
```

### Cloud (Production)

For production, use [Upstash](https://upstash.com) or Railway Redis:

```bash
REDIS_URL=rediss://default:password@endpoint.upstash.io:6379
```

---

## Step 6: Email Setup (Optional)

For transactional emails (magic links, notifications):

1. Create account at [postmarkapp.com](https://postmarkapp.com)
2. Verify your sender domain
3. Get Server API Token from **Servers → Your Server → API Tokens**

```bash
POSTMARK_SERVER_TOKEN=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
POSTMARK_FROM_EMAIL=hello@yourdomain.com
```

---

## Step 7: Build & Run

### Build Packages (Required First Time)

```bash
# Build in dependency order
pnpm --filter @cleverterm/types build
pnpm --filter @cleverterm/db build
pnpm --filter @cleverterm/ui build
```

### Start Development Servers

```bash
# Start all services
pnpm dev

# Or start individually in separate terminals:
pnpm --filter @cleverterm/web dev     # http://localhost:3000
pnpm --filter @cleverterm/api dev     # http://localhost:4000
pnpm --filter @cleverterm/worker dev  # Connects to Redis
```

### Verify Setup

1. Open http://localhost:3000
2. Sign up with email
3. Upload a test PDF
4. Check worker logs for processing

---

## Step 8: iOS App Setup (Optional)

### Requirements
- macOS with Xcode 15+
- iOS 16+ simulator or device

### Configure

1. Open `ios/Clever/Clever.xcodeproj` in Xcode

2. Edit `Services/AuthService.swift`:
```swift
private let supabaseURL = "https://xxxxx.supabase.co"
private let supabaseAnonKey = "your-anon-key"
```

3. Edit `Services/APIClient.swift`:
```swift
private let baseURL = "http://localhost:4000"  // Use your IP for device testing
```

4. Build and run (⌘+R)

---

## Troubleshooting

### Jobs Not Processing

```bash
# Check Redis connection
redis-cli ping

# Check worker logs
pnpm --filter @cleverterm/worker dev
```

### Google Cloud Errors

```bash
# Verify credentials
cat $GOOGLE_APPLICATION_CREDENTIALS | jq .project_id

# Test Document AI
curl -X POST \
  "https://us-documentai.googleapis.com/v1/projects/YOUR_PROJECT/locations/us/processors/YOUR_PROCESSOR:process" \
  -H "Authorization: Bearer $(gcloud auth print-access-token)"
```

### Database Connection Issues

```bash
# Check Supabase status
curl https://xxxxx.supabase.co/rest/v1/ \
  -H "apikey: YOUR_ANON_KEY"
```

### Type Errors After Changes

```bash
# Rebuild types package
pnpm --filter @cleverterm/types build

# Clear TypeScript cache
rm -rf node_modules/.cache
```

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side key |
| `GOOGLE_PROJECT_ID` | Yes | GCP project ID |
| `GOOGLE_DOCAI_PROCESSOR_ID` | Yes | Document AI processor |
| `GOOGLE_APPLICATION_CREDENTIALS` | Yes | Path to service account JSON |
| `OPENAI_API_KEY` | Yes | OpenAI API key |
| `OPENAI_MODEL` | No | Model to use (default: gpt-4o) |
| `REDIS_URL` | Yes | Redis connection URL |
| `POSTMARK_SERVER_TOKEN` | No | For email notifications |
| `POSTMARK_FROM_EMAIL` | No | Verified sender email |
| `JWT_SECRET` | Yes | 32+ char secret for tokens |

---

## Next Steps

- Read [CONTRIBUTING.md](../CONTRIBUTING.md) for development guidelines
- Check [docs/PROCESSING_PIPELINE.md](./PROCESSING_PIPELINE.md) for architecture details
- Join discussions on GitHub Issues
