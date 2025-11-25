import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface SuperAdmin {
    id: string;
    email: string;
    full_name: string;
    role: 'super_admin' | 'support' | 'billing';
    permissions: Record<string, boolean>;
    avatar_url?: string;
    created_at: string;
    last_login?: string;
}

export interface Organization {
    id: string;
    name: string;
    slug: string;
    subscription_plan: 'trial' | 'starter' | 'pro' | 'enterprise';
    subscription_status: 'active' | 'suspended' | 'cancelled' | 'churned';
    trial_end_date?: string;
    mrr: number;
    billing_email?: string;
    billing_address?: Record<string, any>;
    payment_method?: string;
    stripe_customer_id?: string;
    created_at: string;
    onboarded_at?: string;
    churned_at?: string;
    last_activity?: string;
    // New fields from migration
    type?: string;
    employee_count_range?: string;
    subscription_start_date?: string;
    subscription_end_date?: string;
    contract_duration_months?: number;
    created_by_admin_id?: string;
    // Beta fields
    is_beta_tester?: boolean;
    beta_end_date?: string;
    beta_commitments?: Record<string, boolean>;
    beta_application_id?: string;
    setup_completed?: boolean;
    setup_completed_at?: string;
}

export interface Profile {
    id: string;
    email: string;
    full_name: string;
    role: string;
    phone?: string;
    job_title?: string;
    organization_id: string;
    activation_token?: string;
    activation_token_expires?: string;
    is_activated: boolean;
    created_at: string;
}

export interface OrganizationStats {
    active_users: number;
    total_todos: number;
    completed_todos: number;
    ai_videos_used: number;
    last_activity: string;
}

export interface SubscriptionFeature {
    id: string;
    plan: string;
    feature_key: string;
    feature_value: Record<string, any>;
    description?: string;
}

export interface OrganizationFeature {
    id: string;
    organization_id: string;
    feature_key: string;
    is_enabled: boolean;
    custom_limit?: Record<string, any>;
    notes?: string;
    updated_at: string;
    updated_by?: string;
}

export interface Invoice {
    id: string;
    organization_id: string;
    invoice_number: string;
    amount: number;
    status: 'pending' | 'paid' | 'overdue' | 'cancelled';
    due_date: string;
    paid_at?: string;
    stripe_invoice_id?: string;
    pdf_url?: string;
    notes?: string;
    created_at: string;
}

export interface SubscriptionHistory {
    id: string;
    organization_id: string;
    previous_plan?: string;
    new_plan: string;
    previous_status?: string;
    new_status: string;
    change_reason?: string;
    mrr_change?: number;
    changed_by?: string;
    changed_at: string;
}

export interface AuditLog {
    id: string;
    super_admin_id?: string;
    organization_id?: string;
    action: string;
    entity_type?: string;
    entity_id?: string;
    details?: Record<string, any>;
    ip_address?: string;
    created_at: string;
}

export interface BetaApplication {
    id: string;
    restaurant_name: string;
    contact_name: string;
    email: string;
    phone?: string;
    city?: string;
    restaurant_type?: string;
    employee_count_range?: string;
    why_beta?: string;
    current_tools?: string;
    source?: 'website' | 'outreach' | 'referral' | 'social';
    referral_code?: string;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    submitted_at: string;
    reviewed_at?: string;
    reviewed_by?: string;
    rejection_reason?: string;
    organization_id?: string;
    created_at: string;
}

export interface BetaModulesSelection {
    id: string;
    organization_id: string;
    module_todo: boolean;
    module_skills: boolean;
    module_recipes: boolean;
    module_audit: boolean;
    module_mystery_client: boolean;
    module_briefing: boolean;
    module_eos: boolean;
    module_cash_register: boolean;
    module_operations_manual: boolean;
    module_equipment: boolean;
    module_ai_video: boolean;
    module_planning_integration: boolean;
    module_gamification: boolean;
    selected_by?: string;
    selected_at: string;
    notes?: string;
}
