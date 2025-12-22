"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Plus, Loader2 } from "lucide-react";

interface Food {
    id: number;
    name: string;
    category: string;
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
    servingSize: string;
}

interface FoodSearchProps {
    onSelect: (food: Food) => void;
}

export function FoodSearch({ onSelect }: FoodSearchProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<Food[]>([]);
    const [loading, setLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);

    const searchFoods = useCallback(async (searchQuery: string) => {
        if (!searchQuery.trim()) {
            setResults([]);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/api/foods/search?q=${encodeURIComponent(searchQuery)}&limit=10`);
            const data = await response.json();
            setResults(data.foods || []);
        } catch (error) {
            console.error("Search error:", error);
            setResults([]);
        } finally {
            setLoading(false);
        }
    }, []);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            searchFoods(query);
        }, 300);
        return () => clearTimeout(timer);
    }, [query, searchFoods]);

    const handleSelect = (food: Food) => {
        onSelect(food);
        setQuery("");
        setResults([]);
        setShowResults(false);
    };

    return (
        <div className="relative">
            <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search foods (e.g., apple, chicken, rice...)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setShowResults(true)}
                    className="pl-10"
                />
                {loading && (
                    <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
                )}
            </div>

            {showResults && results.length > 0 && (
                <Card className="absolute z-50 w-full mt-1 max-h-80 overflow-auto shadow-lg">
                    <CardContent className="p-2">
                        {results.map((food) => (
                            <div
                                key={food.id}
                                className="flex items-center justify-between p-3 hover:bg-muted rounded-lg cursor-pointer transition-colors"
                                onClick={() => handleSelect(food)}
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">{food.name}</span>
                                        <Badge variant="outline" className="text-xs">
                                            {food.category}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                                        <span>{food.calories} kcal</span>
                                        <span>P: {food.protein}g</span>
                                        <span>C: {food.carbs}g</span>
                                        <span>F: {food.fat}g</span>
                                    </div>
                                </div>
                                <Button size="sm" variant="ghost">
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}

            {showResults && query && results.length === 0 && !loading && (
                <Card className="absolute z-50 w-full mt-1 shadow-lg">
                    <CardContent className="p-4 text-center text-muted-foreground">
                        No foods found for "{query}"
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
