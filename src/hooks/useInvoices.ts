import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Invoice } from '@/lib/supabase';

export function useInvoices() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchInvoices = useCallback(async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('invoices')
                .select(`
                    *,
                    organizations (
                        name
                    )
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Transform data to include organization name directly if needed, 
            // but for now we'll keep the structure as returned by Supabase
            // and handle it in the component or extend the type.
            // Let's extend the type locally or cast it.
            setInvoices(data as any);
        } catch (error) {
            console.error('Error fetching invoices:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    return {
        invoices,
        loading,
        refreshInvoices: fetchInvoices
    };
}
