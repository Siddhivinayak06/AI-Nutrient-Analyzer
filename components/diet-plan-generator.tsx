"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Clock,
  Leaf,
  Flame,
  Shield,
  Heart,
  CheckCircle,
  Activity,
  Utensils,
  Moon,
  Plus,
  Download,
  Share,
  Wind,
  Mountain
} from "lucide-react"

const doshaIcons = {
  VATA: Wind,
  PITTA: Flame,
  KAPHA: Mountain,
};

const doshaColors = {
  VATA: "text-blue-600 bg-blue-50",
  PITTA: "text-red-600 bg-red-50",
  KAPHA: "text-green-600 bg-green-50",
};

export function DietPlanGenerator() {
  const [activeTab, setActiveTab] = useState("daily")
  const [plan, setPlan] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDietPlan()
  }, [])

  const fetchDietPlan = async () => {
    try {
      const response = await fetch("/api/diet-plan")
      if (response.ok) {
        const data = await response.json()
        setPlan(data)
      }
    } catch (error) {
      console.error("Failed to fetch diet plan:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full" />
        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="h-64 col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    )
  }

  if (!plan) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Activity className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-20" />
          <p className="text-muted-foreground">Please complete your profile to generate a diet plan.</p>
          <Button variant="outline" className="mt-4" onClick={() => window.location.href = "/dashboard/profile"}>
            Go to Profile
          </Button>
        </CardContent>
      </Card>
    )
  }

  const DoshaIcon = plan.dosha ? doshaIcons[plan.dosha as keyof typeof doshaIcons] : Activity;
  const doshaColorClass = plan.dosha ? doshaColors[plan.dosha as keyof typeof doshaColors] : "";

  return (
    <div className="space-y-6">
      {/* Plan Header */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-none">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                Your Personalized {plan.dosha} Diet Plan
                <DoshaIcon className={`h-6 w-6 ${plan.dosha ? doshaColors[plan.dosha as keyof typeof doshaColors].split(' ')[0] : ""}`} />
              </CardTitle>
              <CardDescription>
                Optimized for your constitution and current nutritional needs
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Target Calories</div>
              <div className="text-3xl font-bold text-green-700">{plan.targetCalories} kcal</div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="daily">Daily Plan</TabsTrigger>
          <TabsTrigger value="nutrition">Nutrition Highlights</TabsTrigger>
          <TabsTrigger value="shopping">Shopping List</TabsTrigger>
          <TabsTrigger value="tips">Ayurvedic Tips</TabsTrigger>
        </TabsList>

        {/* Daily Plan Tab */}
        <TabsContent value="daily" className="mt-6">
          <div className="grid md:grid-cols-7 gap-4">
            {plan.weeklyPlan.map((day: any, index: number) => (
              <Card key={index} className={index === 0 ? "border-green-200 bg-green-50/30" : ""}>
                <CardHeader className="p-4">
                  <CardTitle className="text-sm font-bold text-center uppercase">{day.day.substring(0, 3)}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Breakfast</span>
                    <p className="text-xs font-medium leading-tight">{day.meals.breakfast}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Lunch</span>
                    <p className="text-xs font-medium leading-tight">{day.meals.lunch}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Dinner</span>
                    <p className="text-xs font-medium leading-tight">{day.meals.dinner}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Nutrition Highlights Tab */}
        <TabsContent value="nutrition" className="mt-6 space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Macro Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Protein</span>
                    <span className="font-medium">25%</span>
                  </div>
                  <Progress value={25} className="h-2 bg-blue-100" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Carbohydrates</span>
                    <span className="font-medium">50%</span>
                  </div>
                  <Progress value={50} className="h-2 bg-orange-100" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Healthy Fats</span>
                    <span className="font-medium">25%</span>
                  </div>
                  <Progress value={25} className="h-2 bg-yellow-100" />
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Nutrient Focus</CardTitle>
                <CardDescription>Based on your recent analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {plan.deficiencies.length > 0 ? plan.deficiencies.map((पोषक: string, idx: number) => (
                    <div key={idx} className="p-4 border rounded-lg bg-green-50 text-center">
                      <div className="font-bold text-green-700">{पोषक}</div>
                      <div className="text-[10px] text-green-600 uppercase">Priority</div>
                    </div>
                  )) : (
                    <div className="col-span-4 p-4 text-center text-muted-foreground">
                      No critical deficiencies detected. Keep up the balanced diet!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Shopping List Tab */}
        <TabsContent value="shopping" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekend Shopping List</CardTitle>
              <CardDescription>Everything you need for the week ahead</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-bold mb-3 flex items-center gap-2">
                    <Utensils className="h-4 w-4" />
                    Essential Foods
                  </h4>
                  <ul className="space-y-2">
                    {plan.shoppingList.map((item: string, idx: number) => (
                      <li key={idx} className="text-sm flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ayurvedic Tips Tab */}
        <TabsContent value="tips" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-orange-500" />
                  Ayurvedic Eating Principles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  {plan.ayurvedicTips.map((tip: string, idx: number) => (
                    <li key={idx} className="flex gap-3">
                      <div className="h-6 w-6 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs shrink-0">
                        {idx + 1}
                      </div>
                      <p className="text-sm">{tip}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Moon className="h-5 w-5 text-blue-500" />
                  Optimal Routine
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex justify-between border-b pb-2">
                  <span className="font-medium">Breakfast Time</span>
                  <span className="text-muted-foreground">7:00 AM - 8:30 AM</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="font-medium">Main Meal (Lunch)</span>
                  <span className="text-muted-foreground">12:00 PM - 1:30 PM</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="font-medium">Light Dinner</span>
                  <span className="text-muted-foreground">6:30 PM - 7:30 PM</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="font-medium">Sleep Time</span>
                  <span className="text-muted-foreground">Before 10:30 PM</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center gap-4 mt-8">
        <Button variant="outline" size="lg">
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
        <Button variant="outline" size="lg">
          <Share className="mr-2 h-4 w-4" />
          Share Plan
        </Button>
        <Button size="lg" onClick={() => (window as any).location.href = "/dashboard/history"}>
          View History
        </Button>
      </div>
    </div>
  )
}
