import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { db } from "@/db";
import { healthLogs } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { format } from "date-fns";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type");
        const limit = parseInt(searchParams.get("limit") || "50");

        let query = db.query.healthLogs.findMany({
            where: eq(healthLogs.userId, userId),
            orderBy: [desc(healthLogs.date), desc(healthLogs.createdAt)],
            limit: limit,
        });

        if (type) {
            query = db.query.healthLogs.findMany({
                where: and(
                    eq(healthLogs.userId, userId),
                    eq(healthLogs.type, type)
                ),
                orderBy: [desc(healthLogs.date), desc(healthLogs.createdAt)],
                limit: limit,
            });
        }

        const logs = await query;
        return NextResponse.json(logs);
    } catch (error) {
        console.error("Health logs fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch health logs" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const data = await req.json();

        const newLog = await db.insert(healthLogs).values({
            userId,
            date: data.date || format(new Date(), "yyyy-MM-dd"),
            type: data.type,
            value: data.value ? parseFloat(data.value) : null,
            notes: data.notes,
            tags: data.tags || [],
        }).returning();

        return NextResponse.json(newLog[0]);
    } catch (error) {
        console.error("Health log creation error:", error);
        return NextResponse.json({ error: "Failed to save health log" }, { status: 500 });
    }
}
