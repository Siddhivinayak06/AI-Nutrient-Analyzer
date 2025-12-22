"use client";

import { SmartMealSuggestions } from "@/components/smart-meal-suggestions";

export default function SuggestionsPage() {
    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Smart Suggestions</h1>
                <p className="text-muted-foreground">AI-powered meal recommendations tailored to your dosha</p>
            </div>
            <SmartMealSuggestions />
        </div>
    );
}
