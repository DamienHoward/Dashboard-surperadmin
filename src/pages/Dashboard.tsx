import { useKPIs } from '@/hooks/useKPIs';
import { KPICard } from '@/components/dashboard/KPICard';
import { MRRChart } from '@/components/dashboard/MRRChart';
import { RecentClients } from '@/components/dashboard/RecentClients';
import { AIInsights } from '@/components/dashboard/AIInsights';
import { Users, DollarSign, Target, Activity } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Dashboard() {
    const { kpis, loading: kpisLoading } = useKPIs();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">Vue d'ensemble de votre activité et performances.</p>
            </div>

            {/* KPIs */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KPICard
                    title="MRR Total"
                    value={formatCurrency(kpis?.totalMRR || 0)}
                    change={kpis?.mrrGrowth}
                    changeLabel="vs mois dernier"
                    icon={DollarSign}
                    trend={kpis?.mrrGrowth && kpis.mrrGrowth > 0 ? 'up' : 'down'}
                    loading={kpisLoading}
                    chartData={[40, 30, 45, 50, 65, 60, 70, 85]} // Mock sparkline
                />
                <KPICard
                    title="Clients Actifs"
                    value={kpis?.activeClients || 0}
                    change={12}
                    changeLabel="nouveaux ce mois"
                    icon={Users}
                    trend="up"
                    loading={kpisLoading}
                    chartData={[20, 25, 30, 28, 35, 40, 42, 45]}
                />
                <KPICard
                    title="Taux Conversion"
                    value={formatPercent(kpis?.conversionRate || 0)}
                    change={-2.5}
                    changeLabel="vs mois dernier"
                    icon={Target}
                    trend="down"
                    loading={kpisLoading}
                    chartData={[65, 60, 62, 58, 55, 50, 48, 45]}
                />
                <KPICard
                    title="Churn Rate"
                    value={formatPercent(kpis?.churnRate || 0)}
                    change={0.5}
                    changeLabel="vs mois dernier"
                    icon={Activity}
                    trend="neutral" // Churn up is bad, but let's keep neutral for small change
                    loading={kpisLoading}
                    chartData={[2, 2.5, 2, 1.8, 2.2, 2.5, 2.8, 3]}
                />
            </div>

            {/* Charts & Tables */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <MRRChart />
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Clients Récents</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <RecentClients />
                    </CardContent>
                </Card>
            </div>

            {/* AI Insights */}
            <div className="grid gap-4 md:grid-cols-1">
                <AIInsights />
            </div>
        </div>
    );
}

