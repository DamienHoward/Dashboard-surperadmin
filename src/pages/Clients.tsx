import { useState } from 'react';
import { useRealtimeOrganizations } from '@/hooks/useRealtimeOrganizations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Link } from 'react-router-dom';

import { useUI } from '@/contexts/UIContext';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function Clients() {
    const { organizations, loading } = useRealtimeOrganizations();
    const { setAddClientModalOpen } = useUI();
    const [search, setSearch] = useState('');
    const [planFilter, setPlanFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const filteredOrgs = organizations.filter((org) => {
        const matchesSearch = org.name.toLowerCase().includes(search.toLowerCase()) ||
            org.slug.toLowerCase().includes(search.toLowerCase());
        const matchesPlan = planFilter === 'all' || org.subscription_plan === planFilter;
        const matchesStatus = statusFilter === 'all' || org.subscription_status === statusFilter;

        return matchesSearch && matchesPlan && matchesStatus;
    });

    const getPlanBadgeVariant = (plan: string) => {
        switch (plan) {
            case 'enterprise': return 'default';
            case 'pro': return 'secondary';
            case 'starter': return 'outline';
            default: return 'outline';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Clients</h1>
                    <p className="text-gray-600">Gérer vos organisations clientes</p>
                </div>
                <Button onClick={() => setAddClientModalOpen(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Nouveau client
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Rechercher un client..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <select
                            value={planFilter}
                            onChange={(e) => setPlanFilter(e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="all">Tous les plans</option>
                            <option value="trial">Trial</option>
                            <option value="starter">Starter</option>
                            <option value="pro">Pro</option>
                            <option value="enterprise">Enterprise</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="active">Actif</option>
                            <option value="suspended">Suspendu</option>
                            <option value="cancelled">Annulé</option>
                            <option value="churned">Churné</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Clients Table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        {filteredOrgs.length} client{filteredOrgs.length > 1 ? 's' : ''}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p className="text-center py-8 text-gray-500">Chargement...</p>
                    ) : filteredOrgs.length === 0 ? (
                        <p className="text-center py-8 text-gray-500">Aucun client trouvé</p>
                    ) : (
                        <div className="space-y-3">
                            {filteredOrgs.map((org) => (
                                <Link
                                    key={org.id}
                                    to={`/clients/${org.id}`}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center space-x-4 flex-1">
                                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                            <span className="font-bold text-blue-600 text-lg">
                                                {org.name.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-900">{org.name}</p>
                                            <p className="text-sm text-gray-500">@{org.slug}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-4">
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">{formatCurrency(org.mrr)}</p>
                                            <p className="text-sm text-gray-500">par mois</p>
                                        </div>

                                        <Badge variant={getPlanBadgeVariant(org.subscription_plan)}>
                                            {org.subscription_plan.toUpperCase()}
                                        </Badge>

                                        {/* Activation Status Badge */}
                                        {(() => {
                                            const adminProfile = (org as any).profiles?.[0];
                                            if (!adminProfile) return null;

                                            if (adminProfile.is_activated) {
                                                return <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-0">Actif</Badge>;
                                            }

                                            const now = new Date();
                                            const expires = adminProfile.activation_token_expires ? new Date(adminProfile.activation_token_expires) : null;

                                            if (expires && expires < now) {
                                                return <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-0">Lien expiré</Badge>;
                                            }

                                            return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-0">En attente</Badge>;
                                        })()}

                                        <div className="text-right min-w-[100px]">
                                            <p className="text-sm text-gray-500">Créé le</p>
                                            <p className="text-sm font-medium">{formatDate(org.created_at)}</p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
