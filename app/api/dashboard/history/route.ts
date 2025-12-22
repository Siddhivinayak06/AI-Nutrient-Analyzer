import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { db } from "@/db";
import { dailySummaries } from "@/db/schema";
import { eq, and, gte, asc } from "drizzle-orm";
import { format, subDays } from "date-fns";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        // Get last 7 days of history
        const sevenDaysAgo = subDays(new Date(), 7);
        const sevenDaysAgoStr = format(sevenDaysAgo, "yyyy-MM-dd");

        const summaries = await db.query.dailySummaries.findMany({
            where: and(
                eq(dailySummaries.userId, userId),
                gte(dailySummaries.date, sevenDaysAgoStr)
            ),
            orderBy: [asc(dailySummaries.date)],
        });

        // Format for WeeklyChart
        const weeklyData = summaries.map(s => ({
            day: format(new Date(s.date), "EEE"),
            calories: s.totalCalories || 0,
            protein: s.totalProtein || 0,
            carbs: s.totalCarbs || 0,
            fat: s.totalFat || 0,
            goal: 2000,
        }));

        // Format for NutrientHeatmap
        const heatmapData = summaries.map(s => ({
            day: format(new Date(s.date), "EEE"),
            nutrients: [
                { name: "Protein", value: s.totalProtein || 0, target: 65, unit: "g" },
                { name: "Fiber", value: s.totalFiber || 0, target: 25, unit: "g" },
                { name: "Iron", value: s.totalIron || 0, target: 18, unit: "mg" },
                { name: "Vitamin C", value: s.totalVitaminC || 0, target: 75, unit: "mg" },
                { name: "Calcium", value: s.totalCalcium || 0, target: 1000, unit: "mg" },
                { name: "Vitamin D", value: s.totalVitaminD || 0, target: 15, unit: "mcg" }, // approx 600 IU
                { name: "Vitamin B12", value: s.totalVitaminB12 || 0, target: 2.4, unit: "mcg" },
                { name: "Omega-3", value: s.totalOmega3 || 0, target: 1.1, unit: "g" },
                { name: "Magnesium", value: s.totalMagnesium || 0, target: 400, unit: "mg" },
            ],
        }));

        // Calculate averages for the score overview
        const avgScore = summaries.length > 0
            ? Math.round(summaries.reduce((sum, s) => sum + (s.nutritionScore || 0), 0) / summaries.length)
            : 0;

        return NextResponse.json({
            weeklyData,
            heatmapData,
            avgScore,
        });
    } catch (error) {
        console.error("History fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
    }
}
