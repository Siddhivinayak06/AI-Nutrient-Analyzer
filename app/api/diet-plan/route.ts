import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { db } from "@/db";
import { profiles, deficiencyPredictions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = (session.user as any).id;

        // Fetch user profile
        const profile = await db.query.profiles.findFirst({
            where: eq(profiles.userId, userId),
        });

        // Fetch latest prediction for deficiencies
        const latestPrediction = await db.query.deficiencyPredictions.findFirst({
            where: eq(deficiencyPredictions.userId, userId),
            orderBy: [desc(deficiencyPredictions.createdAt)],
        });

        if (!profile) {
            return NextResponse.json({ error: "Profile not found" }, { status: 404 });
        }

        const dietPlan = generateDietPlan(profile, latestPrediction);

        return NextResponse.json(dietPlan);
    } catch (error) {
        console.error("Diet plan generation error:", error);
        return NextResponse.json({ error: "Failed to generate diet plan" }, { status: 500 });
    }
}

function generateDietPlan(profile: any, prediction: any) {
    const dosha = profile.dosha || "VATA";
    const deficiencies = [];
    if (prediction) {
        if (prediction.ironDefProbability > 0.5) deficiencies.push("Iron");
        if (prediction.vitcDefProbability > 0.5) deficiencies.push("Vitamin C");
        if (prediction.proteinDefProbability > 0.5) deficiencies.push("Protein");
        if (prediction.calciumDefProbability > 0.5) deficiencies.push("Calcium");
    }

    const plan = {
        dosha,
        targetCalories: calculateCalories(profile),
        deficiencies,
        weeklyPlan: generateWeeklyMeals(dosha, deficiencies),
        ayurvedicTips: getAyurvedicTips(dosha),
        shoppingList: getShoppingList(dosha, deficiencies),
    };

    return plan;
}

function calculateCalories(profile: any) {
    // Basic Harris-Benedict Equation
    const weight = profile.weight || 70;
    const height = profile.height || 170;
    const age = profile.age || 30;
    const gender = profile.gender || "male";

    let bmr;
    if (gender === "male") {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    const activityFactors: any = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        extra: 1.9,
    };

    const factor = activityFactors[profile.activityLevel || "sedentary"];
    return Math.round(bmr * factor);
}

function generateWeeklyMeals(dosha: string, deficiencies: string[]) {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    const mealTemplates: any = {
        VATA: {
            breakfast: "Warm Oatmeal with Ghee and Nuts",
            lunch: "Kitchari with Steamed Vegetables",
            dinner: "Sweet Potato Soup with Whole Wheat Bread",
            snack: "Soaked Almonds and Dates",
        },
        PITTA: {
            breakfast: "Coconut Milk Porridge with Cooling Fruits",
            lunch: "Lentil Salad with Cucumber Raita",
            dinner: "Mung Bean Stew with Quinoa",
            snack: "Fresh Grapes or Pomegranate",
        },
        KAPHA: {
            breakfast: "Spiced Roasted Apples with Honey",
            lunch: "Spicy Chickpea Curry with Cauliflower Rice",
            dinner: "Baked Tofu with Sautéed Bitter Greens",
            snack: "Baked Kale Chips or Small Apple",
        },
    };

    const template = mealTemplates[dosha];

    return days.map(day => ({
        day,
        meals: {
            breakfast: template.breakfast,
            lunch: deficiencies.includes("Iron") ? `Spinach enriched ${template.lunch}` : template.lunch,
            dinner: deficiencies.includes("Protein") ? `${template.dinner} with added Sprouts` : template.dinner,
        }
    }));
}

function getAyurvedicTips(dosha: string) {
    const tips: any = {
        VATA: [
            "Always eat warm, cooked foods",
            "Maintain regular meal times",
            "Favor sweet, sour, and salty tastes",
            "Avoid cold drinks and raw salads",
        ],
        PITTA: [
            "Avoid spicy, fried, and fermented foods",
            "Eat cooling foods like melons and cucumbers",
            "Favor sweet, bitter, and astringent tastes",
            "Don't skip meals; stay hydrated",
        ],
        KAPHA: [
            "Use warming spices like ginger and black pepper",
            "Eat light, dry, and warm foods",
            "Favor pungent, bitter, and astringent tastes",
            "Minimize dairy and sweets",
        ],
    };
    return tips[dosha];
}

function getShoppingList(dosha: string, deficiencies: string[]) {
    const baseList = {
        VATA: ["Ghee", "Oats", "Sweet Potato", "Zucchini", "Carrots", "Basmati Rice"],
        PITTA: ["Coconut oil", "Mung beans", "Cucumber", "Cooling herbs", "Quinoa"],
        KAPHA: ["Ginger", "Lentils", "Kale", "Apples", "Spices"],
    };

    const nutrients = {
        Iron: ["Spinach", "Lentils", "Beetroot"],
        Protein: ["Tofu", "Sprouts", "Lentils"],
        "Vitamin C": ["Amla", "Orange", "Lemon"],
        Calcium: ["Sesame seeds", "Leafy greens"],
    };

    let list = [...baseList[dosha as keyof typeof baseList]];
    deficiencies.forEach(def => {
        if (nutrients[def as keyof typeof nutrients]) {
            list = [...list, ...nutrients[def as keyof typeof nutrients]];
        }
    });

    return Array.from(new Set(list));
}
