import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"
import { db } from "@/db"
import { deficiencyPredictions, profiles } from "@/db/schema"
import { eq } from "drizzle-orm"

interface MealRequest {
  calories: number
  protein: number
  carbs: number
  fat: number
  iron?: number
  vitaminC?: number
  calcium?: number
  vitaminD?: number
  vitaminB12?: number
  fiber?: number
  age?: number
  gender?: number // 0 female, 1 male
  dosha?: string // 'VATA', 'PITTA', 'KAPHA'
  mealId?: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = (session.user as any).id
    const payload: MealRequest = await request.json()

    // Enrich payload with user profile if not provided
    if (!payload.age || !payload.dosha) {
      const profile = await db.query.profiles.findFirst({
        where: eq(profiles.userId, userId),
      })
      if (profile) {
        payload.age = profile.age || payload.age
        payload.gender = profile.gender === "male" ? 1 : 0
        payload.dosha = profile.dosha || payload.dosha
      }
    }

    // Call ML service (FastAPI microservice)
    const mlServiceUrl = process.env.ML_SERVICE_URL || "http://localhost:8000"

    const mlResponse = await fetch(`${mlServiceUrl}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!mlResponse.ok) {
      const errorText = await mlResponse.text()
      console.error("ML service error:", errorText)
      return NextResponse.json({ error: "ML service error", detail: errorText }, { status: 502 })
    }

    const predictions = await mlResponse.json()

    // Persist prediction to DB
    try {
      await db.insert(deficiencyPredictions).values({
        userId,
        mealId: payload.mealId || null,
        ironDefProbability: predictions.probabilities.iron_def || 0,
        vitcDefProbability: predictions.probabilities.vitc_def || 0,
        proteinDefProbability: predictions.probabilities.protein_def || 0,
        calciumDefProbability: predictions.probabilities.calcium_def || 0,
        vitdDefProbability: predictions.probabilities.vitd_def || 0,
        vitb12DefProbability: predictions.probabilities.vitb12_def || 0,
        fiberDefProbability: predictions.probabilities.fiber_def || 0,
        omega3DefProbability: predictions.probabilities.omega3_def || 0,
        magnesiumDefProbability: predictions.probabilities.magnesium_def || 0,
        overallScore: predictions.summary.overall_score || 0,
        recommendations: predictions.suggestions || [],
      })
    } catch (dbError) {
      console.error("Failed to save prediction to DB:", dbError)
      // We still return the predictions even if DB save fails
    }

    return NextResponse.json(predictions)
  } catch (error) {
    console.error("ML prediction error:", error)
    return NextResponse.json({ error: "Failed to get ML predictions" }, { status: 500 })
  }
}
