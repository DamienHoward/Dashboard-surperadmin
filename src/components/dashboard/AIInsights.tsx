import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, ArrowRight, AlertTriangle, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const insights = [
    {
        id: 1,
        type: "warning",
        message: "3 trials expirent cette semaine (Pizza Nova, Le Petit Bistro...)",
        action: "Envoyer email de rappel",
        icon: AlertTriangle,
        color: "text-orange-500",
        bg: "bg-orange-50",
        border: "border-orange-200"
    },
    {
        id: 2,
        type: "success",
        message: "MRR en hausse de 12% par rapport au mois dernier. Excellent travail !",
        action: "Voir détails",
        icon: TrendingUp,
        color: "text-green-500",
        bg: "bg-green-50",
        border: "border-green-200"
    },
    {
        id: 3,
        type: "info",
        message: "5 clients Pro approchent de leur limite d'utilisateurs.",
        action: "Proposer upgrade",
        icon: Users,
        color: "text-blue-500",
        bg: "bg-blue-50",
        border: "border-blue-200"
    }
];

export function AIInsights() {
    return (
        <Card className="border-purple-200 bg-purple-50/30">
            <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                    <CardTitle className="text-purple-900">AI Insights</CardTitle>
                    <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200">
                        Beta
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="grid gap-4">
                {insights.map((insight) => (
                    <div
                        key={insight.id}
                        className={`flex items-start space-x-4 p-3 rounded-lg border bg-white shadow-sm ${insight.border}`}
                    >
                        <div className={`p-2 rounded-full ${insight.bg}`}>
                            <insight.icon className={`h-4 w-4 ${insight.color}`} />
                        </div>
                        <div className="flex-1 space-y-1">
                            <p className="text-sm font-medium text-gray-900 leading-none">
                                {insight.message}
                            </p>
                            <Button
                                variant="link"
                                className={`p-0 h-auto text-xs ${insight.color}`}
                            >
                                {insight.action} <ArrowRight className="ml-1 h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
