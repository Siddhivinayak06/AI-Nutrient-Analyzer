import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { db } from "@/db";
import { achievements } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        const userAchievements = await db.query.achievements.findMany({
            where: eq(achievements.userId, userId),
            orderBy: [desc(achievements.unlockedAt)],
        });

        // Map database achievements to frontend Achievement interface
        const mappedAchievements = userAchievements.map(a => ({
            id: a.id,
            type: a.achievementType,
            title: a.title,
            description: a.description,
            icon: a.iconName?.toLowerCase() || "star",
            progress: a.progress || 0,
            target: a.target || 1,
            unlockedAt: a.unlockedAt,
        }));

        return NextResponse.json(mappedAchievements);
    } catch (error) {
        console.error("Achievements fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch achievements" }, { status: 500 });
    }
}
