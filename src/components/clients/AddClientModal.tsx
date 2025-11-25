// import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useCreateClient } from '@/hooks/useCreateClient';

const formSchema = z.object({
    name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
    type: z.string().min(1, 'Veuillez sélectionner un type'),
    employee_count: z.string().min(1, 'Veuillez sélectionner une taille'),
    contact_name: z.string().min(2, 'Le nom du contact est requis'),
    contact_email: z.string().email('Email invalide'),
    contact_phone: z.string().min(10, 'Numéro de téléphone invalide'),
    contact_role: z.string().min(1, 'Veuillez sélectionner un rôle'),
    plan: z.enum(['trial', 'starter', 'pro', 'enterprise', 'beta']),
    start_date: z.string().min(1, 'Date de début requise'),
    duration_months: z.string(), // We'll parse to int
    payment_method: z.string().min(1, 'Mode de paiement requis'),
    send_activation_email: z.boolean().default(true),
    create_manager_account: z.boolean().default(true),
    notes: z.string().optional(),
    // Features overrides (simplified for now)
    feature_unlimited_ai: z.boolean().default(false),
    // Beta fields
    beta_duration: z.enum(['3', '6', '12']).optional(),
    beta_commitment_onboarding: z.boolean().optional(),
    beta_commitment_feedback: z.boolean().optional(),
    beta_commitment_interview: z.boolean().optional(),
    beta_commitment_casestudy: z.boolean().optional(),
});

import { useUI } from '@/contexts/UIContext';

// ... imports

