import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { db } from "@/db";
import { meals, deficiencyPredictions, streaks, achievements, dailySummaries } from "@/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { format } from "date-fns";

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const data = await request.json();

        // 1. Save meal to database
        const newMeal = await db.insert(meals).values({
            userId,
            name: data.name,
            mealType: data.mealType,
            calories: data.calories,
            protein: data.protein,
            carbs: data.carbs,
            fat: data.fat,
            fiber: data.fiber || 0,
            iron: data.iron || 0,
            vitaminC: data.vitaminC || 0,
            calcium: data.calcium || 0,
            vitaminD: data.vitaminD || 0,
            vitaminB12: data.vitaminB12 || 0,
            omega3: data.omega3 || 0,
            magnesium: data.magnesium || 0,
            foodItems: data.foodItems,
            photoUrl: data.photoUrl,
            nutritionScore: data.predictionResult?.summary?.overall_score || null,
        }).returning();
        console.log("Meal saved:", newMeal[0].id);

        // 2. Save deficiency predictions
        if (data.predictionResult) {
            const predictions = await db.insert(deficiencyPredictions).values({
                userId,
                mealId: newMeal[0].id,
                ironDefProbability: data.predictionResult.probabilities?.iron_def,
                vitcDefProbability: data.predictionResult.probabilities?.vitc_def,
                proteinDefProbability: data.predictionResult.probabilities?.protein_def,
                calciumDefProbability: data.predictionResult.probabilities?.calcium_def,
                vitdDefProbability: data.predictionResult.probabilities?.vitd_def,
                vitb12DefProbability: data.predictionResult.probabilities?.vitb12_def,
                fiberDefProbability: data.predictionResult.probabilities?.fiber_def,
                omega3DefProbability: data.predictionResult.probabilities?.omega3_def,
                magnesiumDefProbability: data.predictionResult.probabilities?.magnesium_def,
                overallScore: data.predictionResult.summary?.overall_score,
                recommendations: data.predictionResult.suggestions,
            });
            console.log("Predictions saved for meal:", newMeal[0].id);
        }


        // 3. Update or Create Daily Summary
        const today = format(new Date(), "yyyy-MM-dd");
        console.log("Updating summary for date:", today);
        const existingSummary = await db.query.dailySummaries.findFirst({
            where: and(
                eq(dailySummaries.userId, userId),
                eq(dailySummaries.date, today)
            ),
        });

        if (existingSummary) {
            console.log("Updating existing summary:", existingSummary.id);
            await db.update(dailySummaries)
                .set({
                    totalCalories: (existingSummary.totalCalories || 0) + data.calories,
                    totalProtein: (existingSummary.totalProtein || 0) + data.protein,
                    totalCarbs: (existingSummary.totalCarbs || 0) + data.carbs,
                    totalFat: (existingSummary.totalFat || 0) + data.fat,
                    // Micronutrients
                    totalFiber: (existingSummary.totalFiber || 0) + (data.fiber || 0),
                    totalIron: (existingSummary.totalIron || 0) + (data.iron || 0),
                    totalVitaminC: (existingSummary.totalVitaminC || 0) + (data.vitaminC || 0),
                    totalCalcium: (existingSummary.totalCalcium || 0) + (data.calcium || 0),
                    totalVitaminD: (existingSummary.totalVitaminD || 0) + (data.vitaminD || 0),
                    totalVitaminB12: (existingSummary.totalVitaminB12 || 0) + (data.vitaminB12 || 0),
                    totalOmega3: (existingSummary.totalOmega3 || 0) + (data.omega3 || 0),
                    totalMagnesium: (existingSummary.totalMagnesium || 0) + (data.magnesium || 0),

                    mealsLogged: (existingSummary.mealsLogged || 0) + 1,
                    nutritionScore: data.predictionResult?.summary?.overall_score || existingSummary.nutritionScore,
                })
                .where(eq(dailySummaries.id, existingSummary.id));
        } else {
            console.log("Creating new summary for user:", userId);
            await db.insert(dailySummaries).values({
                userId,
                date: today,
                totalCalories: data.calories,
                totalProtein: data.protein,
                totalCarbs: data.carbs,
                totalFat: data.fat,
                // Micronutrients
                totalFiber: data.fiber || 0,
                totalIron: data.iron || 0,
                totalVitaminC: data.vitaminC || 0,
                totalCalcium: data.calcium || 0,
                totalVitaminD: data.vitaminD || 0,
                totalVitaminB12: data.vitaminB12 || 0,
                totalOmega3: data.omega3 || 0,
                totalMagnesium: data.magnesium || 0,

                mealsLogged: 1,
                nutritionScore: data.predictionResult?.summary?.overall_score,
            });
        }
        console.log("Summary sync complete");

        // 4. Update Streaks
        const userStreak = await db.query.streaks.findFirst({
            where: eq(streaks.userId, userId),
        });

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = format(yesterday, "yyyy-MM-dd");

        if (userStreak) {
            if (userStreak.lastLogDate === today) {
                // Already logged today, do nothing to streak
            } else if (userStreak.lastLogDate === yesterdayStr) {
                // Incremental streak
                const newStreak = (userStreak.currentStreak || 0) + 1;
                await db.update(streaks)
                    .set({
                        currentStreak: newStreak,
                        longestStreak: Math.max(newStreak, userStreak.longestStreak || 0),
                        lastLogDate: today,
                        totalDaysLogged: (userStreak.totalDaysLogged || 0) + 1,
                        updatedAt: new Date(),
                    })
                    .where(eq(streaks.userId, userId));
            } else {
                // Streak broken
                await db.update(streaks)
                    .set({
                        currentStreak: 1,
                        lastLogDate: today,
                        totalDaysLogged: (userStreak.totalDaysLogged || 0) + 1,
                        updatedAt: new Date(),
                    })
                    .where(eq(streaks.userId, userId));
            }
        } else {
            // First time logging
            await db.insert(streaks).values({
                userId,
                currentStreak: 1,
                longestStreak: 1,
                lastLogDate: today,
                totalDaysLogged: 1,
            });
        }

        // 5. Check Achievements
        // e.g., First meal achievement
        const existingAchievement = await db.query.achievements.findFirst({
            where: and(
                eq(achievements.userId, userId),
                eq(achievements.achievementType, "first_meal")
            ),
        });

        if (!existingAchievement) {
            await db.insert(achievements).values({
                userId,
                achievementType: "first_meal",
                title: "First Bite",
                description: "You've logged your very first meal!",
                iconName: "Utensils",
                progress: 1,
                target: 1,
                unlockedAt: new Date(),
            });
        }

        return NextResponse.json({
            message: "Meal logged successfully",
            mealId: newMeal[0].id
        });
    } catch (error) {
        console.error("Meal logging error:", error);
        return NextResponse.json({ error: "Failed to log meal" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        const userMeals = await db.query.meals.findMany({
            where: eq(meals.userId, userId),
            orderBy: [desc(meals.loggedAt)],
            limit: 10,
        });

        return NextResponse.json(userMeals);
    } catch (error) {
        console.error("Meals fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch meals" }, { status: 500 });
    }
}
