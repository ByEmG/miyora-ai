-- ============================================================
-- Miyora AI — Supabase Database Setup
-- Run this SQL in the Supabase SQL Editor to create all tables
-- ============================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------
-- Table: diagnostics
-- Stores initial consultation results
-- ----------------------------------------------------------
create table if not exists diagnostics (
  id              uuid primary key default uuid_generate_v4(),
  email           text not null,
  skin_type       text,
  concern         text,
  midday_feel     text,
  current_routine text,
  environment     text,
  scan_acne       text,
  scan_dark_spots text,
  scan_oiliness   text,
  scan_pores      text,
  scan_skin_tone  text,
  scan_skin_age   text,
  weather_city    text,
  weather_temp    text,
  weather_humidity text,
  weather_uv      text,
  weather_air_quality text,
  recommendation  text,
  created_at      timestamptz default now()
);

-- Index for user lookups
create index if not exists idx_diagnostics_email on diagnostics (email);

-- ----------------------------------------------------------
-- Table: weekly_reports
-- Stores weekly skin scan comparison reports
-- ----------------------------------------------------------
create table if not exists weekly_reports (
  id                    uuid primary key default uuid_generate_v4(),
  user_id               uuid not null,
  scan_results          jsonb,
  previous_scan_results jsonb,
  changes               jsonb,
  report                text,
  week_number           integer not null,
  created_at            timestamptz default now()
);

-- Index for user lookups and ordering
create index if not exists idx_weekly_reports_user on weekly_reports (user_id);
create index if not exists idx_weekly_reports_created on weekly_reports (created_at desc);

-- ----------------------------------------------------------
-- Table: subscriptions
-- Stores Stripe subscription information
-- ----------------------------------------------------------
create table if not exists subscriptions (
  id                 uuid primary key default uuid_generate_v4(),
  email              text not null unique,
  stripe_customer_id text,
  tier               text not null default 'free' check (tier in ('free', 'essential', 'premium')),
  status             text not null default 'active' check (status in ('active', 'cancelled')),
  created_at         timestamptz default now()
);

-- Index for email lookups
create index if not exists idx_subscriptions_email on subscriptions (email);
create index if not exists idx_subscriptions_stripe on subscriptions (stripe_customer_id);

-- ----------------------------------------------------------
-- Row Level Security (RLS) Policies
-- Enable RLS for production security
-- ----------------------------------------------------------

alter table diagnostics enable row level security;
alter table weekly_reports enable row level security;
alter table subscriptions enable row level security;

-- Allow service role full access (backend uses service key)
create policy "Service role access diagnostics"
  on diagnostics for all
  using (true)
  with check (true);

create policy "Service role access weekly_reports"
  on weekly_reports for all
  using (true)
  with check (true);

create policy "Service role access subscriptions"
  on subscriptions for all
  using (true)
  with check (true);

-- ----------------------------------------------------------
-- Optional: Scheduled function for weekly scan reminders
-- This would be set up as a Supabase Edge Function + cron
-- ----------------------------------------------------------

-- Example cron job (set up in Supabase Dashboard > Edge Functions):
-- Schedule: Every Sunday at 9:00 AM UTC
-- Function: sends push notification / email reminder to active subscribers
