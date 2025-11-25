import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import type { BetaApplication } from '@/lib/supabase';
import { useBetaApplications } from '@/hooks/useBetaApplications';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, CheckCircle2, XCircle, Mail, Phone, MapPin, Users, Utensils, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function BetaApplicationDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { approveApplication, rejectApplication } = useBetaApplications();
    const [application, setApplication] = useState<BetaApplication | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    // Reject Dialog State
    const [rejectOpen, setRejectOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    // Approve Dialog State
    const [approveOpen, setApproveOpen] = useState(false);
    const [duration, setDuration] = useState('3');
    const [modules, setModules] = useState({
        module_todo: true,
        module_skills: true,
        module_recipes: true,
        module_audit: false,
        module_mystery_client: false,
        module_briefing: true,
        module_eos: false,
        module_cash_register: false,
        module_operations_manual: true,
        module_equipment: false,
        module_ai_video: true,
        module_planning_integration: false,
        module_gamification: true,
    });

    useEffect(() => {
        const fetchApplication = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const { data, error } = await supabase
                    .from('beta_applications')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) throw error;
                setApplication(data);
            } catch (error) {
                console.error('Error fetching application:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchApplication();
    }, [id]);

    const handleReject = async () => {
        if (!id) return;
        setProcessing(true);
        const success = await rejectApplication(id, rejectionReason);
        setProcessing(false);
        if (success) {
            setRejectOpen(false);
            navigate('/beta/applications');
        }
    };

    const handleApprove = async () => {
        if (!id) return;
        setProcessing(true);
        const success = await approveApplication(id, modules, parseInt(duration));
        setProcessing(false);
        if (success) {
            setApproveOpen(false);
            navigate('/beta/applications');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!application) {
        return <div>Application not found</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/beta/applications')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                        {application.restaurant_name}
                        {application.status === 'pending' && <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-0">En attente</Badge>}
                        {application.status === 'approved' && <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-0">Approuvé</Badge>}
                        {application.status === 'rejected' && <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-0">Refusé</Badge>}
                    </h1>
                    <p className="text-slate-500 flex items-center gap-2 text-sm">
                        <Calendar className="h-3 w-3" />
                        Candidature reçue le {formatDate(application.submitted_at)}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Informations Restaurant</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-slate-500">Type d'établissement</Label>
                                    <div className="flex items-center gap-2 font-medium mt-1">
                                        <Utensils className="h-4 w-4 text-slate-400" />
                                        {application.restaurant_type || 'Non spécifié'}
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-slate-500">Taille de l'équipe</Label>
                                    <div className="flex items-center gap-2 font-medium mt-1">
                                        <Users className="h-4 w-4 text-slate-400" />
                                        {application.employee_count_range || 'Non spécifié'}
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-slate-500">Ville</Label>
                                    <div className="flex items-center gap-2 font-medium mt-1">
                                        <MapPin className="h-4 w-4 text-slate-400" />
                                        {application.city || 'Non spécifié'}
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-slate-500">Outils actuels</Label>
                                    <div className="font-medium mt-1">
                                        {application.current_tools || 'Aucun'}
                                    </div>
                                </div>
                            </div>
                            <Separator />
                            <div>
                                <Label className="text-slate-500">Pourquoi rejoindre la Beta ?</Label>
                                <p className="mt-2 text-slate-700 bg-slate-50 p-3 rounded-md border border-slate-100">
                                    "{application.why_beta || 'Pas de réponse'}"
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Contact</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-slate-500">Nom du contact</Label>
                                    <div className="font-medium mt-1">{application.contact_name}</div>
                                </div>
                                <div>
                                    <Label className="text-slate-500">Email</Label>
                                    <div className="flex items-center gap-2 font-medium mt-1">
                                        <Mail className="h-4 w-4 text-slate-400" />
                                        <a href={`mailto:${application.email}`} className="text-blue-600 hover:underline">{application.email}</a>
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-slate-500">Téléphone</Label>
                                    <div className="flex items-center gap-2 font-medium mt-1">
                                        <Phone className="h-4 w-4 text-slate-400" />
                                        {application.phone || 'Non spécifié'}
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-slate-500">Source</Label>
                                    <div className="font-medium mt-1 capitalize">{application.source || 'Inconnue'}</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Actions Sidebar */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {application.status === 'pending' ? (
                                <>
                                    <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
                                        <DialogTrigger asChild>
                                            <Button className="w-full bg-green-600 hover:bg-green-700">
                                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                                Approuver & Créer
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl">
                                            <DialogHeader>
                                                <DialogTitle>Configurer le Beta Testeur</DialogTitle>
                                                <DialogDescription>
                                                    Sélectionnez les modules à activer pour {application.restaurant_name}.
                                                </DialogDescription>
                                            </DialogHeader>

                                            <div className="grid gap-4 py-4">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label>Durée du programme</Label>
                                                        <Select value={duration} onValueChange={setDuration}>
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="3">3 mois</SelectItem>
                                                                <SelectItem value="6">6 mois</SelectItem>
                                                                <SelectItem value="12">12 mois</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                <Separator />

                                                <div>
                                                    <Label className="mb-2 block">Modules Principaux</Label>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {Object.entries(modules).filter(([key]) => !['module_ai_video', 'module_planning_integration', 'module_gamification'].includes(key)).map(([key, value]) => (
                                                            <div key={key} className="flex items-center space-x-2">
                                                                <Checkbox
                                                                    id={key}
                                                                    checked={value}
                                                                    onCheckedChange={(checked) => setModules(prev => ({ ...prev, [key]: !!checked }))}
                                                                />
                                                                <label htmlFor={key} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize">
                                                                    {key.replace('module_', '').replace('_', ' ')}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <Label className="mb-2 block">Modules Avancés</Label>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {['module_ai_video', 'module_planning_integration', 'module_gamification'].map((key) => (
                                                            <div key={key} className="flex items-center space-x-2">
                                                                <Checkbox
                                                                    id={key}
                                                                    checked={modules[key as keyof typeof modules]}
                                                                    onCheckedChange={(checked) => setModules(prev => ({ ...prev, [key]: !!checked }))}
                                                                />
                                                                <label htmlFor={key} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize">
                                                                    {key.replace('module_', '').replace('_', ' ')}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setApproveOpen(false)}>Annuler</Button>
                                                <Button onClick={handleApprove} disabled={processing}>
                                                    {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                    Confirmer l'approbation
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>

                                    <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
                                        <DialogTrigger asChild>
                                            <Button variant="destructive" className="w-full">
                                                <XCircle className="h-4 w-4 mr-2" />
                                                Refuser la candidature
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Refuser la candidature</DialogTitle>
                                                <DialogDescription>
                                                    Veuillez indiquer la raison du refus. Cette raison sera enregistrée mais ne sera pas envoyée automatiquement au candidat pour l'instant.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="py-4">
                                                <Label htmlFor="reason" className="mb-2 block">Raison du refus</Label>
                                                <Textarea
                                                    id="reason"
                                                    placeholder="Ex: Profil ne correspond pas aux critères..."
                                                    value={rejectionReason}
                                                    onChange={(e) => setRejectionReason(e.target.value)}
                                                />
                                            </div>
                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setRejectOpen(false)}>Annuler</Button>
                                                <Button variant="destructive" onClick={handleReject} disabled={processing || !rejectionReason}>
                                                    {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                    Confirmer le refus
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </>
                            ) : (
                                <div className="text-center py-4 text-slate-500">
                                    Cette candidature a déjà été traitée.
                                    <div className="mt-2 font-medium">
                                        Statut : {application.status === 'approved' ? 'Approuvé' : 'Refusé'}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
