import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart
} from 'recharts';
import { Download } from 'lucide-react';

const data = [
    { name: 'Jan', current: 4000, previous: 2400 },
    { name: 'Fév', current: 3000, previous: 1398 },
    { name: 'Mar', current: 2000, previous: 9800 },
    { name: 'Avr', current: 2780, previous: 3908 },
    { name: 'Mai', current: 1890, previous: 4800 },
    { name: 'Juin', current: 2390, previous: 3800 },
    { name: 'Juil', current: 3490, previous: 4300 },
    { name: 'Août', current: 4000, previous: 2400 },
    { name: 'Sep', current: 3000, previous: 1398 },
    { name: 'Oct', current: 2000, previous: 9800 },
    { name: 'Nov', current: 2780, previous: 3908 },
    { name: 'Déc', current: 3490, previous: 4300 },
];

export function MRRChart() {
    const [period, setPeriod] = useState('1an');

    return (
        <Card className="col-span-4">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Évolution du MRR</CardTitle>
                        <CardDescription>
                            Comparaison avec l'année précédente
                        </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="flex bg-muted rounded-lg p-1">
                            {['30j', '3m', '6m', '1an'].map((p) => (
                                <Button
                                    key={p}
                                    variant={period === p ? 'secondary' : 'ghost'}
                                    size="sm"
                                    onClick={() => setPeriod(p)}
                                    className="h-7 text-xs"
                                >
                                    {p}
                                </Button>
                            ))}
                        </div>
                        <Button variant="outline" size="icon" className="h-8 w-8">
                            <Download className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pl-2">
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis
                                dataKey="name"
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}€`}
                            />
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ fontSize: '12px' }}
                                labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="current"
                                name="Année en cours"
                                stroke="#2563eb"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorCurrent)"
                            />
                            <Area
                                type="monotone"
                                dataKey="previous"
                                name="Année précédente"
                                stroke="#94a3b8"
                                strokeDasharray="4 4"
                                strokeWidth={2}
                                fill="transparent"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
