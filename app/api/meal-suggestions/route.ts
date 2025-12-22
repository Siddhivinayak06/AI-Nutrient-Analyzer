import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { db } from "@/db";
import { profiles, deficiencyPredictions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        // Fetch user profile for Dosha
        const profile = await db.query.profiles.findFirst({
            where: eq(profiles.userId, userId),
        });

        // Fetch latest prediction for deficiencies
        const latestPrediction = await db.query.deficiencyPredictions.findFirst({
            where: eq(deficiencyPredictions.userId, userId),
            orderBy: [desc(deficiencyPredictions.createdAt)],
        });

        const dosha = profile?.dosha || "VATA";
        const suggestions = generateSuggestions(dosha, latestPrediction);

        return NextResponse.json(suggestions);
    } catch (error) {
        console.error("Meal suggestions error:", error);
        return NextResponse.json({ error: "Failed to fetch suggestions" }, { status: 500 });
    }
}

function generateSuggestions(dosha: string, prediction: any) {
    const deficiencies = [];
    if (prediction) {
        if (prediction.ironDefProbability > 0.5) deficiencies.push("Iron");
        if (prediction.vitcDefProbability > 0.5) deficiencies.push("Vitamin C");
        if (prediction.proteinDefProbability > 0.5) deficiencies.push("Protein");
        if (prediction.calciumDefProbability > 0.5) deficiencies.push("Calcium");
        if (prediction.vitdDefProbability > 0.5) deficiencies.push("Vitamin D");
    }

    const allSuggestions = [
        {
            id: "1",
            name: "Spinach and Mung Dal Khichdi",
            description: "A warming, grounding meal rich in iron and protein.",
            nutrients: ["Iron", "Protein", "Fiber"],
            dosha: ["VATA", "PITTA", "KAPHA"],
            reason: "High in Iron to address your detected deficiency.",
            priority: deficiencies.includes("Iron") ? "high" : "medium",
        },
        {
            id: "2",
            name: "Citrus Amla Salad",
            description: "Fresh amla and oranges to boost Vitamin C absorption.",
            nutrients: ["Vitamin C", "Antioxidants"],
            dosha: ["PITTA"],
            reason: "Boosts Vitamin C to help with iron absorption.",
            priority: deficiencies.includes("Vitamin C") ? "high" : "low",
        },
        {
            id: "3",
            name: "Roasted Sesame & Chickpea Bowl",
            description: "A calcium-dense meal with warming spices.",
            nutrients: ["Calcium", "Protein"],
            dosha: ["VATA", "KAPHA"],
            reason: "Excellent source of Calcium for bone health.",
            priority: deficiencies.includes("Calcium") ? "high" : "medium",
        },
        {
            id: "4",
            name: "Sprouted Moong Salad",
            description: "Light and protein-rich sprouts with lime.",
            nutrients: ["Protein", "Vitamin C"],
            dosha: ["KAPHA", "PITTA"],
            reason: "Lean protein source with Vitamin C.",
            priority: deficiencies.includes("Protein") ? "high" : "medium",
        },
        {
            id: "5",
            name: "Pumpkin Soup with Pumpkin Seeds",
            description: "Grounding and rich in Vitamin A and Zinc.",
            nutrients: ["Vitamin A", "Zinc", "Iron"],
            dosha: ["VATA"],
            reason: "Grounding for Vata and provides essential minerals.",
            priority: dosha === "VATA" ? "high" : "medium",
        }
    ];

    // Filter by Dosha first, then prioritize by deficiency
    const filtered = allSuggestions.filter(s => s.dosha.includes(dosha));

    // Sort so high priority comes first
    return filtered.sort((a, b) => {
        if (a.priority === "high" && b.priority !== "high") return -1;
        if (a.priority !== "high" && b.priority === "high") return 1;
        return 0;
    });
}
