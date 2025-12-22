import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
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
        const data = await request.json();

        // Check if profile exists
        const existingProfile = await db.query.profiles.findFirst({
            where: eq(profiles.userId, userId),
        });

        if (existingProfile) {
            // Update existing profile
            await db
                .update(profiles)
                .set({
                    age: data.age ? parseInt(data.age) : null,
                    gender: data.gender,
                    height: data.height ? parseFloat(data.height) : null,
                    weight: data.weight ? parseFloat(data.weight) : null,
                    activityLevel: data.activityLevel,
                    healthConcerns: data.healthConcerns,
                    dietaryRestrictions: data.dietaryRestrictions,
                    allergies: data.allergies,
                    sleepHours: data.sleepHours,
                    stressLevel: data.stressLevel,
                    updatedAt: new Date(),
                })
                .where(eq(profiles.userId, userId));
        } else {
            // Create new profile
            await db.insert(profiles).values({
                userId,
                age: data.age ? parseInt(data.age) : null,
                gender: data.gender,
                height: data.height ? parseFloat(data.height) : null,
                weight: data.weight ? parseFloat(data.weight) : null,
                activityLevel: data.activityLevel,
                healthConcerns: data.healthConcerns,
                dietaryRestrictions: data.dietaryRestrictions,
                allergies: data.allergies,
                sleepHours: data.sleepHours,
                stressLevel: data.stressLevel,
            });
        }

        return NextResponse.json({ message: "Profile saved successfully" });
    } catch (error) {
        console.error("Profile save error:", error);
        return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        const profile = await db.query.profiles.findFirst({
            where: eq(profiles.userId, userId),
        });

        return NextResponse.json(profile || {});
    } catch (error) {
        console.error("Profile fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
    }
}
