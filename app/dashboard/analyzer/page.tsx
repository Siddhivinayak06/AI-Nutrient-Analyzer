"use client";

import { MealLogger } from "@/components/meal-logger/meal-logger";

export default function AnalyzerPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Meal Analyzer</h1>
                <p className="text-muted-foreground">
                    Search for foods, build your meal, and get AI-powered nutrient analysis
                </p>
            </div>

            <MealLogger />
        </div>
    );
}
