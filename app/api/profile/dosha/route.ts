import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const { dosha } = await request.json();

        // Check if profile exists
        const existingProfile = await db.query.profiles.findFirst({
            where: eq(profiles.userId, userId),
        });

        if (existingProfile) {
            await db
                .update(profiles)
                .set({ dosha: dosha.toUpperCase(), updatedAt: new Date() })
                .where(eq(profiles.userId, userId));
        } else {
            await db.insert(profiles).values({
                userId,
                dosha: dosha.toUpperCase(),
                updatedAt: new Date(),
            });
        }

        return NextResponse.json({ message: "Dosha saved successfully" });
    } catch (error) {
        console.error("Dosha save error:", error);
        return NextResponse.json({ error: "Failed to save dosha" }, { status: 500 });
    }
}
