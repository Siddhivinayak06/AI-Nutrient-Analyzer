"use client";

import { DietPlanGenerator } from "@/components/diet-plan-generator";

export default function DietPlanPage() {
    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Diet Plan</h1>
                <p className="text-muted-foreground">Generate personalized Ayurvedic diet plans</p>
            </div>
            <DietPlanGenerator />
        </div>
    );
}
