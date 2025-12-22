import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { db } from "@/db";
import { dailySummaries, streaks, meals, deficiencyPredictions } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { format } from "date-fns";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const todayStr = format(new Date(), "yyyy-MM-dd");

        // 1. Get today's summary
        const summary = await db.query.dailySummaries.findFirst({
            where: and(
                eq(dailySummaries.userId, userId),
                eq(dailySummaries.date, todayStr)
            ),
        });

        // 2. Get streak info
        const streakInfo = await db.query.streaks.findFirst({
            where: eq(streaks.userId, userId),
        });

        // 3. Get latest nutrition score from the last prediction
        const latestPrediction = await db.query.deficiencyPredictions.findFirst({
            where: eq(deficiencyPredictions.userId, userId),
            orderBy: [desc(deficiencyPredictions.createdAt)],
        });

        return NextResponse.json({
            today: {
                calories: summary?.totalCalories || 0,
                protein: summary?.totalProtein || 0,
                carbs: summary?.totalCarbs || 0,
                fat: summary?.totalFat || 0,
                fiber: summary?.totalFiber || 0,
                iron: summary?.totalIron || 0,
                vitaminC: summary?.totalVitaminC || 0,
                calcium: summary?.totalCalcium || 0,
                vitaminD: summary?.totalVitaminD || 0,
                vitaminB12: summary?.totalVitaminB12 || 0,
                omega3: summary?.totalOmega3 || 0,
                magnesium: summary?.totalMagnesium || 0,
                mealsLogged: summary?.mealsLogged || 0,
                nutritionScore: summary?.nutritionScore || latestPrediction?.overallScore || 0,
                targetCalories: 2000, // This could be dynamic based on profile later
            },
            streak: {
                current: streakInfo?.currentStreak || 0,
                longest: streakInfo?.longestStreak || 0,
                totalDays: streakInfo?.totalDaysLogged || 0,
            },
            latestNutritionScore: latestPrediction?.overallScore || 0,
        });
    } catch (error) {
        console.error("Dashboard stats fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch dashboard stats" }, { status: 500 });
    }
}
