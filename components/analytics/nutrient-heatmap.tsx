"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface HeatmapData {
    day: string;
    nutrients: {
        name: string;
        value: number;
        target: number;
        unit: string;
    }[];
}

interface NutrientHeatmapProps {
    data?: HeatmapData[];
}

const defaultData: HeatmapData[] = [
    {
        day: "Mon",
        nutrients: [
            { name: "Protein", value: 75, target: 80, unit: "g" },
            { name: "Iron", value: 12, target: 15, unit: "mg" },
            { name: "Vitamin C", value: 45, target: 60, unit: "mg" },
            { name: "Calcium", value: 800, target: 1000, unit: "mg" },
            { name: "Fiber", value: 22, target: 25, unit: "g" },
        ],
    },
    {
        day: "Tue",
        nutrients: [
            { name: "Protein", value: 85, target: 80, unit: "g" },
            { name: "Iron", value: 18, target: 15, unit: "mg" },
            { name: "Vitamin C", value: 70, target: 60, unit: "mg" },
            { name: "Calcium", value: 1100, target: 1000, unit: "mg" },
            { name: "Fiber", value: 28, target: 25, unit: "g" },
        ],
    },
    {
        day: "Wed",
        nutrients: [
            { name: "Protein", value: 65, target: 80, unit: "g" },
            { name: "Iron", value: 8, target: 15, unit: "mg" },
            { name: "Vitamin C", value: 30, target: 60, unit: "mg" },
            { name: "Calcium", value: 600, target: 1000, unit: "mg" },
            { name: "Fiber", value: 15, target: 25, unit: "g" },
        ],
    },
    {
        day: "Thu",
        nutrients: [
            { name: "Protein", value: 80, target: 80, unit: "g" },
            { name: "Iron", value: 14, target: 15, unit: "mg" },
            { name: "Vitamin C", value: 55, target: 60, unit: "mg" },
            { name: "Calcium", value: 950, target: 1000, unit: "mg" },
            { name: "Fiber", value: 24, target: 25, unit: "g" },
        ],
    },
    {
        day: "Fri",
        nutrients: [
            { name: "Protein", value: 90, target: 80, unit: "g" },
            { name: "Iron", value: 16, target: 15, unit: "mg" },
            { name: "Vitamin C", value: 65, target: 60, unit: "mg" },
            { name: "Calcium", value: 1050, target: 1000, unit: "mg" },
            { name: "Fiber", value: 30, target: 25, unit: "g" },
        ],
    },
    {
        day: "Sat",
        nutrients: [
            { name: "Protein", value: 95, target: 80, unit: "g" },
            { name: "Iron", value: 20, target: 15, unit: "mg" },
            { name: "Vitamin C", value: 80, target: 60, unit: "mg" },
            { name: "Calcium", value: 1200, target: 1000, unit: "mg" },
            { name: "Fiber", value: 35, target: 25, unit: "g" },
        ],
    },
    {
        day: "Sun",
        nutrients: [
            { name: "Protein", value: 70, target: 80, unit: "g" },
            { name: "Iron", value: 10, target: 15, unit: "mg" },
            { name: "Vitamin C", value: 40, target: 60, unit: "mg" },
            { name: "Calcium", value: 700, target: 1000, unit: "mg" },
            { name: "Fiber", value: 18, target: 25, unit: "g" },
        ],
    },
];

function getColor(value: number, target: number): string {
    const percentage = (value / target) * 100;
    if (percentage >= 100) return "bg-green-500";
    if (percentage >= 75) return "bg-green-300";
    if (percentage >= 50) return "bg-yellow-400";
    if (percentage >= 25) return "bg-orange-400";
    return "bg-red-400";
}

function getTextColor(value: number, target: number): string {
    const percentage = (value / target) * 100;
    if (percentage >= 50) return "text-white";
    return "text-gray-900";
}

export function NutrientHeatmap({ data = defaultData }: NutrientHeatmapProps) {
    const nutrients = useMemo(() => {
        if (data.length === 0) return [];
        return data[0].nutrients.map((n) => n.name);
    }, [data]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Weekly Nutrient Heatmap</CardTitle>
                <p className="text-sm text-muted-foreground">
                    Color indicates % of daily target achieved
                </p>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr>
                                <th className="text-left text-sm font-medium p-2">Nutrient</th>
                                {data.map((d) => (
                                    <th key={d.day} className="text-center text-sm font-medium p-2">
                                        {d.day}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {nutrients.map((nutrient) => (
                                <tr key={nutrient}>
                                    <td className="text-sm p-2 font-medium">{nutrient}</td>
                                    {data.map((d) => {
                                        const n = d.nutrients.find((x) => x.name === nutrient);
                                        if (!n) return <td key={d.day} />;
                                        const percentage = Math.round((n.value / n.target) * 100);
                                        return (
                                            <td key={d.day} className="p-1">
                                                <div
                                                    className={cn(
                                                        "rounded-md p-2 text-center text-xs font-medium transition-colors",
                                                        getColor(n.value, n.target),
                                                        getTextColor(n.value, n.target)
                                                    )}
                                                    title={`${n.value}${n.unit} / ${n.target}${n.unit}`}
                                                >
                                                    {percentage}%
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Legend */}
                <div className="flex items-center justify-center gap-4 mt-4 text-xs">
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded bg-red-400" />
                        <span>&lt;25%</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded bg-orange-400" />
                        <span>25-50%</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded bg-yellow-400" />
                        <span>50-75%</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded bg-green-300" />
                        <span>75-100%</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded bg-green-500" />
                        <span>≥100%</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
