import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

interface KPICardProps {
    title: string;
    value: string | number;
    change?: number; // Percentage change
    changeLabel?: string; // e.g., "vs last month"
    icon?: React.ElementType;
    trend?: "up" | "down" | "neutral";
    chartData?: number[]; // Simple array for sparkline
    className?: string;
    loading?: boolean;
}

export function KPICard({
    title,
    value,
    change,
    changeLabel = "vs mois dernier",
    icon: Icon,
    trend,
    chartData,
    className,
    loading = false
}: KPICardProps) {
    // Determine trend color and icon
    const getTrendInfo = () => {
        if (trend === "up") return { color: "text-green-500", icon: ArrowUpRight, bg: "bg-green-500/10" };
        if (trend === "down") return { color: "text-red-500", icon: ArrowDownRight, bg: "bg-red-500/10" };
        return { color: "text-gray-500", icon: Minus, bg: "bg-gray-500/10" };
    };

    const trendInfo = getTrendInfo();
    const TrendIcon = trendInfo.icon;

    if (loading) {
        return (
            <Card className={cn("overflow-hidden", className)}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
                </CardHeader>
                <CardContent>
                    <div className="h-8 w-32 bg-gray-200 rounded animate-pulse mb-2" />
                    <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className={cn("overflow-hidden hover:shadow-md transition-all duration-200", className)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
            </CardHeader>
            <CardContent>
                <div className="flex flex-col space-y-1">
                    <div className="text-2xl font-bold tracking-tight">{value}</div>

                    {(change !== undefined || changeLabel) && (
                        <div className="flex items-center text-xs">
                            {change !== undefined && (
                                <span className={cn("flex items-center font-medium mr-2 px-1.5 py-0.5 rounded-full", trendInfo.color, trendInfo.bg)}>
                                    <TrendIcon className="h-3 w-3 mr-1" />
                                    {Math.abs(change)}%
                                </span>
                            )}
                            <span className="text-muted-foreground">{changeLabel}</span>
                        </div>
                    )}
                </div>

                {/* Simple Sparkline Placeholder - In a real app, use Recharts or similar */}
                {chartData && chartData.length > 0 && (
                    <div className="mt-4 h-8 flex items-end space-x-1 opacity-50">
                        {chartData.map((val, i) => (
                            <div
                                key={i}
                                className={cn("flex-1 rounded-t-sm", trend === 'down' ? 'bg-red-500' : 'bg-blue-500')}
                                style={{ height: `${Math.min(val, 100)}%` }}
                            />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
