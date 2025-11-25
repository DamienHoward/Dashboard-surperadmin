import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, type Organization, type Profile, type SubscriptionHistory } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ManageFeaturesModal } from '@/components/features/ManageFeaturesModal';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, Mail, Phone, Edit, ExternalLink, AlertTriangle, CheckCircle2, Clock, Zap } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { sendClientActivationEmail } from '@/lib/email';
import { toast } from 'sonner';

export default function ClientDetails() {
    const { id } = useParams<{ id: string }>();
    const [org, setOrg] = useState<Organization | null>(null);
    const [contact, setContact] = useState<Profile | null>(null);
    const [history, setHistory] = useState<SubscriptionHistory[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) fetchClientDetails(id);
    }, [id]);

    async function fetchClientDetails(clientId: string) {
        setLoading(true);
        try {
            // 1. Fetch Organization
            const { data: orgData, error: orgError } = await supabase
                .from('organizations')
                .select('*')
                .eq('id', clientId)
                .single();

            if (orgError) throw orgError;
            setOrg(orgData);

            // 2. Fetch Contact (Admin Profile)
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('organization_id', clientId)
                .eq('role', 'admin')
                .order('created_at', { ascending: true }) // Get the first admin created
                .limit(1)
                .single();

            if (profileData) setContact(profileData);

            // 3. Fetch History
            const { data: historyData } = await supabase
                .from('subscription_history')
                .select('*')
                .eq('organization_id', clientId)
                .order('changed_at', { ascending: false });

            if (historyData) setHistory(historyData);

        } catch (error) {
            console.error('Error fetching client details:', error);
        } finally {
            setLoading(false);
        }
    }

    const getActivationStatus = () => {
        if (!org || !contact) return { status: 'unknown', label: 'Inconnu', color: 'bg-gray-100 text-gray-800' };

        if (contact.is_activated) {
            return { status: 'active', label: 'Actif', color: 'bg-green-100 text-green-800', icon: CheckCircle2 };
        }

        const now = new Date();
        const expires = contact.activation_token_expires ? new Date(contact.activation_token_expires) : null;

        if (expires && expires < now) {
            return { status: 'expired', label: 'Lien expiré', color: 'bg-red-100 text-red-800', icon: AlertTriangle };
        }

        return { status: 'pending', label: 'En attente', color: 'bg-yellow-100 text-yellow-800', icon: Clock };
    };

    const handleResendLink = async () => {
        if (!contact || !org) return;

        try {
            const activationLink = `${window.location.origin}/auth/activate?token=${contact.activation_token}&email=${contact.email}`;

            await sendClientActivationEmail({
                to: contact.email,
                name: contact.full_name || 'Client',
                restaurant: org.name,
                activationLink
            });

            toast.success(`Lien d'activation renvoyé à ${contact.email}`);
        } catch (error: any) {
            console.error('Error resending link:', error);
            toast.error(`Erreur: ${error.message || "Échec de l'envoi"}`);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!org) {
        return <div className="text-center py-12">Client introuvable</div>;
    }

    const activation = getActivationStatus();
    const ActivationIcon = activation.icon || Clock;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <Link to="/clients" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 mb-2">
                        <ArrowLeft className="h-4 w-4" /> Retour aux clients
                    </Link>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold">{org.name}</h1>
                        <Badge variant="outline" className="text-base px-3 py-1">
                            {org.subscription_plan.toUpperCase()} - {formatCurrency(org.mrr)}/mois
                        </Badge>
                        <Badge className={`${activation.color} border-0`}>
                            {activation.label}
                        </Badge>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={handleResendLink}>
                        <Mail className="h-4 w-4 mr-2" />
                        Renvoyer lien
                    </Button>
                    <Button variant="outline">
                        <Phone className="h-4 w-4 mr-2" />
                        Appeler
                    </Button>
                    <Button>
                        <Edit className="h-4 w-4 mr-2" />
                        Modifier
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* LEFT COLUMN */}
                <div className="lg:col-span-2 space-y-6">

                    {/* INFORMATIONS */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                📋 Informations
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Type d'établissement</p>
                                <p className="font-medium">{org.type || 'Non spécifié'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Taille</p>
                                <p className="font-medium">{org.employee_count_range || 'Non spécifié'} employés</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Slug (URL)</p>
                                <p className="font-medium flex items-center gap-1">
                                    {org.slug}
                                    <ExternalLink className="h-3 w-3 text-muted-foreground cursor-pointer" />
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Créé le</p>
                                <p className="font-medium">{formatDate(org.created_at)}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* CONTACT */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                👤 Contact Principal
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            {contact ? (
                                <>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Nom complet</p>
                                        <p className="font-medium">{contact.full_name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Fonction</p>
                                        <p className="font-medium">{contact.job_title || 'Non spécifié'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Email</p>
                                        <p className="font-medium">{contact.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Téléphone</p>
                                        <p className="font-medium">{contact.phone || 'Non spécifié'}</p>
                                    </div>
                                </>
                            ) : (
                                <p className="text-muted-foreground col-span-2">Aucun contact trouvé</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* ABONNEMENT */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                💳 Abonnement
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">Plan actuel</p>
                                    <p className="font-medium capitalize">{org.subscription_plan}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">MRR</p>
                                    <p className="font-medium">{formatCurrency(org.mrr)} / mois</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Date de début</p>
                                    <p className="font-medium">{org.subscription_start_date ? formatDate(org.subscription_start_date) : '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Engagement</p>
                                    <p className="font-medium">{org.contract_duration_months ? `${org.contract_duration_months} mois` : 'Sans engagement'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Mode de paiement</p>
                                    <p className="font-medium capitalize">{org.payment_method || '-'}</p>
                                </div>
                            </div>
                            <Separator />
                            <div className="flex justify-end">
                                <Button variant="outline" size="sm">Changer de plan</Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* ACTIVATION STATUS */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                📊 Statut Activation
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className={`p-4 rounded-lg flex items-start gap-4 ${activation.color}`}>
                                <ActivationIcon className="h-5 w-5 mt-0.5" />
                                <div>
                                    <h4 className="font-semibold">{activation.label}</h4>
                                    {activation.status === 'pending' && (
                                        <p className="text-sm mt-1">
                                            Email envoyé le {formatDate(org.created_at)}.
                                            Expire dans {contact?.activation_token_expires ? Math.ceil((new Date(contact.activation_token_expires).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 0} jours.
                                        </p>
                                    )}
                                    {activation.status === 'expired' && (
                                        <p className="text-sm mt-1">
                                            Le lien d'activation a expiré. Veuillez en générer un nouveau.
                                        </p>
                                    )}
                                    {activation.status === 'active' && (
                                        <p className="text-sm mt-1">
                                            Compte activé et opérationnel.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {activation.status !== 'active' && (
                                <div className="flex gap-3">
                                    <Button size="sm" onClick={handleResendLink}>
                                        <Mail className="h-4 w-4 mr-2" />
                                        Renvoyer lien d'activation
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-6">

                    {/* FEATURES */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                🎯 Features Activées
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Utilisateurs</span>
                                    <span className="font-medium">0 / 100</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-primary w-[0%]" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Vidéos IA / mois</span>
                                    <span className="font-medium">0 / 50</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-primary w-[0%]" />
                                </div>
                            </div>

                            <Separator />

                            <div className="flex items-center justify-between mb-4">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Zap className="h-5 w-5 text-yellow-500" />
                                    Fonctionnalités & Limites
                                </CardTitle>
                                <ManageFeaturesModal
                                    organizationId={org.id}
                                    organizationName={org.name}
                                    plan={org.subscription_plan}
                                />
                            </div>
                            <ul className="space-y-2 text-sm">
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    Intégrations Planning
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    Client Mystère
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    Multi-établissements (5 max)
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    Support prioritaire
                                </li>
                            </ul>

                            <Button variant="ghost" size="sm" className="w-full">
                                Gérer les features →
                            </Button>
                        </CardContent>
                    </Card>

                    {/* NOTES */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                📝 Notes Internes
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="bg-muted/50 p-3 rounded-md text-sm space-y-1">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Super Admin</span>
                                    <span>{formatDate(org.created_at)}</span>
                                </div>
                                <p>Client créé via le dashboard.</p>
                            </div>
                            <Button variant="outline" size="sm" className="w-full">
                                ```
                                + Ajouter une note
                            </Button>
                        </CardContent>
                    </Card>

                    {/* BETA SPECIFIC SECTIONS */}
                    {org.is_beta_tester && (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* ENGAGEMENT CARD */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            📊 Engagement Beta
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-gray-500">Score d'engagement</span>
                                                <span className="font-bold text-green-600">92/100 🔥</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-2">
                                                <div className="bg-green-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <p className="text-sm font-medium text-gray-700">Features testées (14/15)</p>
                                            <ul className="text-sm space-y-1 text-gray-600">
                                                <li className="flex items-center gap-2">✅ To-Do (235 créées)</li>
                                                <li className="flex items-center gap-2">✅ Vidéos IA (8 générées)</li>
                                                <li className="flex items-center gap-2">✅ Intégrations (Actif)</li>
                                                <li className="flex items-center gap-2">⏳ API (Pas encore testée)</li>
                                            </ul>
                                        </div>

                                        <div className="pt-2 flex gap-2">
                                            <Button variant="outline" size="sm" className="w-full">Planifier call</Button>
                                            <Button variant="outline" size="sm" className="w-full">Témoignage</Button>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* OBJECTIVES CARD */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            🎯 Objectifs Beta
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <ul className="space-y-3">
                                            <li className="flex items-center gap-3 text-sm">
                                                <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center text-green-600">✓</div>
                                                <span className="text-gray-600">Call onboarding fait</span>
                                            </li>
                                            <li className="flex items-center gap-3 text-sm">
                                                <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center text-green-600">✓</div>
                                                <span className="text-gray-600">Équipe invitée (5 users)</span>
                                            </li>
                                            <li className="flex items-center gap-3 text-sm">
                                                <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center text-green-600">✓</div>
                                                <span className="text-gray-600">1er feedback fourni</span>
                                            </li>
                                            <li className="flex items-center gap-3 text-sm">
                                                <div className="h-5 w-5 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">⏳</div>
                                                <span className="text-gray-900 font-medium">Interview produit (05/02)</span>
                                            </li>
                                        </ul>
                                    </CardContent>
                                </Card>

                                {/* FEEDBACK CARD */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            💬 Feedback Reçus
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="text-xs font-bold text-red-800">BUG</span>
                                                    <span className="text-xs text-red-600">25/01</span>
                                                </div>
                                                <p className="text-sm text-red-900">Vidéo IA plante si fichier {'>'} 500MB</p>
                                                <Badge variant="outline" className="mt-2 bg-white text-xs">En cours 🔧</Badge>
                                            </div>

                                            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="text-xs font-bold text-blue-800">SUGGESTION</span>
                                                    <span className="text-xs text-blue-600">22/01</span>
                                                </div>
                                                <p className="text-sm text-blue-900">Ajouter notif push mobile</p>
                                                <Badge variant="outline" className="mt-2 bg-white text-xs">Backlog 📋</Badge>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="sm" className="w-full text-gray-500">
                                            Voir tous (8) →
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* TIMELINE BETA */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>📅 Timeline Beta</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="relative">
                                        <div className="absolute left-2.5 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                                        <div className="space-y-6 pl-8">
                                            <div className="relative">
                                                <div className="absolute -left-[29px] top-1 h-5 w-5 rounded-full bg-green-500 border-4 border-white"></div>
                                                <p className="text-sm font-medium text-gray-900">Compte créé + activé</p>
                                                <p className="text-xs text-gray-500">{formatDate(org.created_at)}</p>
                                            </div>
                                            <div className="relative">
                                                <div className="absolute -left-[29px] top-1 h-5 w-5 rounded-full bg-green-500 border-4 border-white"></div>
                                                <p className="text-sm font-medium text-gray-900">Call onboarding effectué</p>
                                                <p className="text-xs text-gray-500">J+1</p>
                                            </div>
                                            <div className="relative">
                                                <div className="absolute -left-[29px] top-1 h-5 w-5 rounded-full bg-gray-200 border-4 border-white"></div>
                                                <p className="text-sm font-medium text-gray-500">Interview produit</p>
                                                <p className="text-xs text-gray-400">Prévu le 05/02</p>
                                            </div>
                                            <div className="relative">
                                                <div className="absolute -left-[29px] top-1 h-5 w-5 rounded-full bg-gray-200 border-4 border-white"></div>
                                                <p className="text-sm font-medium text-gray-500">Fin période beta</p>
                                                <p className="text-xs text-gray-400">
                                                    {org.beta_end_date ? formatDate(org.beta_end_date) : 'Non défini'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    )}

                    {/* HISTORY */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                📜 Historique
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4 relative pl-4 border-l-2 border-muted">
                                {history.map((event) => (
                                    <div key={event.id} className="relative">
                                        <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-muted border-2 border-background" />
                                        <p className="text-sm font-medium">{event.change_reason || 'Changement de statut'}</p>
                                        <p className="text-xs text-muted-foreground">{formatDate(event.changed_at)}</p>
                                    </div>
                                ))}
                                {history.length === 0 && (
                                    <p className="text-sm text-muted-foreground italic">Aucun historique</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </div>
    );
}
