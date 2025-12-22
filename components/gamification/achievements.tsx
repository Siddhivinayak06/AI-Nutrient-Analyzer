"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Trophy,
    Flame,
    Star,
    Target,
    Zap,
    Award,
    Heart,
    Leaf,
    Sun,
    Moon,
} from "lucide-react";

interface Achievement {
    id: string;
    type: string;
    title: string;
    description: string;
    icon: string;
    progress: number;
    target: number;
    unlockedAt?: Date;
}

interface AchievementsProps {
    achievements?: Achievement[];
}

const defaultAchievements: Achievement[] = [
    {
        id: "1",
        type: "first_meal",
        title: "First Step",
        description: "Log your first meal",
        icon: "star",
        progress: 1,
        target: 1,
        unlockedAt: new Date(),
    },
    {
        id: "2",
        type: "streak_7",
        title: "Week Warrior",
        description: "Maintain a 7-day streak",
        icon: "flame",
        progress: 5,
        target: 7,
    },
    {
        id: "3",
        type: "streak_30",
        title: "Monthly Master",
        description: "Maintain a 30-day streak",
        icon: "trophy",
        progress: 5,
        target: 30,
    },
    {
        id: "4",
        type: "perfect_score",
        title: "Nutrition Pro",
        description: "Achieve 90+ nutrition score",
        icon: "target",
        progress: 0,
        target: 1,
    },
    {
        id: "5",
        type: "protein_goal",
        title: "Protein Power",
        description: "Hit protein goal 7 days in a row",
        icon: "zap",
        progress: 3,
        target: 7,
    },
    {
        id: "6",
        type: "vegetables",
        title: "Green Machine",
        description: "Log vegetables 10 days",
        icon: "leaf",
        progress: 6,
        target: 10,
    },
    {
        id: "7",
        type: "early_bird",
        title: "Early Bird",
        description: "Log breakfast before 9am 5 times",
        icon: "sun",
        progress: 2,
        target: 5,
    },
    {
        id: "8",
        type: "meal_variety",
        title: "Food Explorer",
        description: "Log 50 different foods",
        icon: "award",
        progress: 23,
        target: 50,
    },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    trophy: Trophy,
    flame: Flame,
    star: Star,
    target: Target,
    zap: Zap,
    award: Award,
    heart: Heart,
    leaf: Leaf,
    sun: Sun,
    moon: Moon,
};

export function Achievements() {
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchAchievements() {
            try {
                const response = await fetch("/api/achievements");
                if (response.ok) {
                    const data = await response.json();
                    setAchievements(data);
                }
            } catch (error) {
                console.error("Failed to fetch achievements:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchAchievements();
    }, []);

    if (loading) return <Skeleton className="h-64 w-full" />;
    if (achievements.length === 0) return null;
    const unlocked = achievements.filter((a) => a.unlockedAt);
    const inProgress = achievements.filter((a) => !a.unlockedAt && a.progress > 0);
    const locked = achievements.filter((a) => !a.unlockedAt && a.progress === 0);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-500" />
                        Achievements
                    </span>
                    <Badge variant="secondary">
                        {unlocked.length} / {achievements.length}
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Unlocked */}
                {unlocked.length > 0 && (
                    <div>
                        <h4 className="text-sm font-medium mb-3 text-green-600">🎉 Unlocked</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {unlocked.map((achievement) => {
                                const Icon = iconMap[achievement.icon] || Star;
                                return (
                                    <div
                                        key={achievement.id}
                                        className="flex flex-col items-center p-3 rounded-lg bg-green-500/10 border border-green-500/20"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center mb-2">
                                            <Icon className="h-6 w-6 text-white" />
                                        </div>
                                        <span className="text-xs font-medium text-center">{achievement.title}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* In Progress */}
                {inProgress.length > 0 && (
                    <div>
                        <h4 className="text-sm font-medium mb-3 text-blue-600">🚀 In Progress</h4>
                        <div className="space-y-3">
                            {inProgress.map((achievement) => {
                                const Icon = iconMap[achievement.icon] || Star;
                                const percentage = Math.round((achievement.progress / achievement.target) * 100);
                                return (
                                    <div
                                        key={achievement.id}
                                        className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/5 border border-blue-500/10"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                                            <Icon className="h-5 w-5 text-blue-500" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-medium">{achievement.title}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {achievement.progress} / {achievement.target}
                                                </span>
                                            </div>
                                            <Progress value={percentage} className="h-2" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Locked */}
                {locked.length > 0 && (
                    <div>
                        <h4 className="text-sm font-medium mb-3 text-muted-foreground">🔒 Locked</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {locked.map((achievement) => {
                                const Icon = iconMap[achievement.icon] || Star;
                                return (
                                    <div
                                        key={achievement.id}
                                        className="flex flex-col items-center p-3 rounded-lg bg-muted/50 opacity-50"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-2">
                                            <Icon className="h-6 w-6 text-muted-foreground" />
                                        </div>
                                        <span className="text-xs font-medium text-center text-muted-foreground">
                                            {achievement.title}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
