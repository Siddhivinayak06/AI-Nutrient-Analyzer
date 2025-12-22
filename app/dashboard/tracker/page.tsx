"use client";

import { LiveNutritionTracker } from "@/components/live-nutrition-tracker";

export default function TrackerPage() {
    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Live Tracker</h1>
                <p className="text-muted-foreground">Track your daily nutritional intake in real-time</p>
            </div>
            <LiveNutritionTracker />
        </div>
    );
}
