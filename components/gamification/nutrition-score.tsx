"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface NutritionScoreProps {
    score: number;
    label?: string;
    size?: "sm" | "md" | "lg";
}

export function NutritionScore({ score, label = "Nutrition Score", size = "md" }: NutritionScoreProps) {
    const getColor = (s: number) => {
        if (s >= 80) return { stroke: "#22c55e", text: "text-green-500", bg: "bg-green-500/10" };
        if (s >= 60) return { stroke: "#84cc16", text: "text-lime-500", bg: "bg-lime-500/10" };
        if (s >= 40) return { stroke: "#eab308", text: "text-yellow-500", bg: "bg-yellow-500/10" };
        if (s >= 20) return { stroke: "#f97316", text: "text-orange-500", bg: "bg-orange-500/10" };
        return { stroke: "#ef4444", text: "text-red-500", bg: "bg-red-500/10" };
    };

    const getGrade = (s: number) => {
        if (s >= 90) return "A+";
        if (s >= 80) return "A";
        if (s >= 70) return "B";
        if (s >= 60) return "C";
        if (s >= 50) return "D";
        return "F";
    };

    const colors = getColor(score);
    const grade = getGrade(score);

    const sizes = {
        sm: { wrapper: "w-24 h-24", stroke: 8, font: "text-2xl" },
        md: { wrapper: "w-36 h-36", stroke: 10, font: "text-4xl" },
        lg: { wrapper: "w-48 h-48", stroke: 12, font: "text-5xl" },
    };

    const sizeConfig = sizes[size];
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const progress = ((100 - score) / 100) * circumference;

    return (
        <Card className={cn("p-6", colors.bg)}>
            <CardHeader className="p-0 pb-4 text-center">
                <CardTitle className="text-lg">{label}</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex flex-col items-center">
                <div className={cn("relative", sizeConfig.wrapper)}>
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        {/* Background circle */}
                        <circle
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={sizeConfig.stroke}
                            className="text-muted/30"
                        />
                        {/* Progress circle */}
                        <circle
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="none"
                            stroke={colors.stroke}
                            strokeWidth={sizeConfig.stroke}
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={progress}
                            className="transition-all duration-1000 ease-out"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={cn(sizeConfig.font, "font-bold", colors.text)}>
                            {score}
                        </span>
                        <span className="text-xs text-muted-foreground">/ 100</span>
                    </div>
                </div>

                <div className="mt-4 text-center">
                    <span className={cn("text-2xl font-bold", colors.text)}>{grade}</span>
                    <p className="text-sm text-muted-foreground mt-1">
                        {score >= 80 ? "Excellent!" :
                            score >= 60 ? "Good job!" :
                                score >= 40 ? "Keep improving" :
                                    "Needs attention"}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
