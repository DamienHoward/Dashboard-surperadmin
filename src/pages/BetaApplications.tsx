import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserPlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatRelativeTime } from '@/lib/date-utils';
import BetaApplicationModal from '@/components/beta/BetaApplicationModal';
import InviteBetaTesterModal from '@/components/beta/InviteBetaTesterModal';
import type { BetaApplication } from '@/lib/supabase';

export default function BetaApplications() {
    const [applications, setApplications] = useState<BetaApplication[]>([]);
    const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
    const [loading, setLoading] = useState(true);
    const [selectedApplication, setSelectedApplication] = useState<BetaApplication | null>(null);
    const [showInviteModal, setShowInviteModal] = useState(false);

    useEffect(() => {
        fetchApplications();

        // Realtime pour nouvelles candidatures
        const channel = supabase
            .channel('beta_applications')
            .on('postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'beta_applications' },
                (_payload) => {
                    // Notification sonore + toast
                    new Audio('/notification.mp3').play().catch(() => { }); // Catch error if user hasn't interacted
                    toast.success('Nouvelle candidature beta reçue !');
                    fetchApplications();
                }
            )
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [filter]);

    async function fetchApplications() {
        setLoading(true);
        try {
            let query = supabase
                .from('beta_applications')
                .select('*')
                .order('submitted_at', { ascending: false });

            if (filter !== 'all') {
                query = query.eq('status', filter);
            }

            const { data, error } = await query;
            if (error) throw error;
            setApplications(data || []);
        } catch (error) {
            console.error('Error fetching applications:', error);
            toast.error('Erreur lors du chargement des candidatures');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Candidatures Beta Testeurs</h1>
                    <p className="text-slate-500">Gérez les demandes d'accès au programme beta</p>
                </div>
                <Button
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => setShowInviteModal(true)}
                >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Inviter un beta testeur
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold">{applications.filter(a => a.status === 'pending').length}</div>
                        <p className="text-sm text-slate-500">En attente</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-green-600">{applications.filter(a => a.status === 'approved').length}</div>
                        <p className="text-sm text-slate-500">Approuvées</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-red-600">{applications.filter(a => a.status === 'rejected').length}</div>
                        <p className="text-sm text-slate-500">Refusées</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold">{applications.length}</div>
                        <p className="text-sm text-slate-500">Total</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filtres */}
            <div className="flex space-x-2">
                {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-4 py-2 rounded-lg font-medium transition ${filter === status
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                    >
                        {status === 'pending' && '⏳ En attente'}
                        {status === 'approved' && '✅ Approuvées'}
                        {status === 'rejected' && '❌ Refusées'}
                        {status === 'all' && '📋 Toutes'}
                    </button>
                ))}
            </div>

            {/* Table des candidatures */}
            <Card>
                <CardContent className="p-0">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b">
                            <tr>
                                <th className="text-left p-4 font-semibold text-slate-600">Restaurant</th>
                                <th className="text-left p-4 font-semibold text-slate-600">Contact</th>
                                <th className="text-left p-4 font-semibold text-slate-600">Type</th>
                                <th className="text-left p-4 font-semibold text-slate-600">Employés</th>
                                <th className="text-left p-4 font-semibold text-slate-600">Soumis</th>
                                <th className="text-left p-4 font-semibold text-slate-600">Statut</th>
                                <th className="text-left p-4 font-semibold text-slate-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="text-center p-8 text-slate-500">
                                        <div className="flex justify-center items-center">
                                            <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                            Chargement...
                                        </div>
                                    </td>
                                </tr>
                            ) : applications.length === 0 ? (
                                <tr><td colSpan={7} className="text-center p-8 text-slate-500">Aucune candidature</td></tr>
                            ) : (
                                applications.map((app) => (
                                    <tr key={app.id} className="border-b hover:bg-slate-50 transition">
                                        <td className="p-4">
                                            <div className="font-semibold text-slate-900">{app.restaurant_name}</div>
                                            <div className="text-sm text-slate-500">{app.city}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="text-slate-900">{app.contact_name}</div>
                                            <div className="text-sm text-slate-500">{app.email}</div>
                                            {app.phone && <div className="text-xs text-slate-400">{app.phone}</div>}
                                        </td>
                                        <td className="p-4">
                                            <Badge variant="outline">{app.restaurant_type}</Badge>
                                        </td>
                                        <td className="p-4 text-slate-700">{app.employee_count_range}</td>
                                        <td className="p-4">
                                            <div className="text-sm text-slate-600">{formatRelativeTime(app.submitted_at)}</div>
                                        </td>
                                        <td className="p-4">
                                            <Badge variant={
                                                app.status === 'pending' ? 'default' :
                                                    app.status === 'approved' ? 'default' : 'destructive' // Shadcn badge variants are limited, using default/destructive
                                            } className={
                                                app.status === 'approved' ? 'bg-green-600 hover:bg-green-700' : ''
                                            }>
                                                {app.status === 'pending' && '⏳ En attente'}
                                                {app.status === 'approved' && '✅ Approuvée'}
                                                {app.status === 'rejected' && '❌ Refusée'}
                                            </Badge>
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => setSelectedApplication(app)}
                                                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                            >
                                                Voir détails →
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </CardContent>
            </Card>

            {selectedApplication && (
                <BetaApplicationModal
                    application={selectedApplication}
                    onClose={() => setSelectedApplication(null)}
                    onUpdate={fetchApplications}
                />
            )}

            {showInviteModal && (
                <InviteBetaTesterModal
                    onClose={() => setShowInviteModal(false)}
                    onSuccess={fetchApplications}
                />
            )}
        </div>
    );
}
