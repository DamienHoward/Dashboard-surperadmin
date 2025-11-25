import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { BetaApplication } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export function useBetaApplications() {
    const [applications, setApplications] = useState<BetaApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const { superAdmin } = useAuth();

    const fetchApplications = useCallback(async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('beta_applications')
                .select('*')
                .order('submitted_at', { ascending: false });

            if (error) throw error;
            setApplications(data || []);
        } catch (error) {
            console.error('Error fetching beta applications:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    const rejectApplication = async (id: string, reason: string) => {
        if (!superAdmin) return false;

        try {
            const { error } = await supabase
                .from('beta_applications')
                .update({
                    status: 'rejected',
                    rejection_reason: reason,
                    reviewed_at: new Date().toISOString(),
                    reviewed_by: superAdmin.id
                })
                .eq('id', id);

            if (error) throw error;
            await fetchApplications();
            return true;
        } catch (error) {
            console.error('Error rejecting application:', error);
            return false;
        }
    };

    const approveApplication = async (id: string, modules: Record<string, boolean>, durationMonths: number) => {
        if (!superAdmin) return false;

        try {
            // 1. Get Application Data
            const { data: app, error: appError } = await supabase
                .from('beta_applications')
                .select('*')
                .eq('id', id)
                .single();

            if (appError) throw appError;

            // 2. Create Organization (using RPC or direct insert? RPC is safer for logic)
            // We'll use the existing create_new_client RPC but we might need to adapt it or call it with specific params
            // Actually, let's use the RPC we updated earlier: create_new_client

            const { data: rpcData, error: rpcError } = await supabase.rpc('create_new_client', {
                p_name: app.restaurant_name,
                p_slug: app.restaurant_name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
                p_type: app.restaurant_type || 'restaurant',
                p_employee_count: app.employee_count_range || '1-5',
                p_plan: 'beta',
                p_start_date: new Date().toISOString(),
                p_duration_months: durationMonths,
                p_payment_method: 'none',
                p_contact_name: app.contact_name,
                p_contact_email: app.email,
                p_contact_phone: app.phone || '',
                p_contact_role: 'Owner', // Default
                p_admin_id: superAdmin.id,
                p_is_beta_tester: true,
                p_beta_commitments: {} // Can be updated later
            });

            if (rpcError) throw rpcError;

            const orgId = rpcData.organization_id;

            // 3. Update Application Status
            const { error: updateError } = await supabase
                .from('beta_applications')
                .update({
                    status: 'approved',
                    organization_id: orgId,
                    reviewed_at: new Date().toISOString(),
                    reviewed_by: superAdmin.id
                })
                .eq('id', id);

            if (updateError) throw updateError;

            // 4. Create Module Selection
            const { error: modulesError } = await supabase
                .from('beta_modules_selection')
                .insert({
                    organization_id: orgId,
                    selected_by: superAdmin.id,
                    ...modules
                });

            if (modulesError) throw modulesError;

            await fetchApplications();
            return true;

        } catch (error) {
            console.error('Error approving application:', error);
            return false;
        }
    };

    return {
        applications,
        loading,
        rejectApplication,
        approveApplication,
        refreshApplications: fetchApplications
    };
}
