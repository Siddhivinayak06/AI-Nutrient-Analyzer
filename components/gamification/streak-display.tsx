"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, Calendar, Trophy, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakDisplayProps {
    currentStreak: number;
    longestStreak: number;
    totalDaysLogged: number;
    lastLogDate?: Date;
}

export function StreakDisplay({
    currentStreak = 7,
    longestStreak = 14,
    totalDaysLogged = 30,
    lastLogDate,
}: Partial<StreakDisplayProps>) {
    const isOnFire = currentStreak >= 7;
    const isNewRecord = currentStreak >= longestStreak && currentStreak > 0;

    return (
        <Card className={cn(isOnFire && "border-orange-500/50 bg-orange-500/5")}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Flame className={cn("h-5 w-5", isOnFire ? "text-orange-500" : "text-muted-foreground")} />
                    Logging Streak
                    {isNewRecord && (
                        <Badge variant="secondary" className="ml-2 bg-yellow-500/20 text-yellow-600">
                            <Trophy className="h-3 w-3 mr-1" />
                            New Record!
                        </Badge>
                    )}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {/* Main Streak Display */}
                <div className="flex items-center justify-center mb-6">
                    <div className="text-center">
                        <div className={cn(
                            "text-6xl font-bold",
                            isOnFire ? "text-orange-500" : "text-primary"
                        )}>
                            {currentStreak}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {currentStreak === 1 ? "day" : "days"} in a row
                        </div>
                    </div>
                    {isOnFire && (
                        <div className="ml-4 text-4xl animate-pulse">🔥</div>
                    )}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                        <Trophy className="h-5 w-5 mx-auto mb-1 text-yellow-500" />
                        <div className="text-lg font-bold">{longestStreak}</div>
                        <div className="text-xs text-muted-foreground">Best Streak</div>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                        <Calendar className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                        <div className="text-lg font-bold">{totalDaysLogged}</div>
                        <div className="text-xs text-muted-foreground">Total Days</div>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                        <TrendingUp className="h-5 w-5 mx-auto mb-1 text-green-500" />
                        <div className="text-lg font-bold">
                            {totalDaysLogged > 0 ? Math.round((currentStreak / totalDaysLogged) * 100) : 0}%
                        </div>
                        <div className="text-xs text-muted-foreground">Consistency</div>
                    </div>
                </div>

                {/* Motivation Message */}
                <div className="mt-4 p-3 rounded-lg bg-primary/5 text-center text-sm">
                    {currentStreak === 0 && "Log a meal to start your streak! 💪"}
                    {currentStreak >= 1 && currentStreak < 3 && "Great start! Keep it going! 🌟"}
                    {currentStreak >= 3 && currentStreak < 7 && "You're building a habit! 📈"}
                    {currentStreak >= 7 && currentStreak < 14 && "One week strong! Amazing! 🔥"}
                    {currentStreak >= 14 && currentStreak < 30 && "Two weeks! You're unstoppable! 💥"}
                    {currentStreak >= 30 && "One month! You're a nutrition champion! 🏆"}
                </div>
            </CardContent>
        </Card>
    );
}
