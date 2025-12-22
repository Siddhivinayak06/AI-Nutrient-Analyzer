import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/db";
import { users, profiles, dailySummaries, meals, deficiencyPredictions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        const profileData = await db.query.profiles.findFirst({
            where: eq(profiles.userId, userId),
        });

        const summariesData = await db.query.dailySummaries.findMany({
            where: eq(dailySummaries.userId, userId),
        });

        const mealsData = await db.query.meals.findMany({
            where: eq(meals.userId, userId),
            limit: 5,
        });

        const predictionsData = await db.query.deficiencyPredictions.findMany({
            where: eq(deficiencyPredictions.userId, userId),
            limit: 5,
        });

        return NextResponse.json({
            userId,
            profile: profileData || "No profile found",
            summaries: summariesData,
            meals: mealsData,
            predictions: predictionsData,
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