export function AddClientModal() {
    const { isAddClientModalOpen, setAddClientModalOpen } = useUI();
    const { createClient, loading } = useCreateClient();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            name: '',
            type: '',
            employee_count: '',
            contact_name: '',
            contact_email: '',
            contact_phone: '',
            contact_role: '',
            plan: 'trial',
            start_date: new Date().toISOString().split('T')[0],
            duration_months: '12',
            payment_method: 'virement',
            send_activation_email: true,
            create_manager_account: true,
            notes: '',
            feature_unlimited_ai: false,
            beta_duration: '6',
            beta_commitment_onboarding: true,
            beta_commitment_feedback: true,
            beta_commitment_interview: true,
            beta_commitment_casestudy: true,
        },
    });

    // ...

    const watchPlan = form.watch('plan');
    const isBeta = watchPlan === 'beta';

    async function onSubmit(values: z.infer<typeof formSchema>) {
        const success = await createClient({
            ...values,
            duration_months: isBeta ? parseInt(values.beta_duration || '6') : parseInt(values.duration_months),
            is_beta_tester: isBeta,
            beta_commitments: isBeta ? {
                onboarding: values.beta_commitment_onboarding || false,
                feedback: values.beta_commitment_feedback || false,
                interview: values.beta_commitment_interview || false,
                casestudy: values.beta_commitment_casestudy || false,
            } : undefined,
            custom_features: {
                unlimited_ai: values.feature_unlimited_ai
            }
        });

        if (success) {
            setAddClientModalOpen(false);
            form.reset();
        }
    }

    function onError(errors: any) {
        console.error('Form validation errors:', errors);
        toast.error('Veuillez vérifier les champs du formulaire (certains champs obligatoires sont peut-être manquants ou invalides)');
    }

    return (
        <Dialog open={isAddClientModalOpen} onOpenChange={setAddClientModalOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Créer un nouveau client</DialogTitle>
                    <DialogDescription>
                        Ajoutez un nouvel établissement et configurez son abonnement.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-6">

                        {/* SECTION 1: RESTAURANT INFO */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Informations Restaurant</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem className="col-span-2">
                                            <FormLabel>Nom du restaurant</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Le Comptoir Moderne" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Type d'établissement</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionner..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="restaurant_gastronomique">Restaurant Gastronomique</SelectItem>
                                                    <SelectItem value="bistro">Bistro / Brasserie</SelectItem>
                                                    <SelectItem value="pizzeria">Pizzeria</SelectItem>
                                                    <SelectItem value="fast_food">Fast Food</SelectItem>
                                                    <SelectItem value="cafe">Café / Bar</SelectItem>
                                                    <SelectItem value="hotel">Hôtel</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="employee_count"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre d'employés</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionner..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="1-5">1-5 employés</SelectItem>
                                                    <SelectItem value="5-10">5-10 employés</SelectItem>
                                                    <SelectItem value="10-25">10-25 employés</SelectItem>
                                                    <SelectItem value="25-50">25-50 employés</SelectItem>
                                                    <SelectItem value="50+">50+ employés</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* SECTION 2: CONTACT */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Contact Principal</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="contact_name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nom complet</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Jean Dupont" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="contact_role"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Fonction</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionner..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="gerant">Gérant</SelectItem>
                                                    <SelectItem value="directeur">Directeur</SelectItem>
                                                    <SelectItem value="chef">Chef de cuisine</SelectItem>
                                                    <SelectItem value="manager">Manager</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="contact_email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email</FormLabel>
                                            <FormControl>
                                                <Input placeholder="jean@exemple.com" type="email" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="contact_phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Téléphone</FormLabel>
                                            <FormControl>
                                                <Input placeholder="+33 6 12 34 56 78" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* SECTION 3: SUBSCRIPTION */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Abonnement</h3>

                            <FormField
                                control={form.control}
                                name="plan"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Plan souscrit</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Choisir un plan" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="trial">Essai Gratuit (14j)</SelectItem>
                                                <SelectItem value="starter">Starter (99€)</SelectItem>
                                                <SelectItem value="pro">Pro (199€)</SelectItem>
                                                <SelectItem value="enterprise">Enterprise (Sur devis)</SelectItem>
                                                <SelectItem value="beta">🧪 Beta Tester (Gratuit)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {isBeta ? (
                                <div className="bg-blue-50 p-4 rounded-md border border-blue-100 space-y-4">
                                    <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                                        🧪 Configuration Beta Testeur
                                    </h4>

                                    <FormField
                                        control={form.control}
                                        name="beta_duration"
                                        render={({ field }) => (
                                            <FormItem className="space-y-3">
                                                <FormLabel>Durée du programme beta</FormLabel>
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        className="flex flex-col space-y-1"
                                                    >
                                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl>
                                                                <RadioGroupItem value="3" />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">
                                                                3 mois
                                                            </FormLabel>
                                                        </FormItem>
                                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl>
                                                                <RadioGroupItem value="6" />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">
                                                                6 mois (Recommandé)
                                                            </FormLabel>
                                                        </FormItem>
                                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl>
                                                                <RadioGroupItem value="12" />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">
                                                                12 mois
                                                            </FormLabel>
                                                        </FormItem>
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <Separator className="bg-blue-200" />

                                    <div className="space-y-3">
                                        <FormLabel>Engagement Beta Testeur</FormLabel>

                                        <FormField
                                            control={form.control}
                                            name="beta_commitment_onboarding"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                    <div className="space-y-1 leading-none">
                                                        <FormLabel>
                                                            Call onboarding obligatoire (30min)
                                                        </FormLabel>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="beta_commitment_feedback"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                    <div className="space-y-1 leading-none">
                                                        <FormLabel>
                                                            Feedback hebdomadaire attendu
                                                        </FormLabel>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="beta_commitment_interview"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                    <div className="space-y-1 leading-none">
                                                        <FormLabel>
                                                            Disponible pour interviews produit
                                                        </FormLabel>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="beta_commitment_casestudy"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                    <div className="space-y-1 leading-none">
                                                        <FormLabel>
                                                            Accepte d'être case study si succès
                                                        </FormLabel>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="start_date"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Date de début</FormLabel>
                                                    <FormControl>
                                                        <Input type="date" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="duration_months"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Durée d'engagement (mois)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="payment_method"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Mode de paiement</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Choisir..." />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="virement">Virement Bancaire</SelectItem>
                                                        <SelectItem value="carte">Carte Bancaire (Stripe)</SelectItem>
                                                        <SelectItem value="prelevement">Prélèvement SEPA</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </>
                            )}
                        </div>

                        <Separator />

                        {/* SECTION 4: OPTIONS */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Options d'activation</h3>

                            <FormField
                                control={form.control}
                                name="send_activation_email"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>
                                                Envoyer email d'activation
                                            </FormLabel>
                                            <FormDescription>
                                                Le client recevra un lien pour créer son mot de passe.
                                            </FormDescription>
                                        </div>
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="notes"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Notes internes</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Contrat signé le..."
                                                className="resize-none"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setAddClientModalOpen(false)}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isBeta ? 'Créer le beta testeur' : 'Créer le client'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
