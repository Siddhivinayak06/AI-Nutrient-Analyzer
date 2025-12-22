"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Zap,
  Shield,
  Heart,
  Brain,
  Bone,
  Droplets,
  Leaf,
  RefreshCw,
  Apple,
} from "lucide-react"
import { DietPlanGenerator } from "./diet-plan-generator"
import { useMlAnalysis } from "@/hooks/use-ml-analysis"
import { useProfile } from "./ProfileContext"

interface NutrientData {
  name: string
  current: number
  recommended: number
  unit: string
  status: "deficient" | "adequate" | "excess"
  icon: any
  description: string
  sources: string[]
  ayurvedicNote?: string
}

interface HealthMetric {
  name: string
  value: number
  unit: string
  status: "good" | "warning" | "critical"
  trend: "up" | "down" | "stable"
  description: string
}

const nutrientTemplates = [
  {
    name: "Vitamin D",
    recommended: 600, // IU
    unit: "IU",
    icon: Shield,
    description: "Essential for bone health and immune function",
    sources: ["Sunlight exposure", "Fatty fish", "Fortified foods"],
    ayurvedicNote: "Supports Ojas (vital essence) and strengthens immunity",
  },
  {
    name: "Iron",
    recommended: 18,
    unit: "mg",
    icon: Droplets,
    description: "Crucial for oxygen transport and energy production",
    sources: ["Spinach", "Lentils", "Red meat", "Pumpkin seeds"],
    ayurvedicNote: "Balances Vata and supports healthy blood formation",
  },
  {
    name: "Vitamin B12",
    recommended: 2.4,
    unit: "mcg",
    icon: Brain,
    description: "Important for nerve function and red blood cell formation",
    sources: ["Fish", "Meat", "Dairy", "Nutritional yeast"],
    ayurvedicNote: "Enhances mental clarity and supports nervous system",
  },
  {
    name: "Calcium",
    recommended: 1000,
    unit: "mg",
    icon: Bone,
    description: "Essential for bone and teeth health",
    sources: ["Dairy products", "Leafy greens", "Sesame seeds"],
    ayurvedicNote: "Strengthens bones and supports Kapha constitution",
  },
  {
    name: "Omega-3",
    recommended: 1.1,
    unit: "g",
    icon: Heart,
    description: "Important for heart and brain health",
    sources: ["Fish oil", "Walnuts", "Flax seeds", "Chia seeds"],
    ayurvedicNote: "Reduces inflammation and balances Pitta dosha",
  },
  {
    name: "Magnesium",
    recommended: 400,
    unit: "mg",
    icon: Zap,
    description: "Supports muscle and nerve function, energy production",
    sources: ["Dark chocolate", "Nuts", "Seeds", "Leafy greens"],
    ayurvedicNote: "Calms Vata and supports restful sleep",
  },
  {
    name: "Vitamin C",
    recommended: 75,
    unit: "mg",
    icon: Apple,
    description: "Crucial for iron absorption and tissue repair",
    sources: ["Amla", "Citrus fruits", "Bell peppers"],
    ayurvedicNote: "Supports healthy skin and immunity",
  },
  {
    name: "Fiber",
    recommended: 25,
    unit: "g",
    icon: Leaf,
    description: "Essential for digestive health and blood sugar control",
    sources: ["Whole grains", "Legumes", "Vegetables"],
    ayurvedicNote: "Regulates Apana Vata and supports colon health",
  },
  {
    name: "Protein",
    recommended: 65,
    unit: "g",
    icon: Activity,
    description: "Essential for muscle repair and enzyme production",
    sources: ["Dals", "Nuts", "Seeds", "Dairy"],
    ayurvedicNote: "Provides structural stability and grounds Vata",
  }
]

