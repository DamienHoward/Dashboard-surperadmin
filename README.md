# Staff Meal Super Admin

Multi-tenant SaaS admin dashboard for managing Staff Meal client organizations, subscriptions, billing, and features.

## 🚀 Features

- 🔐 **Secure Authentication** - Separate super-admin authentication with RLS
- 📊 **Real-time Dashboard** - MRR, conversion rates, churn metrics
- 👥 **Client Management** - View and manage all organizations
- 💰 **Subscription Management** - Handle plans (trial, starter, pro, enterprise)
- 🎛️ **Feature Toggles** - Per-client feature overrides
- 📝 **Audit Logging** - Complete action history
- 🔄 **Real-time Updates** - Supabase subscriptions for live data

## 📋 Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- Supabase CLI (optional, for local development)

## 🛠️ Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_URL=https://admin.staffmeal.com
VITE_CLIENT_APP_URL=https://app.staffmeal.com
```

### 3. Setup Supabase Database

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Open `supabase-schema.sql`
4. **IMPORTANT**: Update the first super-admin email on line 18:
   ```sql
   INSERT INTO super_admins (email, full_name, role) 
   VALUES ('your-email@staffmeal.com', 'Your Name', 'super_admin')
   ```
5. Execute the entire SQL script

This will create:
- All required tables
- Row Level Security policies
- Utility functions
- Your first super-admin account

### 4. Create Super-Admin User in Supabase Auth

1. Go to **Authentication** → **Users** in Supabase dashboard
2. Click **Add user** → **Create new user**
3. Use the **same email** you put in the SQL script
4. Set a password
5. Click **Create user**

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173` and login with your super-admin credentials.

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/          # Sidebar, TopBar, ProtectedRoute
│   ├── dashboard/       # Dashboard components (future)
│   ├── clients/         # Client management components (future)
│   └── ui/              # shadcn/ui components
├── hooks/
│   ├── useAuth.ts       # Authentication hook
│   ├── useKPIs.ts       # Dashboard metrics
│   ├── useRealtimeOrganizations.ts
│   └── useClientStats.ts
├── lib/
│   ├── supabase.ts      # Supabase client & types
│   └── utils.ts         # Utility functions
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Clients.tsx
│   └── ClientDetails.tsx
└── types/               # TypeScript types
```

## 🔒 Security

- **Row Level Security (RLS)** enabled on all tables
- Super-admins can only access their own profile
- Regular users cannot access super-admin tables
- All admin actions are logged in `audit_logs`
- `is_super_admin()` function uses `SECURITY DEFINER`

## 📊 Database Schema

### Main Tables

- `super_admins` - Admin users
- `organizations` - Client organizations (enhanced with subscription fields)
- `subscription_features` - Default features per plan
- `organization_features` - Per-client feature overrides
- `invoices` - Billing invoices
- `subscription_history` - Plan change history
- `audit_logs` - All admin actions

### Utility Functions

- `get_organization_stats(org_id)` - Calculate client usage stats
- `change_subscription_plan()` - Change client plan with history
- `toggle_organization_feature()` - Override client features
- `generate_invoice_number()` - Auto-generate invoice IDs

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel/Netlify

1. Connect your Git repository
2. Set environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_URL`
   - `VITE_CLIENT_APP_URL`
3. Build command: `npm run build`
4. Output directory: `dist`

## 📝 Usage

### Login

1. Navigate to `/login`
2. Enter your super-admin email and password
3. You'll be redirected to the dashboard

### Dashboard

- View MRR, active clients, conversion rate, churn rate
- See recent clients
- Real-time updates

### Clients

- View all organizations
- Filter by plan and status
- Search by name or slug
- Click to view details

### Client Details

- View organization information
- See billing details
- Check usage statistics
- Manage subscription (future)
- Toggle features (future)

## 🛣️ Roadmap

- [ ] Billing page with invoice management
- [ ] Analytics page with charts
- [ ] Feature toggle UI
- [ ] Plan change modal
- [ ] Subscription history view
- [ ] Audit log viewer
- [ ] Email notifications
- [ ] Stripe integration
- [ ] Export to CSV

## 📄 License

Proprietary - Staff Meal

## 🤝 Support

For support, contact your development team.
