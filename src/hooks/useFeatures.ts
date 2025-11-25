import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface FeatureState {
    key: string;
    label: string;
    isEnabled: boolean;
    limit: number | null; // null means unlimited
    isIncludedInPlan: boolean;
    isOverride: boolean;
    note?: string;
}

export function useFeatures(organizationId: string | undefined, plan: string | undefined) {
    const [features, setFeatures] = useState<FeatureState[]>([]);
    const [loading, setLoading] = useState(true);
    const { superAdmin } = useAuth();

    const fetchFeatures = useCallback(async () => {
        if (!organizationId || !plan) return;

        try {
            setLoading(true);

            // 1. Fetch Plan Defaults
            const { data: planFeatures, error: planError } = await supabase
                .from('subscription_features')
                .select('*')
                .eq('plan', plan);

            if (planError) throw planError;

            // 2. Fetch Organization Overrides
            const { data: orgFeatures, error: orgError } = await supabase
                .from('organization_features')
                .select('*')
                .eq('organization_id', organizationId);

            if (orgError) throw orgError;

            // 3. Merge and Format
            // Define all known features to ensure we display them even if not in DB for this plan
            const knownFeatures = [
                { key: 'max_users', label: 'Utilisateurs max' },
                { key: 'max_videos_ai', label: 'Vidéos IA par mois' },
                { key: 'integrations_planning', label: 'Intégrations Planning' },
                { key: 'client_mystere', label: 'Module Client Mystère' },
                { key: 'multi_etablissements', label: 'Multi-établissements' },
                { key: 'unlimited_ai_videos', label: 'Vidéos IA illimitées' },
                { key: 'api_access', label: 'API publique (beta)' },
                { key: 'multi_etablissements_unlimited', label: 'Multi-établissements illimité' }
            ];

            const mergedFeatures: FeatureState[] = knownFeatures.map(kf => {
                const planFeature = planFeatures?.find(pf => pf.feature_key === kf.key);
                const orgFeature = orgFeatures?.find(of => of.feature_key === kf.key);

                // Determine enabled state
                // If org override exists, use it. Otherwise use plan default.
                // If neither, default to false (for extra features not in plan)
                let isEnabled = false;
                let limit = null;

                if (orgFeature) {
                    isEnabled = orgFeature.is_enabled;
                    limit = orgFeature.custom_limit?.limit ?? null;
                } else if (planFeature) {
                    isEnabled = planFeature.feature_value?.enabled !== false; // Default true unless explicitly disabled
                    limit = planFeature.feature_value?.limit ?? null;
                }

                return {
                    key: kf.key,
                    label: kf.label,
                    isEnabled,
                    limit,
                    isIncludedInPlan: !!planFeature,
                    isOverride: !!orgFeature,
                    note: orgFeature?.notes
                };
            });

            setFeatures(mergedFeatures);

        } catch (error) {
            console.error('Error fetching features:', error);
        } finally {
            setLoading(false);
        }
    }, [organizationId, plan]);

    useEffect(() => {
        fetchFeatures();
    }, [fetchFeatures]);

    const toggleFeature = async (key: string, enabled: boolean, note?: string) => {
        if (!organizationId || !superAdmin) return false;

        try {
            const { error } = await supabase.rpc('toggle_organization_feature', {
                org_id: organizationId,
                feature: key,
                enabled: enabled,
                admin_id: superAdmin.id,
                note: note
            });

            if (error) throw error;

            await fetchFeatures(); // Refresh state
            return true;
        } catch (error) {
            console.error('Error toggling feature:', error);
            return false;
        }
    };

    return {
        features,
        loading,
        toggleFeature,
        refreshFeatures: fetchFeatures
    };
}
