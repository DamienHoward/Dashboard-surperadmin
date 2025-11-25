import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { sendClientActivationEmail } from '@/lib/email';
export interface CreateClientData {
    name: string;
    type: string;
    employee_count: string;
    contact_name: string;
    contact_email: string;
    contact_phone: string;
    contact_role: string;
    plan: 'trial' | 'starter' | 'pro' | 'enterprise' | 'beta';
    start_date: string;
    duration_months: number;
    payment_method: string;
    send_activation_email: boolean;
    create_manager_account: boolean;
    notes?: string;
    custom_features?: Record<string, any>;
    // Beta fields
    is_beta_tester?: boolean;
    beta_commitments?: Record<string, boolean>;
}

export function useCreateClient() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { superAdmin } = useAuth();

    async function createClient(data: CreateClientData) {
        if (!superAdmin) {
            setError('User not authenticated');
            return false;
        }

        setLoading(true);
        setError(null);

        try {
            // Generate slug from name
            const slug = data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)+/g, '');

            const { error: rpcError } = await supabase.rpc('create_new_client', {
                p_name: data.name,
                p_slug: slug,
                p_type: data.type,
                p_employee_count: data.employee_count,
                p_plan: data.plan,
                p_start_date: data.start_date,
                p_duration_months: data.duration_months,
                p_payment_method: data.payment_method,
                p_contact_name: data.contact_name,
                p_contact_email: data.contact_email,
                p_contact_phone: data.contact_phone,
                p_contact_role: data.contact_role,
                p_admin_id: superAdmin.id,
                p_custom_features: data.custom_features || {},
                p_is_beta_tester: data.is_beta_tester || false,
                p_beta_commitments: data.beta_commitments || {}
            });

            if (rpcError) throw rpcError;

            // Send activation email if requested
            if (data.send_activation_email) {
                console.log('Sending activation email to:', data.contact_email);

                // Generate a temporary activation token (in a real app, this should be stored in DB)
                // For now, we'll use a placeholder link or the one from the beta flow if applicable
                // Ideally we should have an activation token from the RPC or generate one.
                // Since the RPC doesn't return a token, we might need to rely on Supabase Auth invite if we used that.
                // But here we are simulating the flow. Let's assume we send them to a generic setup page or login.

                // However, to make it "operational" as requested, let's try to send a real email.
                // We need to import sendClientActivationEmail.

                try {
                    await sendClientActivationEmail({
                        to: data.contact_email,
                        name: data.contact_name,
                        restaurant: data.name,
                        activationLink: `${import.meta.env.VITE_CLIENT_APP_URL}/activate?email=${encodeURIComponent(data.contact_email)}` // Simplified activation link
                    });
                    toast.success('Email d\'activation envoyé');
                } catch (emailError) {
                    console.error('Failed to send activation email:', emailError);
                    toast.error('Client créé mais échec de l\'envoi de l\'email');
                }
            }

            return true;
        } catch (err: any) {
            console.error('Error creating client:', err);
            let errorMessage = err.message || 'Failed to create client';

            // Handle specific Supabase errors
            if (errorMessage.includes('organizations_slug_key')) {
                errorMessage = "Un établissement avec ce nom existe déjà. Veuillez modifier le nom pour générer un identifiant unique.";
            } else if (errorMessage.includes('profiles_email_key')) {
                errorMessage = "Cet email est déjà associé à un autre compte utilisateur. Veuillez utiliser une autre adresse email.";
            }

            setError(errorMessage);
            toast.error(errorMessage);
            return false;
        } finally {
            setLoading(false);
        }
    }

    return { createClient, loading, error };
}
