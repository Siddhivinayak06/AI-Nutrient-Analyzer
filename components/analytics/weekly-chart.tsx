"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend,
} from "recharts";

interface WeeklyData {
    day: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    goal: number;
}

interface WeeklyChartProps {
    data?: WeeklyData[];
}

const defaultData: WeeklyData[] = [
    { day: "Mon", calories: 1850, protein: 75, carbs: 220, fat: 65, goal: 2000 },
    { day: "Tue", calories: 2100, protein: 85, carbs: 250, fat: 70, goal: 2000 },
    { day: "Wed", calories: 1750, protein: 65, carbs: 200, fat: 60, goal: 2000 },
    { day: "Thu", calories: 1950, protein: 80, carbs: 230, fat: 68, goal: 2000 },
    { day: "Fri", calories: 2200, protein: 90, carbs: 260, fat: 75, goal: 2000 },
    { day: "Sat", calories: 2400, protein: 95, carbs: 280, fat: 85, goal: 2000 },
    { day: "Sun", calories: 1900, protein: 78, carbs: 225, fat: 66, goal: 2000 },
];

export function WeeklyChart({ data = defaultData }: WeeklyChartProps) {
    const avgCalories = useMemo(() => {
        return Math.round(data.reduce((sum, d) => sum + d.calories, 0) / data.length);
    }, [data]);

    const avgProtein = useMemo(() => {
        return Math.round(data.reduce((sum, d) => sum + d.protein, 0) / data.length);
    }, [data]);

    return (
        <div className="space-y-6">
            {/* Calorie Trend */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Weekly Calorie Trend</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Average: {avgCalories} kcal/day
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                <XAxis dataKey="day" className="text-xs" />
                                <YAxis className="text-xs" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "hsl(var(--background))",
                                        border: "1px solid hsl(var(--border))",
                                        borderRadius: "8px",
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="calories"
                                    stroke="hsl(var(--primary))"
                                    strokeWidth={2}
                                    dot={{ fill: "hsl(var(--primary))" }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="goal"
                                    stroke="hsl(var(--muted-foreground))"
                                    strokeWidth={1}
                                    strokeDasharray="5 5"
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Macro Distribution */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Macro Distribution</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Protein avg: {avgProtein}g/day
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                <XAxis dataKey="day" className="text-xs" />
                                <YAxis className="text-xs" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "hsl(var(--background))",
                                        border: "1px solid hsl(var(--border))",
                                        borderRadius: "8px",
                                    }}
                                />
                                <Legend />
                                <Bar dataKey="protein" fill="#22c55e" name="Protein" />
                                <Bar dataKey="carbs" fill="#3b82f6" name="Carbs" />
                                <Bar dataKey="fat" fill="#f59e0b" name="Fat" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
