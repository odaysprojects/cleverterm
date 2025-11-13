# Railway Deployment Setup for Lumdeal Monorepo

Railway doesn't automatically detect multiple services from a monorepo. You need to create separate services in the Railway dashboard.

## Setup Instructions

### 1. Create Three Services in Railway

In your Railway project, create three separate services:

1. **lumdeal-web** (Frontend)
2. **lumdeal-api** (API Server)
3. **lumdeal-worker** (Background Worker)

### 2. Connect Each Service to GitHub

For each service:
1. Click on the service
2. Go to Settings → Source
3. Connect to your GitHub repository (SYFT8/lumdeal)
4. Select the `main` branch

### 3. Configure Build & Deploy Commands

#### **lumdeal-web** Service:
- **Build Command:**
  ```bash
  pnpm install --frozen-lockfile && pnpm --filter @lumdeal/types build && pnpm --filter @lumdeal/db build && pnpm --filter @lumdeal/web build
  ```
- **Start Command:**
  ```bash
  pnpm --filter @lumdeal/web start
  ```
- **Health Check Path:** `/`

#### **lumdeal-api** Service:
- **Build Command:**
  ```bash
  pnpm install --frozen-lockfile && pnpm --filter @lumdeal/types build && pnpm --filter @lumdeal/db build && pnpm --filter @lumdeal/api build
  ```
- **Start Command:**
  ```bash
  pnpm --filter @lumdeal/api start
  ```
- **Health Check Path:** `/health`
- **Port:** Set environment variable `PORT=4000`

#### **lumdeal-worker** Service:
- **Build Command:**
  ```bash
  pnpm install --frozen-lockfile && pnpm --filter @lumdeal/types build && pnpm --filter @lumdeal/db build && pnpm --filter @lumdeal/worker build
  ```
- **Start Command:**
  ```bash
  pnpm --filter @lumdeal/worker start
  ```

### 4. Add a Redis Database

1. In Railway, click "New Service"
2. Select "Database" → "Redis"
3. This will automatically set the `REDIS_URL` environment variable

### 5. Configure Environment Variables

#### All Services Need:
```env
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
# (fallback supported) SUPABASE_SERVICE_KEY=your-service-role-key
REDIS_URL=(automatically set by Railway Redis)
```

#### lumdeal-web Additionally Needs:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=https://lumdeal-api.railway.app
```

#### lumdeal-api Additionally Needs:
```env
PORT=4000 # Railway provides PORT; app reads PORT or API_PORT
NEXT_PUBLIC_APP_URL=https://lumdeal-web.railway.app
NODE_ENV=production
```

#### lumdeal-worker Additionally Needs:
```env
# Google Cloud
GOOGLE_PROJECT_ID=your-project-id
GOOGLE_DOCAI_PROCESSOR_ID=your-processor-id
GOOGLE_DOCAI_LOCATION=us
GOOGLE_DLP_LOCATION=us
GOOGLE_APPLICATION_CREDENTIALS_BASE64=base64-encoded-service-account-json

# OpenAI
OPENAI_API_KEY=your-openai-key
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_MAX_TOKENS_OUTPUT=450

# Postmark (Email)
POSTMARK_SERVER_TOKEN=your-postmark-token
POSTMARK_FROM_EMAIL=noreply@lumdeal.com
```

### 6. Set Up Google Credentials

For the worker service, you need to base64 encode your service account JSON:

```bash
# On macOS/Linux:
base64 -i service-account.json | tr -d '\n'

# Copy the output and set as GOOGLE_APPLICATION_CREDENTIALS_BASE64
```

### 7. Configure Custom Domains (Optional)

1. For the web service: Set your main domain (e.g., lumdeal.com)
2. For the API service: Set a subdomain (e.g., api.lumdeal.com)
3. Update the environment variables accordingly

## Deployment Order

Deploy in this order to avoid dependency issues:
1. Redis database (if not already created)
2. API service
3. Worker service
4. Web service

## Troubleshooting

### If builds fail:
- Check that pnpm-lock.yaml is committed and up to date
- Ensure all TypeScript packages build locally first
- Check Railway build logs for specific errors

### If services won't start:
- Verify all required environment variables are set
- Check that ports match between services
- Ensure Redis URL is correctly set

### If worker doesn't process jobs:
- Verify Redis connection
- Check Google Cloud credentials are properly encoded
- Ensure OpenAI API key is valid
