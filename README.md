# Miyora AI

**Intelligence-Driven Skincare** — AI-powered skin analysis platform combining face scanning, real-time weather data, and weekly tracking to deliver personalised skincare consultations.

## Architecture

```
miyora-ai/
├── frontend/          Next.js 14, TypeScript, Tailwind CSS
├── backend/           Python, FastAPI
└── supabase_setup.sql Database schema
```

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | Next.js 14, TypeScript, Tailwind  |
| Backend   | Python, FastAPI                   |
| AI        | Anthropic Claude API              |
| Face Scan | Face++ Skin Analyze API           |
| Weather   | OpenWeatherMap API                |
| Database  | Supabase (PostgreSQL)             |
| Email     | Resend                            |
| Payments  | Stripe                            |
| Hosting   | Vercel (frontend), Railway (backend) |

## Setup

### 1. Database

1. Create a [Supabase](https://supabase.com) project
2. Go to **SQL Editor** and run the contents of `supabase_setup.sql`
3. Copy your project URL and anon key

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate    # macOS/Linux
pip install -r requirements.txt

cp .env.example .env
# Fill in all values in .env
```

**Environment variables required:**

| Variable                    | Source                              |
|-----------------------------|-------------------------------------|
| `ANTHROPIC_API_KEY`         | [Anthropic Console](https://console.anthropic.com) |
| `FACEPP_API_KEY`            | [Face++ Console](https://console.faceplusplus.com) |
| `FACEPP_API_SECRET`         | Face++ Console                      |
| `OPENWEATHERMAP_API_KEY`    | [OpenWeatherMap](https://openweathermap.org/api) |
| `SUPABASE_URL`              | Supabase project settings           |
| `SUPABASE_KEY`              | Supabase project settings (anon key)|
| `RESEND_API_KEY`            | [Resend](https://resend.com)        |
| `STRIPE_SECRET_KEY`         | [Stripe Dashboard](https://dashboard.stripe.com) |
| `STRIPE_WEBHOOK_SECRET`     | Stripe webhook endpoint settings    |
| `FRONTEND_URL`              | Your frontend URL (default: http://localhost:3000) |

**Run the backend:**

```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install

cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000
# Set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

**Run the frontend:**

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### 4. Stripe Setup

1. Create products in Stripe Dashboard:
   - **Essential** — £7.99/month recurring
   - **Premium** — £14.99/month recurring
2. Copy the price IDs and update `backend/stripe_handler.py` `PRICE_MAP`
3. Set up a webhook endpoint pointing to `{BACKEND_URL}/webhook/stripe`
4. Subscribe to events: `checkout.session.completed`, `customer.subscription.deleted`

## API Endpoints

| Method | Endpoint              | Description                          |
|--------|-----------------------|--------------------------------------|
| POST   | `/diagnose`           | Initial consultation (quiz + scan)   |
| POST   | `/weekly-scan`        | Weekly scan comparison report        |
| POST   | `/create-subscription`| Create Stripe checkout session       |
| POST   | `/webhook/stripe`     | Handle Stripe webhook events         |
| GET    | `/user-history/:id`   | Fetch all user scans and reports     |
| GET    | `/health`             | Health check                         |

## User Flow

1. Landing page → "Begin Your Consultation"
2. 5-question skin profile quiz
3. AI face scan via camera (optional — skip available)
4. Enter email
5. AI synthesises quiz + scan + weather → personalised routine
6. Result displayed + emailed
7. Subscribers get weekly scan reminders every Sunday
8. Weekly report compares scans over time

## Deployment

**Frontend (Vercel):**
```bash
cd frontend
vercel --prod
```

**Backend (Railway):**
1. Connect your GitHub repo
2. Set root directory to `backend`
3. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add all environment variables

## Subscription Tiers

| Tier      | Price         | Features                                    |
|-----------|---------------|---------------------------------------------|
| Free      | £0            | One scan + basic recommendation             |
| Essential | £7.99/month   | Daily weather briefing + weekly reports      |
| Premium   | £14.99/month  | Full AI consultant + trend tracking          |
