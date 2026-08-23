# Hostel Kitchen & Midnight Kitchen

A full-stack, mobile-first food ordering system with automatic time-based mode switching.

## Features

- **Dual-Mode System**: Automatically switches between "Hostel Kitchen" (Warm UI, daytime prices) and "Midnight Kitchen" (Dark Neon UI, late-night prices) based on the `Asia/Kolkata` timezone.
- **Shared Inventory**: Stock is unified across both modes.
- **Atomic Stock Management**: Overselling is prevented via a PostgreSQL RPC function that locks the row, checks stock, and inserts the order atomically.
- **Admin Dashboard**: Full dashboard to manage menu items, stock levels, order statuses, and operating hours.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React, TypeScript, Tailwind CSS
- **State Management**: Zustand (with local storage persistence for the cart)
- **Backend & Database**: Supabase (PostgreSQL, Supabase Auth, Row Level Security)
- **Timezone Handling**: `date-fns-tz`

## Setup Instructions

### 1. Supabase Project Setup

1. Create a new project on [Supabase](https://supabase.com).
2. Go to the SQL Editor in your Supabase dashboard.
3. Copy the contents of `supabase/migrations/20260823102100_initial_schema.sql` and run it to create tables, RPCs, and RLS policies.
4. Copy the contents of `supabase/migrations/20260823102101_seed_data.sql` and run it to populate initial categories and menu items.

### 2. Admin User Creation

You need to create an admin user to access the dashboard.
1. In your Supabase dashboard, go to **Authentication** -> **Users**.
2. Click **Add user** -> **Create new user**.
3. Enter an email (e.g., `admin@hostelkitchen.com`) and a password. Make sure to auto-confirm the email if necessary.

### 3. Environment Variables

Create a `.env.local` file in the root of your project:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Running Locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

- Customer View: `/`
- Admin Dashboard: `/admin/login`

## Deployment (Vercel)

1. Push your code to a GitHub repository.
2. Go to [Vercel](https://vercel.com) and import the repository.
3. In the Environment Variables section, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy!

## Important Notes

- **Timezone**: The application's active mode is calculated on the client/server using the `Asia/Kolkata` timezone strictly, ensuring consistency regardless of the user's physical location.
- **Supabase Local**: You can also use the Supabase CLI (`npx supabase start`) to run the database locally using Docker. The migrations will run automatically.
