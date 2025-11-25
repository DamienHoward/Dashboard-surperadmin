import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import type { SuperAdmin } from '@/lib/supabase';

export function useAuth() {
    const [superAdmin, setSuperAdmin] = useState<SuperAdmin | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        checkAuth();
    }, []);

    async function checkAuth() {
        try {
            // 1. Vérifier session Supabase
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                navigate('/login');
                return;
            }

            // 2. Vérifier que c'est un super-admin
            const { data: admin, error } = await supabase
                .from('super_admins')
                .select('*')
                .eq('email', user.email)
                .single();

            if (error || !admin) {
                await supabase.auth.signOut();
                navigate('/login?error=unauthorized');
                return;
            }

            setSuperAdmin(admin);
        } catch (error) {
            console.error('Auth error:', error);
            navigate('/login');
        } finally {
            setLoading(false);
        }
    }

    async function login(email: string, password: string) {
        // 1. Auth Supabase
        const { error: authError } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (authError) throw authError;

        // 2. Vérifier super-admin
        const { data: admin, error: adminError } = await supabase
            .from('super_admins')
            .select('*')
            .eq('email', email)
            .single();

        if (adminError || !admin) {
            await supabase.auth.signOut();
            throw new Error('Accès refusé : compte non autorisé');
        }

        // 3. Update last_login
        await supabase
            .from('super_admins')
            .update({ last_login: new Date().toISOString() })
            .eq('id', admin.id);

        setSuperAdmin(admin);
        navigate('/dashboard');
    }

    async function logout() {
        await supabase.auth.signOut();
        setSuperAdmin(null);
        navigate('/login');
    }

    return { superAdmin, loading, login, logout };
}
