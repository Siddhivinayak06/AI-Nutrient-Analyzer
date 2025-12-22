"use client";

import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NutritionScore } from "@/components/gamification/nutrition-score";
import { StreakDisplay } from "@/components/gamification/streak-display";
import { Achievements } from "@/components/gamification/achievements";
import { NutrientAnalysisDashboard } from "@/components/nutrient-analysis-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { Apple, Target, TrendingUp, Utensils } from "lucide-react";
import { useState, useEffect } from "react";
import { AlertBanner } from "@/components/notifications/alert-banner";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/api/dashboard/stats");
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoadingStats(false);
      }
    }

    if (status === "authenticated") {
      fetchStats();
    }
  }, [status]);

  if (status === "loading" || loadingStats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      <AlertBanner />

      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {session?.user?.name || "User"}!
        </h1>
        <p className="text-muted-foreground">
          Here's your personalized nutrition overview
        </p>
      </div>

      {/* Top Stats Row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today's Calories</CardTitle>
            <Apple className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(stats?.today?.calories || 0)}</div>
            <p className="text-xs text-muted-foreground">of {stats?.today?.targetCalories || 2000} target</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Meals Logged</CardTitle>
            <Utensils className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.today?.mealsLogged || 0}</div>
            <p className="text-xs text-muted-foreground">today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Nutrient Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.today?.nutritionScore || 0}%</div>
            <p className="text-xs text-muted-foreground">latest meal score</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{stats?.streak?.current || 0}</div>
            <p className="text-xs text-muted-foreground">days in a row</p>
          </CardContent>
        </Card>
      </div>

      {/* Gamification Row */}
      <div className="grid md:grid-cols-2 gap-6">
        <NutritionScore score={stats?.today?.nutritionScore || 0} label="Current Nutrition Quality" size="lg" />
        <StreakDisplay
          currentStreak={stats?.streak?.current || 0}
          longestStreak={stats?.streak?.longest || 0}
          totalDaysLogged={stats?.streak?.totalDays || 0}
        />
      </div>

      {/* Achievements */}
      <Achievements />

      {/* Main Analysis Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle>Nutrient Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <NutrientAnalysisDashboard />
        </CardContent>
      </Card>
    </div>
  );
}
