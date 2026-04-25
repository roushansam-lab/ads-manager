# MetaAds Manager — Dropshipping Command Center

Production-ready Meta Ads management tool built for dropshipping.  
Manage campaigns, scale winners, kill losers, and automate everything with rules.

---

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Meta Marketing API v20.0** — real bidirectional API calls
- **Zustand** — global state management
- **Recharts** — performance charts
- **Tailwind CSS** — UI styling

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

```env
META_APP_ID=your_app_id
META_APP_SECRET=your_app_secret
META_ACCESS_TOKEN=your_long_lived_user_access_token
META_AD_ACCOUNT_ID=act_your_account_id
META_PIXEL_ID=your_pixel_id
META_API_VERSION=v20.0
```

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Getting Your Meta API Credentials

### Step 1 — Create a Meta App
1. Go to [developers.facebook.com/apps](https://developers.facebook.com/apps/)
2. Click **Create App** → Select **Business** type
3. Copy your **App ID** and **App Secret**

### Step 2 — Generate Access Token
1. Go to [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Select your app from the dropdown
3. Click **Generate Access Token**
4. Add permissions: `ads_management`, `ads_read`, `business_management`
5. Exchange for a long-lived token (60 days) via:
   ```
   GET https://graph.facebook.com/oauth/access_token
     ?grant_type=fb_exchange_token
     &client_id=APP_ID
     &client_secret=APP_SECRET
     &fb_exchange_token=SHORT_LIVED_TOKEN
   ```

### Step 3 — Get Ad Account ID
1. Go to [Business Settings](https://business.facebook.com/settings/ad-accounts)
2. Click your ad account → copy the **Account ID**
3. Prefix with `act_` → e.g. `act_123456789`

### Step 4 — Get Pixel ID
1. Go to [Events Manager](https://business.facebook.com/events_manager)
2. Select your pixel → copy the **Pixel ID**

---

## Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Live KPIs: ROAS, spend, purchases, winners/losers alerts |
| **Campaigns** | View, create, pause/activate, delete campaigns |
| **Ad Sets** | Scale (20% rule), duplicate, pause, kill with one click |
| **Auto Rules** | Define IF/THEN rules — scale, pause, duplicate automatically |
| **Simulator** | Budget simulator with projection charts and scale ladder |
| **Demo Mode** | Toggle between demo data and your live Meta account |

---

## Demo vs Live Mode

The app starts in **Demo Mode** with realistic mock data so you can explore without connecting Meta.

To switch to live data:
1. Fill in `.env.local` with real credentials
2. Click the **Demo / Live** toggle in the top bar
3. Click **Refresh** — data now comes from your real account

---

## Auto Rules Engine

Rules evaluate every ad set's performance and take actions automatically.

**Scale rule example:**
```
IF ROAS ≥ 2.5x AND spend ≥ $50 (last 3 days)
THEN increase budget by 20%
```

**Kill rule example:**
```
IF ROAS < 1.0x AND spend ≥ $30 (last 3 days)
THEN pause ad set
```

Click **Run All Rules Now** to trigger an evaluation pass manually.  
In production, schedule this via a cron job or Vercel cron:

```ts
// vercel.json
{
  "crons": [{ "path": "/api/rules/run", "schedule": "0 6 * * *" }]
}
```

---

## Scaling Strategy (2026)

- **Andromeda AI**: Creative = targeting. Hook quality determines audience, not interest settings.
- **Scale rule**: Never raise a budget more than 20% in a 3-day window
- **Kill rule**: Pause any ad set spending 2× CPA with zero purchases
- **Horizontal scaling**: Duplicate winning ad sets rather than aggressively raising a single budget
- **Retargeting**: Exclude past buyers from prospecting campaigns

---

## Deployment (Vercel)

```bash
npm install -g vercel
vercel
```

Add environment variables in Vercel Dashboard → Project → Settings → Environment Variables.

---

## Project Structure

```
src/
├── app/                    # Next.js pages + API routes
│   ├── api/
│   │   ├── account/        # Account overview endpoint
│   │   ├── campaigns/      # Campaign CRUD
│   │   ├── adsets/         # Ad set CRUD + duplicate
│   │   ├── insights/       # Time series data
│   │   └── rules/run/      # Rule execution engine
│   ├── campaigns/
│   ├── adsets/
│   ├── rules/
│   ├── simulator/
│   └── settings/
├── components/
│   ├── ui/                 # Toast, MetricCard, StatusBadge, ConfirmDialog, Skeleton
│   ├── dashboard/          # Sidebar, Topbar, DashboardOverview
│   ├── campaigns/          # CampaignsTable
│   ├── adsets/             # AdSetsManager
│   ├── rules/              # RulesEngine
│   └── simulator/          # BudgetSimulator
├── lib/
│   ├── meta-api/           # MetaAPIClient + mock data
│   ├── store/              # Zustand global store
│   └── utils/              # Helpers, formatters
└── types/
    └── meta.ts             # All TypeScript types
```
