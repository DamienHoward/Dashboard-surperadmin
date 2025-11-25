import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface KPIs {
    totalMRR: number;
    mrrGrowth: number;
    activeClients: number;
    trialClients: number;
    conversionRate: number;
    churnRate: number;
}

export function useKPIs() {
    const [kpis, setKpis] = useState<KPIs | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchKPIs();

        // Refresh toutes les 30 secondes
        const interval = setInterval(fetchKPIs, 30000);
        return () => clearInterval(interval);
    }, []);

    async function fetchKPIs() {
        try {
            // Total MRR
            const { data: orgs } = await supabase
                .from('organizations')
                .select('mrr, subscription_status, subscription_plan, created_at')
                .in('subscription_status', ['active', 'suspended']);

            if (!orgs) return;

            const totalMRR = orgs.reduce((sum, org) => sum + (org.mrr || 0), 0);
            const activeClients = orgs.filter(o => o.subscription_status === 'active').length;
            const trialClients = orgs.filter(o => o.subscription_plan === 'trial').length;

            // MRR growth (vs mois dernier - simplifié)
            const lastMonth = new Date();
            lastMonth.setMonth(lastMonth.getMonth() - 1);
            const recentOrgs = orgs.filter(o => new Date(o.created_at) > lastMonth);
            const mrrGrowth = recentOrgs.reduce((sum, org) => sum + (org.mrr || 0), 0);
            const mrrGrowthPercent = totalMRR > 0 ? (mrrGrowth / totalMRR) * 100 : 0;

            // Conversion rate (simplifié)
            const { data: history } = await supabase
                .from('subscription_history')
                .select('*')
                .eq('previous_plan', 'trial')
                .neq('new_plan', 'trial');

            const conversions = history?.length || 0;
            const conversionRate = trialClients > 0 ? (conversions / (trialClients + conversions)) * 100 : 0;

            // Churn rate (simplifié)
            const { data: churned } = await supabase
                .from('organizations')
                .select('*')
                .eq('subscription_status', 'churned');

            const churnRate = orgs.length > 0 ? ((churned?.length || 0) / orgs.length) * 100 : 0;

            setKpis({
                totalMRR,
                mrrGrowth: mrrGrowthPercent,
                activeClients,
                trialClients,
                conversionRate,
                churnRate
            });
        } catch (error) {
            console.error('Error fetching KPIs:', error);
        } finally {
            setLoading(false);
        }
    }

    return { kpis, loading, refresh: fetchKPIs };
}
