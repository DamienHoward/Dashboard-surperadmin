import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { OrganizationStats } from '@/lib/supabase';

export function useClientStats(organizationId: string) {
    const [stats, setStats] = useState<OrganizationStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (organizationId) {
            fetchStats();
        }
    }, [organizationId]);

    async function fetchStats() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .rpc('get_organization_stats', { org_id: organizationId });

            if (!error && data) {
                setStats(data);
            }
        } catch (error) {
            console.error('Error fetching client stats:', error);
        } finally {
            setLoading(false);
        }
    }

    return { stats, loading, refresh: fetchStats };
}
