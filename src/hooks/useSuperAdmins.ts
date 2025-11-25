import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { SuperAdmin } from '@/lib/supabase';

export function useSuperAdmins() {
    const [admins, setAdmins] = useState<SuperAdmin[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAdmins = useCallback(async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('super_admins')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setAdmins(data || []);
        } catch (error) {
            console.error('Error fetching super admins:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAdmins();
    }, [fetchAdmins]);

    return {
        admins,
        loading,
        refreshAdmins: fetchAdmins
    };
}
