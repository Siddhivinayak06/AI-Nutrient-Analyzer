import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

// Cache for food data
let foodCache: any[] | null = null;

function loadFoodData() {
    if (foodCache) return foodCache;

    const csvPath = path.join(process.cwd(), "scripts/ml/model_saved/food.csv");

    if (!fs.existsSync(csvPath)) {
        console.warn("Food CSV not found, using sample data");
        return getSampleFoods();
    }

    try {
        const fileContent = fs.readFileSync(csvPath, "utf-8");
        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            relax_column_count: true
        });

        // Transform to standard format
        foodCache = records.map((row: any, index: number) => ({
            id: index + 1,
            name: row["Description"] || row["name"] || "Unknown",
            category: row["Category"] || row["category"] || "Other",
            calories: parseFloat(row["Data.Kilocalories"] || row["calories"] || 0),
            protein: parseFloat(row["Data.Protein"] || row["protein"] || 0),
            carbs: parseFloat(row["Data.Carbohydrate"] || row["carbs"] || 0),
            fat: parseFloat(row["Data.Fat.Total Lipid"] || row["fat"] || 0),
            fiber: parseFloat(row["Data.Fiber"] || row["fiber"] || 0),
            iron: parseFloat(row["Data.Major Minerals.Iron"] || row["iron"] || 0),
            vitaminC: parseFloat(row["Data.Vitamins.Vitamin C"] || row["vitaminC"] || 0),
            calcium: parseFloat(row["Data.Major Minerals.Calcium"] || row["calcium"] || 0),
            vitaminD: parseFloat(row["Data.Vitamins.Vitamin A - IU"] || row["vitaminD"] || 0),
            vitaminB12: parseFloat(row["Data.Vitamins.Vitamin B12"] || row["vitaminB12"] || 0),
            servingSize: "100g",
        })).filter((f: any) => f.name && f.calories > 0);

        console.log(`Loaded ${foodCache.length} foods from CSV`);
        return foodCache;
    } catch (error) {
        console.error("Error loading food data:", error);
        return getSampleFoods();
    }
}

function getSampleFoods() {
    return [
        { id: 1, name: "Apple", category: "Fruits", calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, iron: 0.12, vitaminC: 4.6, calcium: 6, vitaminD: 0, vitaminB12: 0, servingSize: "100g" },
        { id: 2, name: "Banana", category: "Fruits", calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, iron: 0.26, vitaminC: 8.7, calcium: 5, vitaminD: 0, vitaminB12: 0, servingSize: "100g" },
        { id: 3, name: "Chicken Breast", category: "Meat", calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, iron: 1.04, vitaminC: 0, calcium: 15, vitaminD: 5, vitaminB12: 0.34, servingSize: "100g" },
        { id: 4, name: "Brown Rice", category: "Grains", calories: 111, protein: 2.6, carbs: 23, fat: 0.9, fiber: 1.8, iron: 0.42, vitaminC: 0, calcium: 10, vitaminD: 0, vitaminB12: 0, servingSize: "100g" },
        { id: 5, name: "Spinach", category: "Vegetables", calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, iron: 2.71, vitaminC: 28, calcium: 99, vitaminD: 0, vitaminB12: 0, servingSize: "100g" },
        { id: 6, name: "Salmon", category: "Fish", calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, iron: 0.8, vitaminC: 0, calcium: 12, vitaminD: 526, vitaminB12: 3.18, servingSize: "100g" },
        { id: 7, name: "Egg", category: "Dairy", calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, iron: 1.75, vitaminC: 0, calcium: 56, vitaminD: 82, vitaminB12: 0.89, servingSize: "100g" },
        { id: 8, name: "Greek Yogurt", category: "Dairy", calories: 59, protein: 10, carbs: 3.6, fat: 0.7, fiber: 0, iron: 0.08, vitaminC: 0, calcium: 110, vitaminD: 0, vitaminB12: 0.75, servingSize: "100g" },
        { id: 9, name: "Lentils", category: "Legumes", calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 7.9, iron: 3.3, vitaminC: 1.5, calcium: 19, vitaminD: 0, vitaminB12: 0, servingSize: "100g" },
        { id: 10, name: "Almonds", category: "Nuts", calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12.5, iron: 3.71, vitaminC: 0, calcium: 269, vitaminD: 0, vitaminB12: 0, servingSize: "100g" },
    ];
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.toLowerCase() || "";
    const category = searchParams.get("category")?.toLowerCase();
    const limit = parseInt(searchParams.get("limit") || "20");

    const foods = loadFoodData();

    let results = foods;

    // Filter by search query
    if (query) {
        results = results.filter((food: any) =>
            food.name.toLowerCase().includes(query) ||
            food.category.toLowerCase().includes(query)
        );
    }

    // Filter by category
    if (category) {
        results = results.filter((food: any) =>
            food.category.toLowerCase() === category
        );
    }

    // Sort by relevance (exact match first)
    if (query) {
        results.sort((a: any, b: any) => {
            const aExact = a.name.toLowerCase().startsWith(query) ? 0 : 1;
            const bExact = b.name.toLowerCase().startsWith(query) ? 0 : 1;
            return aExact - bExact;
        });
    }

    // Limit results
    results = results.slice(0, limit);

    return NextResponse.json({
        foods: results,
        total: results.length,
    });
}
