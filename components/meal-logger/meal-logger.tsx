"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FoodSearch } from "./food-search";
import { Trash2, Camera, Utensils, Plus, Sparkles } from "lucide-react";

interface FoodItem {
    id: number;
    name: string;
    amount: number;
    unit: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    iron: number;
    vitaminC: number;
    calcium: number;
    vitaminD: number;
    vitaminB12: number;
}

interface MealTotals {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    iron: number;
    vitaminC: number;
    calcium: number;
    vitaminD: number;
    vitaminB12: number;
}

export function MealLogger() {
    const [mealName, setMealName] = useState("");
    const [mealType, setMealType] = useState("lunch");
    const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [predictionResult, setPredictionResult] = useState<any>(null);

    const handleAddFood = useCallback((food: any) => {
        const newItem: FoodItem = {
            id: Date.now(),
            name: food.name,
            amount: 100,
            unit: "g",
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fat: food.fat,
            fiber: food.fiber || 0,
            iron: food.iron || 0,
            vitaminC: food.vitaminC || 0,
            calcium: food.calcium || 0,
            vitaminD: food.vitaminD || 0,
            vitaminB12: food.vitaminB12 || 0,
        };
        setFoodItems((prev) => [...prev, newItem]);
    }, []);

    const handleRemoveFood = (id: number) => {
        setFoodItems((prev) => prev.filter((item) => item.id !== id));
    };

    const handleAmountChange = (id: number, amount: number) => {
        setFoodItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, amount } : item
            )
        );
    };

    const calculateTotals = (): MealTotals => {
        return foodItems.reduce(
            (totals, item) => {
                const multiplier = item.amount / 100;
                return {
                    calories: totals.calories + item.calories * multiplier,
                    protein: totals.protein + item.protein * multiplier,
                    carbs: totals.carbs + item.carbs * multiplier,
                    fat: totals.fat + item.fat * multiplier,
                    fiber: totals.fiber + item.fiber * multiplier,
                    iron: totals.iron + item.iron * multiplier,
                    vitaminC: totals.vitaminC + item.vitaminC * multiplier,
                    calcium: totals.calcium + item.calcium * multiplier,
                    vitaminD: totals.vitaminD + item.vitaminD * multiplier,
                    vitaminB12: totals.vitaminB12 + item.vitaminB12 * multiplier,
                };
            },
            { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, iron: 0, vitaminC: 0, calcium: 0, vitaminD: 0, vitaminB12: 0 }
        );
    };

    const handleAnalyze = async () => {
        if (foodItems.length === 0) return;

        setLoading(true);
        setPredictionResult(null);

        const totals = calculateTotals();

        try {
            const response = await fetch("/api/ml-predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    calories: totals.calories,
                    protein: totals.protein,
                    carbs: totals.carbs,
                    fat: totals.fat,
                    iron: totals.iron,
                    vitaminC: totals.vitaminC,
                    calcium: totals.calcium,
                    vitaminD: totals.vitaminD,
                    vitaminB12: totals.vitaminB12,
                    fiber: totals.fiber,
                }),
            });

            const data = await response.json();
            setPredictionResult(data);
        } catch (error) {
            console.error("Analysis error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogMeal = async () => {
        if (foodItems.length === 0) return;

        setLoading(true);
        const totals = calculateTotals();

        try {
            const response = await fetch("/api/meals", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: mealName || `${mealType} meal`,
                    mealType,
                    ...totals,
                    foodItems: foodItems.map((f) => ({
                        name: f.name,
                        amount: f.amount,
                        unit: f.unit,
                    })),
                    predictionResult,
                }),
            });

            if (response.ok) {
                // Reset form
                setMealName("");
                setFoodItems([]);
                setPredictionResult(null);
                alert("Meal logged successfully!");
            }
        } catch (error) {
            console.error("Log error:", error);
        } finally {
            setLoading(false);
        }
    };

    const totals = calculateTotals();

    return (
        <div className="space-y-6">
            {/* Meal Info */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Utensils className="h-5 w-5" />
                        Log a Meal
                    </CardTitle>
                    <CardDescription>
                        Search for foods and add them to your meal
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Meal Name (optional)</Label>
                            <Input
                                placeholder="e.g., Breakfast bowl"
                                value={mealName}
                                onChange={(e) => setMealName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Meal Type</Label>
                            <Select value={mealType} onValueChange={setMealType}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="breakfast">🌅 Breakfast</SelectItem>
                                    <SelectItem value="lunch">☀️ Lunch</SelectItem>
                                    <SelectItem value="dinner">🌙 Dinner</SelectItem>
                                    <SelectItem value="snack">🍎 Snack</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Food Search */}
                    <div className="space-y-2">
                        <Label>Add Foods</Label>
                        <FoodSearch onSelect={handleAddFood} />
                    </div>
                </CardContent>
            </Card>

            {/* Food Items */}
            {foodItems.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Foods Added ({foodItems.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {foodItems.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                            >
                                <div className="flex-1">
                                    <span className="font-medium">{item.name}</span>
                                    <div className="text-xs text-muted-foreground">
                                        {Math.round(item.calories * item.amount / 100)} kcal
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="number"
                                        value={item.amount}
                                        onChange={(e) => handleAmountChange(item.id, Number(e.target.value))}
                                        className="w-20 h-8"
                                    />
                                    <span className="text-sm text-muted-foreground">g</span>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => handleRemoveFood(item.id)}
                                    >
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            </div>
                        ))}

                        {/* Totals */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-4 border-t">
                            <Badge variant="secondary" className="justify-center py-2">
                                {Math.round(totals.calories)} kcal
                            </Badge>
                            <Badge variant="outline" className="justify-center py-2">
                                P: {totals.protein.toFixed(1)}g
                            </Badge>
                            <Badge variant="outline" className="justify-center py-2">
                                C: {totals.carbs.toFixed(1)}g
                            </Badge>
                            <Badge variant="outline" className="justify-center py-2">
                                F: {totals.fat.toFixed(1)}g
                            </Badge>
                            <Badge variant="outline" className="justify-center py-2">
                                Fiber: {totals.fiber.toFixed(1)}g
                            </Badge>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4">
                            <Button
                                onClick={handleAnalyze}
                                disabled={loading}
                                variant="outline"
                                className="flex-1"
                            >
                                <Sparkles className="h-4 w-4 mr-2" />
                                Analyze Nutrients
                            </Button>
                            <Button
                                onClick={handleLogMeal}
                                disabled={loading}
                                className="flex-1"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Log Meal
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Prediction Results */}
            {predictionResult && (
                <Card className="border-primary/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-primary" />
                            Nutrient Analysis
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {predictionResult.risk_assessment && (
                                <div className="grid sm:grid-cols-3 gap-3">
                                    {Object.entries(predictionResult.risk_assessment).map(([key, value]: [string, any]) => (
                                        <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                            <span className="text-sm capitalize">{key.replace('_def', '')}</span>
                                            <Badge variant={
                                                value === 'low' ? 'secondary' :
                                                    value === 'moderate' ? 'outline' :
                                                        'destructive'
                                            }>
                                                {value}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {predictionResult.suggestions && predictionResult.suggestions.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="font-medium">Recommendations</h4>
                                    <ul className="space-y-1 text-sm text-muted-foreground">
                                        {predictionResult.suggestions.slice(0, 3).map((s: string, i: number) => (
                                            <li key={i}>• {s}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
