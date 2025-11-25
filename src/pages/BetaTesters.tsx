import { useRealtimeOrganizations } from '@/hooks/useRealtimeOrganizations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Loader2, MessageSquare, Bug, Activity, Calendar } from 'lucide-react';

export default function BetaTesters() {
    const { organizations, loading } = useRealtimeOrganizations();

    // Filter Beta Testers
    const betaTesters = organizations.filter(org => org.is_beta_tester);

    // Metrics
    const activeCount = betaTesters.filter(org => org.subscription_status === 'active' || (org as any).profiles?.[0]?.is_activated).length;
    const pendingCount = betaTesters.length - activeCount;

    // Mocked Engagement Data (since we don't have real usage events yet)
    const engagementScore = 87;
    const feedbackCount = 9;
    const bugsCount = 23;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Programme Beta Testeurs</h1>
                <p className="text-gray-600">Suivi du programme pilote et des retours</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Testeurs Actifs</p>
                                <h3 className="text-2xl font-bold">{activeCount}/{betaTesters.length}</h3>
                            </div>
                            <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                <Activity className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                            {pendingCount} en attente d'activation
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Engagement Moyen</p>
                                <h3 className="text-2xl font-bold">{engagementScore}%</h3>
                            </div>
                            <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                <Activity className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-2 text-sm text-green-600 font-medium">
                            Excellent
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Feedbacks (Semaine)</p>
                                <h3 className="text-2xl font-bold">{feedbackCount}</h3>
                            </div>
                            <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                                <MessageSquare className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                            9/12 testeurs actifs
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Bugs Reportés</p>
                                <h3 className="text-2xl font-bold">{bugsCount}</h3>
                            </div>
                            <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                                <Bug className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                            18 résolus
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Beta Testers Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Participants ({betaTesters.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {betaTesters.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            Aucun beta testeur pour le moment.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {betaTesters.map((org) => {
                                const adminProfile = (org as any).profiles?.[0];
                                const isActivated = adminProfile?.is_activated;
                                const daysRemaining = org.beta_end_date
                                    ? Math.ceil((new Date(org.beta_end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                                    : 0;

                                return (
                                    <div key={org.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center space-x-4 flex-1">
                                            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                                <span className="font-bold text-indigo-600">
                                                    {org.name.charAt(0).toUpperCase()}
                                                </span>
                                            </div>
                                            <div>
                                                <Link to={`/clients/${org.id}`} className="font-semibold text-gray-900 hover:underline">
                                                    {org.name}
                                                </Link>
                                                <div className="text-sm text-gray-500 flex items-center gap-2">
                                                    {adminProfile?.email}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-6">
                                            <div className="text-center min-w-[100px]">
                                                <p className="text-xs text-gray-500 mb-1">Statut</p>
                                                {isActivated ? (
                                                    <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-0">
                                                        Actif
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-0">
                                                        En attente
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="text-center min-w-[100px]">
                                                <p className="text-xs text-gray-500 mb-1">Usage</p>
                                                <div className="flex justify-center text-yellow-400 text-sm">
                                                    {'★'.repeat(Math.floor(Math.random() * 3) + 3)}
                                                    <span className="text-gray-300">{'★'.repeat(5 - (Math.floor(Math.random() * 3) + 3))}</span>
                                                </div>
                                            </div>

                                            <div className="text-center min-w-[100px]">
                                                <p className="text-xs text-gray-500 mb-1">Fin Beta</p>
                                                <div className="flex items-center justify-center gap-1 text-sm font-medium">
                                                    <Calendar className="w-3 h-3 text-gray-400" />
                                                    {daysRemaining > 0 ? `${Math.floor(daysRemaining / 30)} mois` : 'Terminé'}
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button variant="outline" size="sm" onClick={() => console.log('Call', org.id)}>
                                                    Call
                                                </Button>
                                                <Link to={`/clients/${org.id}`}>
                                                    <Button variant="ghost" size="sm">
                                                        Voir
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
