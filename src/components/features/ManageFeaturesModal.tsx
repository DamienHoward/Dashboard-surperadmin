import { useState } from 'react';
import { useFeatures } from '@/hooks/useFeatures';
import type { FeatureState } from '@/hooks/useFeatures';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Settings, AlertTriangle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface ManageFeaturesModalProps {
    organizationId: string;
    organizationName: string;
    plan: string;
}

export function ManageFeaturesModal({ organizationId, organizationName, plan }: ManageFeaturesModalProps) {
    const [open, setOpen] = useState(false);
    const { features, loading, toggleFeature } = useFeatures(open ? organizationId : undefined, open ? plan : undefined);
    const [toggling, setToggling] = useState<string | null>(null);

    const handleToggle = async (feature: FeatureState) => {
        setToggling(feature.key);
        await toggleFeature(feature.key, !feature.isEnabled);
        setToggling(null);
    };

    const includedFeatures = features.filter(f => f.isIncludedInPlan);
    const extraFeatures = features.filter(f => !f.isIncludedInPlan);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Settings className="h-4 w-4" />
                    Gérer les features
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>⚙️ Gérer les fonctionnalités</DialogTitle>
                    <DialogDescription>
                        {organizationName} (Plan : <span className="uppercase font-semibold">{plan}</span>)
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* INCLUDED FEATURES */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                Features incluses dans plan {plan}
                            </h3>
                            <div className="space-y-3">
                                {includedFeatures.map(feature => (
                                    <div key={feature.key} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-sm">{feature.label}</span>
                                                {feature.limit !== null && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        Max: {feature.limit}
                                                    </Badge>
                                                )}
                                            </div>
                                            {feature.isEnabled ? (
                                                <div className="flex items-center text-xs text-green-600 font-medium">
                                                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                                                    Activé
                                                </div>
                                            ) : (
                                                <div className="flex items-center text-xs text-red-600 font-medium">
                                                    <div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div>
                                                    Désactivé
                                                </div>
                                            )}
                                        </div>
                                        <Switch
                                            checked={feature.isEnabled}
                                            onCheckedChange={() => handleToggle(feature)}
                                            disabled={toggling === feature.key}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* EXTRA FEATURES */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                Features supplémentaires (Non incluses)
                            </h3>
                            <div className="space-y-3">
                                {extraFeatures.map(feature => (
                                    <div key={feature.key} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
                                        <div className="space-y-1">
                                            <span className="font-medium text-sm">{feature.label}</span>
                                            <p className="text-xs text-slate-500">
                                                {feature.isEnabled ? 'Feature active (Override)' : 'Non disponible dans ce plan'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {feature.isEnabled && (
                                                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-0">
                                                    OVERRIDE
                                                </Badge>
                                            )}
                                            <Switch
                                                checked={feature.isEnabled}
                                                onCheckedChange={() => handleToggle(feature)}
                                                disabled={toggling === feature.key}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* NOTES */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                Notes (Interne)
                            </h3>
                            <Textarea
                                placeholder="Raison de l'activation..."
                                className="resize-none"
                            />
                        </div>

                        <div className="bg-yellow-50 p-3 rounded-md border border-yellow-100 flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                            <p className="text-xs text-yellow-800">
                                ⚠️ Les modifications prennent effet immédiatement. Le client recevra une notification si une nouvelle fonctionnalité est activée.
                            </p>
                        </div>
                    </div>
                )}

                <DialogFooter className="mt-6">
                    <Button variant="outline" onClick={() => setOpen(false)}>Fermer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