export function NutrientAnalysisDashboard() {
  const [selectedTab, setSelectedTab] = useState("overview")
  const [showDietPlan, setShowDietPlan] = useState(false)
  const [mlPredictions, setMlPredictions] = useState<any>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [healthStats, setHealthStats] = useState<any>(null)
  const { analyze } = useMlAnalysis()
  const { profile } = useProfile()

  const runMlAnalysis = async () => {
    setIsAnalyzing(true)
    setMlPredictions(null) // Clear old results to show fresh analysis
    try {
      const statsRes = await fetch("/api/dashboard/stats")
      const stats = statsRes.ok ? await statsRes.json() : null
      setHealthStats(stats)
      const today = stats?.today || {}

      const analysisParams = {
        calories: today.calories || 0,
        protein: today.protein || 0,
        carbs: today.carbs || 0,
        fat: today.fat || 0,
        iron: today.iron || 0,
        vitaminC: today.vitaminC || 0,
        calcium: today.calcium || 0,
        vitaminD: today.vitaminD || 0,
        vitaminB12: today.vitaminB12 || 0,
        fiber: today.fiber || 0,
        omega3: today.omega3 || 0,
        magnesium: today.magnesium || 0,
        age: Number(profile?.age) || 30,
        gender: profile?.gender === "male" ? 1 : 0,
        dosha: profile?.dosha || "VATA",
      }

      const predictions = await analyze(analysisParams)
      setMlPredictions(predictions)
    } catch (err) {
      console.error("ML analysis failed:", err)
    } finally {
      setIsAnalyzing(false)
    }
  }

  useEffect(() => {
    const initializeData = async () => {
      setIsAnalyzing(true)
      try {
        // Fetch stats first
        const statsRes = await fetch("/api/dashboard/stats", { cache: "no-store" }) // Added cache: "no-store"
        if (statsRes.ok) {
          const stats = await statsRes.json()
          setHealthStats(stats)
        }

        // Try to fetch latest prediction

        const res = await fetch("/api/ml-predict/latest", { cache: "no-store" }) // Added cache: "no-store"
        if (res.ok) {
          const data = await res.json()
          if (data) {
            setMlPredictions(data)
            setIsAnalyzing(false)

            return
          }
        }


        // If no latest prediction, run analysis
        await runMlAnalysis()
      } catch (error) {
        console.error("Initialization error:", error)
        await runMlAnalysis()
      } finally {
        setIsAnalyzing(false)
      }
    }
    initializeData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getUpdatedNutrientData = () => {
    // If we have no stats yet, just use default/mock structure but with 0 values or keep mock for structure
    // const baseData = mockNutrientData.map(n => ({ ...n, current: 0 })) // This line is not needed if we use healthStats

    // Helper to get current value from stats
    const getCurrent = (name: string) => {
      if (!healthStats?.today) return 0
      const t = healthStats.today
      switch (name) {
        case "Vitamin D": return t.vitaminD || 0
        case "Iron": return t.iron || 0
        case "Vitamin B12": return t.vitaminB12 || 0
        case "Calcium": return t.calcium || 0
        case "Omega-3": return t.omega3 || 0
        case "Magnesium": return t.magnesium || 0
        case "Vitamin C": return t.vitaminC || 0
        case "Fiber": return t.fiber || 0
        case "Protein": return t.protein || 0
        default: return 0
      }
    }

    const nutrientMap: Record<string, string> = {
      "Iron": "iron_def",
      "Vitamin C": "vitc_def",
      "Protein": "protein_def",
      "Calcium": "calcium_def",
      "Vitamin D": "vitd_def",
      "Vitamin B12": "vitb12_def",
      "Fiber": "fiber_def",
      "Omega-3": "omega3_def",
      "Magnesium": "magnesium_def",
    }

    return nutrientTemplates.map((nutrient) => {
      const currentVal = getCurrent(nutrient.name)
      const mlKey = nutrientMap[nutrient.name]

      let status: "deficient" | "adequate" | "excess" | "warning" = "adequate"

      const target = nutrient.recommended
      if (currentVal === 0) {
        status = "deficient"
      } else if (currentVal < target * 0.7) {
        status = "deficient"
      } else if (currentVal < target) {
        status = "warning"
      } else {
        status = "adequate"
      }

      // ML Override
      let mlNote = nutrient.ayurvedicNote
      if (mlPredictions && mlPredictions.probabilities && mlKey) {
        const prob = mlPredictions.probabilities[mlKey]
        const risk = mlPredictions.risk_assessment?.[mlKey]

        if (prob > 0.5) {
          mlNote = (mlNote ? mlNote + " • " : "") + `AI Analysis: ${Math.round(prob * 100)}% risk detected`
        }

        if (risk === "high" || risk === "critical") status = "deficient"
        else if (risk === "moderate") status = "warning"
        else if (risk === "low") status = "adequate"
      }

      return {
        ...nutrient,
        current: currentVal,
        status,
        ayurvedicNote: mlNote,
      } as NutrientData
    })
  }

  const getHealthMetrics = (): HealthMetric[] => {
    if (!healthStats?.today) return []

    const t = healthStats.today
    const getScore = (val: number, target: number) => Math.min(Math.round((val / target) * 100), 100)

    return [
      {
        name: "Energy Level",
        value: getScore((t.iron || 0) + (t.vitaminB12 || 0) / 10, 20), // Simple proxy
        unit: "%",
        status: "good",
        trend: "stable",
        description: "Based on Iron and B12 levels",
      },
      {
        name: "Digestive Health",
        value: getScore(t.fiber || 0, 25),
        unit: "%",
        status: "warning",
        trend: "stable",
        description: "Influenced by fiber intake",
      },
      {
        name: "Immune Strength",
        value: getScore((t.vitaminC || 0) + (t.vitaminD || 0) / 10, 90),
        unit: "%",
        status: "warning",
        trend: "stable",
        description: "Based on Vitamin C and D levels",
      },
      {
        name: "Bone Health",
        value: getScore(t.calcium || 0, 1000),
        unit: "%",
        status: "good",
        trend: "stable",
        description: "Calcium and vitamin D status",
      },
    ]
  }

  const updatedNutrientData = getUpdatedNutrientData()
  const healthMetrics = getHealthMetrics()

  const deficientNutrients = updatedNutrientData.filter((n) => n.status === "deficient")
  const adequateNutrients = updatedNutrientData.filter((n) => n.status === "adequate")

  const getStatusColor = (status: string) => {
    switch (status) {
      case "deficient":
      case "critical":
        return "text-red-600 bg-red-50"
      case "warning":
        return "text-yellow-600 bg-yellow-50"
      case "adequate":
      case "good":
        return "text-green-600 bg-green-50"
      case "excess":
        return "text-orange-600 bg-orange-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "deficient":
      case "critical":
        return <AlertTriangle className="h-4 w-4" />
      case "warning":
        return <AlertTriangle className="h-4 w-4" />
      case "adequate":
      case "good":
        return <CheckCircle className="h-4 w-4" />
      case "excess":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <Activity className="h-4 w-4 text-gray-600" />
    }
  }

  if (showDietPlan) {
    return <DietPlanGenerator />
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Nutrient Analysis</h1>
          <p className="text-muted-foreground">
            AI-powered insights combining modern nutrition science with Ayurvedic wisdom
          </p>
          <div className="flex justify-center items-center gap-4 mt-4">
            {isAnalyzing && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Running ML analysis...
              </div>
            )}
            {mlPredictions && (
              <Badge variant="secondary" className="bg-green-50 text-green-700">
                <Brain className="h-3 w-3 mr-1" />
                ML Analysis Complete
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={runMlAnalysis} disabled={isAnalyzing}>
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh Analysis
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{deficientNutrients.length}</div>
                <p className="text-sm text-muted-foreground">Deficiencies</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{adequateNutrients.length}</div>
                <p className="text-sm text-muted-foreground">Adequate</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {mlPredictions
                    ? Math.round(
                      (1 -
                        (mlPredictions.probabilities?.iron_def +
                          mlPredictions.probabilities?.vitc_def +
                          mlPredictions.probabilities?.protein_def) /
                        3) *
                      100,
                    )
                    : 72}
                  %
                </div>
                <p className="text-sm text-muted-foreground">ML Health Score</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{profile?.dosha || "VATA"}</div>
                <p className="text-sm text-muted-foreground">Primary Dosha</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="nutrients">Nutrients</TabsTrigger>
            <TabsTrigger value="health">Health Metrics</TabsTrigger>
            <TabsTrigger value="ayurvedic">Ayurvedic View</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {mlPredictions && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-600" />
                    AI-Powered Insights
                  </CardTitle>
                  <CardDescription>Machine learning analysis of your nutritional status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Iron Deficiency Risk</span>
                        <Badge variant={mlPredictions.probabilities?.iron_def > 0.5 ? "destructive" : "secondary"}>
                          {Math.round(mlPredictions.probabilities?.iron_def * 100)}%
                        </Badge>
                      </div>
                      <Progress value={mlPredictions.probabilities?.iron_def * 100} className="h-2" />
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Vitamin C Risk</span>
                        <Badge variant={mlPredictions.probabilities?.vitc_def > 0.5 ? "destructive" : "secondary"}>
                          {Math.round(mlPredictions.probabilities?.vitc_def * 100)}%
                        </Badge>
                      </div>
                      <Progress value={mlPredictions.probabilities?.vitc_def * 100} className="h-2" />
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Protein Risk</span>
                        <Badge variant={mlPredictions.probabilities?.protein_def > 0.5 ? "destructive" : "secondary"}>
                          {Math.round(mlPredictions.probabilities?.protein_def * 100)}%
                        </Badge>
                      </div>
                      <Progress value={mlPredictions.probabilities?.protein_def * 100} className="h-2" />
                    </div>
                  </div>

                  {mlPredictions.suggestions && mlPredictions.suggestions.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium">AI Recommendations:</h4>
                      {mlPredictions.suggestions.map((suggestion: string, index: number) => (
                        <Alert key={index}>
                          <Brain className="h-4 w-4" />
                          <AlertDescription>{suggestion}</AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  Priority Actions
                </CardTitle>
                <CardDescription>
                  {mlPredictions
                    ? "ML-enhanced recommendations for maximum impact"
                    : "Address these deficiencies first for maximum impact"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {deficientNutrients.slice(0, 3).map((nutrient, index) => {
                  const Icon = nutrient.icon
                  return (
                    <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="bg-red-50 p-2 rounded-full">
                        <Icon className="h-5 w-5 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{nutrient.name}</h4>
                          <Badge variant="destructive" className="text-xs">
                            {Math.round(((nutrient.recommended - nutrient.current) / nutrient.recommended) * 100)}%
                            below
                          </Badge>
                          {mlPredictions && (
                            <Badge variant="outline" className="text-xs">
                              ML Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{nutrient.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {nutrient.sources.slice(0, 3).map((source, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {source}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Health Metrics Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {healthMetrics.length > 0 ? (
                    healthMetrics.map((metric, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{metric.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm">
                              {metric.value}
                              {metric.unit}
                            </span>
                            {getTrendIcon(metric.trend)}
                          </div>
                        </div>
                        <Progress value={metric.value} className="h-2" />
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                      <Zap className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No data logged today yet.</p>
                      <Button variant="link" size="sm" onClick={() => window.location.href = '/dashboard/tracker'}>
                        Log your first meal
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Personalized Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Alert>
                      <Leaf className="h-4 w-4" />
                      <AlertDescription>
                        <strong>For your Vata constitution:</strong> Focus on warm, cooked foods and regular meal times
                        to support digestion and energy stability.
                      </AlertDescription>
                    </Alert>
                    <Alert>
                      <Shield className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Immune Support:</strong> Increase vitamin D through sunlight exposure and consider
                        supplementation during winter months.
                      </AlertDescription>
                    </Alert>
                    <Alert>
                      <Heart className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Heart Health:</strong> Add omega-3 rich foods like walnuts and flax seeds to your daily
                        routine.
                      </AlertDescription>
                    </Alert>
                    {mlPredictions?.suggestions?.slice(0, 2).map((suggestion: string, index: number) => (
                      <Alert key={index}>
                        <Brain className="h-4 w-4" />
                        <AlertDescription>
                          <strong>AI Insight:</strong> {suggestion}
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="nutrients" className="space-y-6">
            {isAnalyzing && (
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4">
              {updatedNutrientData.map((nutrient, index) => {
                const Icon = nutrient.icon
                const percentage = (nutrient.current / nutrient.recommended) * 100

                return (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-full ${getStatusColor(nutrient.status)}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold">{nutrient.name}</h3>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(nutrient.status)}>
                                {getStatusIcon(nutrient.status)}
                                <span className="ml-1 capitalize">{nutrient.status}</span>
                              </Badge>
                              {mlPredictions && (
                                <Badge variant="outline" className="text-xs">
                                  <Brain className="h-3 w-3 mr-1" />
                                  ML Analyzed
                                </Badge>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{nutrient.description}</p>

                          <div className="space-y-2 mb-3">
                            <div className="flex justify-between text-sm">
                              <span>
                                Current: {nutrient.current} {nutrient.unit}
                              </span>
                              <span>
                                Target: {nutrient.recommended} {nutrient.unit}
                              </span>
                            </div>
                            <Progress value={Math.min(percentage, 100)} className="h-2" />
                          </div>

                          <div className="space-y-2">
                            <div>
                              <h4 className="text-sm font-medium mb-1">Best Sources:</h4>
                              <div className="flex flex-wrap gap-1">
                                {nutrient.sources.map((source, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {source}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            {nutrient.ayurvedicNote && (
                              <div className="bg-muted/50 p-3 rounded-lg">
                                <p className="text-sm">
                                  <strong>Ayurvedic Insight:</strong> {nutrient.ayurvedicNote}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="health" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {healthMetrics.length > 0 ? (
                healthMetrics.map((metric, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{metric.name}</CardTitle>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold">
                            {metric.value}
                            {metric.unit}
                          </span>
                          {getTrendIcon(metric.trend)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Progress value={metric.value} className="h-3 mb-4" />
                      <p className="text-sm text-muted-foreground">{metric.description}</p>
                      <Badge className={`mt-3 ${getStatusColor(metric.status)}`}>
                        {getStatusIcon(metric.status)}
                        <span className="ml-1 capitalize">{metric.status}</span>
                      </Badge>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-2 py-20 text-center">
                  <p className="text-muted-foreground">Log data to see health metrics analysis.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="ayurvedic" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-primary" />
                  Ayurvedic Nutritional Wisdom
                </CardTitle>
                <CardDescription>Traditional insights to complement your modern nutrient analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    {profile?.dosha === "PITTA" ? (
                      <>
                        <h3 className="font-semibold text-orange-600">Pitta Balance</h3>
                        <p className="text-sm text-muted-foreground">
                          Your dominant dosha needs cooling, soothing foods and moderation.
                        </p>
                        <ul className="text-sm space-y-1">
                          <li>• Cool, refreshing meals</li>
                          <li>• Sweet, bitter, astringent tastes</li>
                          <li>• Avoid excessive spices/heat</li>
                          <li>• Stay hydrated with cool water</li>
                        </ul>
                      </>
                    ) : profile?.dosha === "KAPHA" ? (
                      <>
                        <h3 className="font-semibold text-green-600">Kapha Balance</h3>
                        <p className="text-sm text-muted-foreground">
                          Your dominant dosha needs light, warming, and stimulating foods.
                        </p>
                        <ul className="text-sm space-y-1">
                          <li>• Light, dry, warm meals</li>
                          <li>• Pungent, bitter, astringent tastes</li>
                          <li>• Favor ginger and black pepper</li>
                          <li>• Avoid heavy, oily, cold foods</li>
                        </ul>
                      </>
                    ) : (
                      <>
                        <h3 className="font-semibold text-blue-600">Vata Balance</h3>
                        <p className="text-sm text-muted-foreground">
                          Your dominant dosha needs grounding, warming foods and regular routines.
                        </p>
                        <ul className="text-sm space-y-1">
                          <li>• Warm, cooked meals</li>
                          <li>• Sweet, sour, salty tastes</li>
                          <li>• Regular meal times</li>
                          <li>• Adequate healthy fats</li>
                        </ul>
                      </>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold text-red-600">Agni (Digestive Fire)</h3>
                    <p className="text-sm text-muted-foreground">
                      Your digestive capacity influences nutrient absorption.
                    </p>
                    <ul className="text-sm space-y-1">
                      <li>• Eat when hungry</li>
                      <li>• Avoid cold drinks with meals</li>
                      <li>• Include digestive spices</li>
                      <li>• Don't overeat</li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold text-green-600">Seasonal Eating</h3>
                    <p className="text-sm text-muted-foreground">Adjust your diet according to seasonal changes.</p>
                    <ul className="text-sm space-y-1">
                      <li>• Spring: Light, detoxifying</li>
                      <li>• Summer: Cool, hydrating</li>
                      <li>• Fall: Warm, grounding</li>
                      <li>• Winter: Nourishing, warming</li>
                    </ul>
                  </div>
                </div>

                <Alert>
                  <Leaf className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Holistic Approach:</strong> While addressing nutrient deficiencies is important, Ayurveda
                    emphasizes that how you eat is as important as what you eat. Practice mindful eating, proper food
                    combining, and eating in a peaceful environment for optimal digestion and absorption.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
