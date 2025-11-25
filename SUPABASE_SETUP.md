# Supabase Setup Guide

Complete step-by-step guide to configure your Supabase project for the Staff Meal Super Admin platform.

## Prerequisites

- Supabase account (https://supabase.com)
- Existing Supabase project or create a new one

## Step 1: Create/Access Your Supabase Project

1. Go to https://supabase.com/dashboard
2. Either:
   - Click **New Project** to create a new project
   - Or select your existing Staff Meal project

3. Note down your project details:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon/Public Key**: Found in Settings → API

## Step 2: Verify Existing Tables

Before running the schema, verify you have the following tables (from your main Staff Meal app):

- `profiles` - User profiles
- `organizations` - Client organizations
- `todos` - Tasks
- `recipes` - Recipes (with `is_ai_generated` field)

If you don't have these tables, you'll need to create them first or adjust the SQL schema.

## Step 3: Prepare the SQL Schema

1. Open `supabase-schema.sql` in your code editor
2. **CRITICAL**: Update line 18 with your email address:

```sql
INSERT INTO super_admins (email, full_name, role) 
VALUES ('your-email@staffmeal.com', 'Your Name', 'super_admin')
```

Replace:
- `your-email@staffmeal.com` → Your actual email
- `Your Name` → Your full name

## Step 4: Execute the SQL Schema

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `supabase-schema.sql`
4. Paste into the SQL Editor
5. Click **Run** (or press Cmd/Ctrl + Enter)

You should see: ✅ Success. No rows returned

## Step 5: Verify Tables Created

Go to **Table Editor** and verify these new tables exist:

- ✅ `super_admins`
- ✅ `subscription_features`
- ✅ `organization_features`
- ✅ `invoices`
- ✅ `subscription_history`
- ✅ `audit_logs`

Also verify `organizations` table has new columns:
- `subscription_plan`
- `subscription_status`
- `mrr`
- `billing_email`
- etc.

## Step 6: Create Super-Admin Auth User

**IMPORTANT**: The super-admin must exist in BOTH `super_admins` table AND Supabase Auth.

1. Go to **Authentication** → **Users**
2. Click **Add user** → **Create new user**
3. Fill in:
   - **Email**: Use the **EXACT same email** from Step 3
   - **Password**: Create a secure password (you'll use this to login)
   - **Auto Confirm User**: ✅ Check this box
4. Click **Create user**

## Step 7: Test RLS Policies

1. Go to **SQL Editor**
2. Run this test query:

```sql
-- Test: Check if super-admin was created
SELECT * FROM super_admins;
```

You should see your super-admin record.

3. Test the helper function:

```sql
-- Test: Check if is_super_admin function works
SELECT is_super_admin('your-email@staffmeal.com');
```

Should return `true`.

## Step 8: Get API Credentials

1. Go to **Settings** → **API**
2. Copy these values:

```
Project URL: https://xxxxx.supabase.co
anon/public key: eyJhbGc...
```

3. Add to your `.env` file:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

## Step 9: Configure Authentication Settings (Optional)

1. Go to **Authentication** → **Providers**
2. Configure **Email** provider:
   - ✅ Enable Email provider
   - ✅ Confirm email: Disable (for easier testing)
   - ✅ Secure email change: Enable

3. Go to **Authentication** → **URL Configuration**
   - Site URL: `https://admin.staffmeal.com` (or your domain)
   - Redirect URLs: Add `http://localhost:5173` for development

## Step 10: Test the Application

1. Start your dev server:
```bash
npm run dev
```

2. Navigate to `http://localhost:5173/login`

3. Login with:
   - Email: The email you created in Step 6
   - Password: The password you set in Step 6

4. You should be redirected to `/dashboard`

## Troubleshooting

### "Accès refusé : compte non autorisé"

**Problem**: Email exists in Auth but not in `super_admins` table.

**Solution**: 
1. Go to SQL Editor
2. Run:
```sql
INSERT INTO super_admins (email, full_name, role) 
VALUES ('your-email@staffmeal.com', 'Your Name', 'super_admin');
```

### "Invalid login credentials"

**Problem**: Wrong password or user doesn't exist in Auth.

**Solution**:
1. Go to Authentication → Users
2. Find your user
3. Click **...** → **Reset Password**
4. Or create a new user

### "Missing Supabase environment variables"

**Problem**: `.env` file not configured.

**Solution**:
1. Copy `.env.example` to `.env`
2. Fill in your Supabase URL and anon key

### RLS Policies Not Working

**Problem**: Can't see organizations or other data.

**Solution**:
1. Verify RLS is enabled on tables
2. Check policies exist:
```sql
SELECT * FROM pg_policies WHERE tablename = 'organizations';
```
3. Re-run the RLS section of `supabase-schema.sql`

### Function Errors

**Problem**: `get_organization_stats` or other functions fail.

**Solution**:
1. Verify the function exists:
```sql
SELECT * FROM pg_proc WHERE proname = 'get_organization_stats';
```
2. Re-run the functions section of the SQL schema

## Advanced: Adding More Super-Admins

To add additional super-admin users:

1. Create user in Auth (Authentication → Users)
2. Add to `super_admins` table:

```sql
INSERT INTO super_admins (email, full_name, role) 
VALUES ('admin2@staffmeal.com', 'Admin Name', 'super_admin');
```

Roles available:
- `super_admin` - Full access
- `support` - Support access
- `billing` - Billing access

## Security Checklist

- ✅ RLS enabled on all tables
- ✅ Super-admin emails verified
- ✅ `is_super_admin()` function uses SECURITY DEFINER
- ✅ Regular users cannot access `super_admins` table
- ✅ All admin actions logged in `audit_logs`
- ✅ Environment variables not committed to Git

## Next Steps

Once setup is complete:

1. ✅ Test login flow
2. ✅ Verify dashboard loads
3. ✅ Check organizations list
4. ✅ Test client details page
5. 🚀 Deploy to production

## Support

If you encounter issues:

1. Check Supabase logs: **Logs** → **Postgres Logs**
2. Check browser console for errors
3. Verify all environment variables are set
4. Review this guide step-by-step

---

**Last Updated**: 2024-11-24
