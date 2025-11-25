import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Organization } from '@/lib/supabase';

export function useRealtimeOrganizations() {
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrganizations();

        // Subscribe aux changements temps réel
        const channel = supabase
            .channel('organizations-realtime')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'organizations'
                },
                (payload) => {
                    console.log('Organization changed:', payload);
                    fetchOrganizations(); // Re-fetch
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    async function fetchOrganizations() {
        setLoading(true);
        const { data, error } = await supabase
            .from('organizations')
            .select('*, profiles(is_activated, activation_token_expires)')
            .eq('profiles.role', 'admin')
            .order('created_at', { ascending: false });

        if (!error && data) {
            // Transform data to include activation info in a cleaner way if needed
            // For now, we'll just cast it or let it be flexible
            setOrganizations(data as any);
        }
        setLoading(false);
    }

    return { organizations, loading, refresh: fetchOrganizations };
}
