"use client";

import { WeeklyChart } from "@/components/analytics/weekly-chart";
import { NutrientHeatmap } from "@/components/analytics/nutrient-heatmap";
import { NutritionScore } from "@/components/gamification/nutrition-score";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function HistoryPage() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchHistory() {
            try {
                const response = await fetch("/api/dashboard/history");
                if (response.ok) {
                    const json = await response.json();
                    setData(json);
                }
            } catch (error) {
                console.error("Failed to fetch history:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchHistory();
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-64" />
                <div className="grid md:grid-cols-3 gap-6">
                    <Skeleton className="h-32" />
                    <Skeleton className="h-32" />
                    <Skeleton className="h-32" />
                </div>
                <Skeleton className="h-96" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">History & Analytics</h1>
                <p className="text-muted-foreground">
                    Track your nutrition trends and progress over time
                </p>
            </div>

            {/* Score Overview */}
            <div className="grid md:grid-cols-3 gap-6">
                <NutritionScore score={data?.avgScore || 0} label="Weekly Avgerage" size="md" />
                <div className="flex flex-col justify-center p-6 rounded-xl border bg-card text-card-foreground shadow-sm">
                    <span className="text-sm font-medium text-muted-foreground mb-1">Days Logged</span>
                    <span className="text-4xl font-bold text-primary">{data?.weeklyData?.length || 0} / 7</span>
                </div>
                <div className="flex flex-col justify-center p-6 rounded-xl border bg-card text-card-foreground shadow-sm">
                    <span className="text-sm font-medium text-muted-foreground mb-1">Consistency</span>
                    <span className="text-4xl font-bold text-primary">
                        {data?.weeklyData?.length > 0 ? Math.round((data.weeklyData.length / 7) * 100) : 0}%
                    </span>
                </div>
            </div>

            {/* Charts */}
            <WeeklyChart data={data?.weeklyData} />

            {/* Heatmap */}
            <NutrientHeatmap data={data?.heatmapData} />
        </div>
    );
}
