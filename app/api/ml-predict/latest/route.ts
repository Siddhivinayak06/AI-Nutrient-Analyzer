import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { db } from "@/db";
import { deficiencyPredictions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        // Get the latest prediction for this user
        const latest = await db.query.deficiencyPredictions.findFirst({
            where: eq(deficiencyPredictions.userId, userId),
            orderBy: [desc(deficiencyPredictions.createdAt)],
        });

        if (!latest) {
            return NextResponse.json(null);
        }

        // Map back to the format the frontend expects
        return NextResponse.json({
            probabilities: {
                iron_def: latest.ironDefProbability,
                vitc_def: latest.vitcDefProbability,
                protein_def: latest.proteinDefProbability,
                calcium_def: latest.calciumDefProbability,
                vitd_def: latest.vitdDefProbability,
                vitb12_def: latest.vitb12DefProbability,
                fiber_def: latest.fiberDefProbability,
                omega3_def: latest.omega3DefProbability,
                magnesium_def: latest.magnesiumDefProbability,
            },
            risk_assessment: {
                iron_def: getRiskLevel(latest.ironDefProbability || 0),
                vitc_def: getRiskLevel(latest.vitcDefProbability || 0),
                protein_def: getRiskLevel(latest.proteinDefProbability || 0),
                calcium_def: getRiskLevel(latest.calciumDefProbability || 0),
                vitd_def: getRiskLevel(latest.vitdDefProbability || 0),
                vitb12_def: getRiskLevel(latest.vitb12DefProbability || 0),
                fiber_def: getRiskLevel(latest.fiberDefProbability || 0),
                omega3_def: getRiskLevel(latest.omega3DefProbability || 0),
                magnesium_def: getRiskLevel(latest.magnesiumDefProbability || 0),
            },
            suggestions: latest.recommendations,
            summary: {
                overall_score: latest.overallScore
            }
        });
    } catch (error) {
        console.error("Latest prediction fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch latest prediction" }, { status: 500 });
    }
}

function getRiskLevel(probability: number) {
    if (probability < 0.25) return "low";
    if (probability < 0.5) return "moderate";
    if (probability < 0.75) return "high";
    return "critical";
}
