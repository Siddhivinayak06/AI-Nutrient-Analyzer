import { pgTable, text, timestamp, uuid, integer, real, jsonb, boolean, date, time } from "drizzle-orm/pg-core";

// NextAuth required tables
export const users = pgTable("users", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name"),
    email: text("email").unique().notNull(),
    emailVerified: timestamp("email_verified", { mode: "date" }),
    image: text("image"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});

export const accounts = pgTable("accounts", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
});

export const sessions = pgTable("sessions", {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionToken: text("session_token").unique().notNull(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
});

// User Profile (Ayurvedic + Health data)
export const profiles = pgTable("profiles", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
    age: integer("age"),
    gender: text("gender"),
    height: real("height"),
    weight: real("weight"),
    activityLevel: text("activity_level"),
    dosha: text("dosha"), // VATA, PITTA, KAPHA
    healthConcerns: jsonb("health_concerns").$type<string[]>().default([]),
    dietaryRestrictions: jsonb("dietary_restrictions").$type<string[]>().default([]),
    allergies: text("allergies"),
    sleepHours: text("sleep_hours"),
    stressLevel: text("stress_level"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});

// Meal Logs (Extended with more nutrients)
export const meals = pgTable("meals", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    name: text("name"),
    mealType: text("meal_type"), // breakfast, lunch, dinner, snack
    calories: real("calories"),
    protein: real("protein"),
    carbs: real("carbs"),
    fat: real("fat"),
    fiber: real("fiber"),
    iron: real("iron"),
    vitaminC: real("vitamin_c"),
    calcium: real("calcium"),
    vitaminD: real("vitamin_d"),
    vitaminB12: real("vitamin_b12"),
    omega3: real("omega3"),
    magnesium: real("magnesium"),
    foodItems: jsonb("food_items").$type<{ name: string; amount: number; unit: string }[]>().default([]),
    photoUrl: text("photo_url"),
    nutritionScore: integer("nutrition_score"),
    loggedAt: timestamp("logged_at").defaultNow(),
});

// Deficiency Predictions (Extended)
export const deficiencyPredictions = pgTable("deficiency_predictions", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    mealId: uuid("meal_id").references(() => meals.id, { onDelete: "set null" }),
    ironDefProbability: real("iron_def_probability"),
    vitcDefProbability: real("vitc_def_probability"),
    proteinDefProbability: real("protein_def_probability"),
    calciumDefProbability: real("calcium_def_probability"),
    vitdDefProbability: real("vitd_def_probability"),
    vitb12DefProbability: real("vitb12_def_probability"),
    fiberDefProbability: real("fiber_def_probability"),
    omega3DefProbability: real("omega3_def_probability"),
    magnesiumDefProbability: real("magnesium_def_probability"),
    overallScore: integer("overall_score"),
    recommendations: jsonb("recommendations").$type<string[]>().default([]),
    createdAt: timestamp("created_at").defaultNow(),
});

// User Settings (Notifications)
export const userSettings = pgTable("user_settings", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
    notificationsEnabled: boolean("notifications_enabled").default(true),
    breakfastReminder: text("breakfast_reminder"), // HH:mm format
    lunchReminder: text("lunch_reminder"),
    dinnerReminder: text("dinner_reminder"),
    deficiencyAlertsEnabled: boolean("deficiency_alerts_enabled").default(true),
    weeklyReportEnabled: boolean("weekly_report_enabled").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});

// Streaks Tracking
export const streaks = pgTable("streaks", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
    currentStreak: integer("current_streak").default(0),
    longestStreak: integer("longest_streak").default(0),
    lastLogDate: date("last_log_date"),
    totalDaysLogged: integer("total_days_logged").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});

// Achievements
export const achievements = pgTable("achievements", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    achievementType: text("achievement_type").notNull(), // first_meal, streak_7, streak_30, perfect_week, etc.
    title: text("title").notNull(),
    description: text("description"),
    iconName: text("icon_name"),
    progress: integer("progress").default(0),
    target: integer("target").default(1),
    unlockedAt: timestamp("unlocked_at"),
    createdAt: timestamp("created_at").defaultNow(),
});

// Daily Nutrition Summary (for charts)
export const dailySummaries = pgTable("daily_summaries", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    totalCalories: real("total_calories").default(0),
    totalProtein: real("total_protein").default(0),
    totalCarbs: real("total_carbs").default(0),
    totalFat: real("total_fat").default(0),
    totalFiber: real("total_fiber").default(0),
    totalIron: real("total_iron").default(0),
    totalVitaminC: real("total_vitamin_c").default(0),
    totalCalcium: real("total_calcium").default(0),
    totalVitaminD: real("total_vitamin_d").default(0),
    totalVitaminB12: real("total_vitamin_b12").default(0),
    totalOmega3: real("total_omega3").default(0),
    totalMagnesium: real("total_magnesium").default(0),
    mealsLogged: integer("meals_logged").default(0),
    nutritionScore: integer("nutrition_score"),
    createdAt: timestamp("created_at").defaultNow(),
});

// Health Logs (Mood, Energy, etc.)
export const healthLogs = pgTable("health_logs", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    type: text("type").notNull(), // mood, energy, sleep, digestive, stress
    value: real("value"),
    notes: text("notes"),
    tags: jsonb("tags").$type<string[]>().default([]),
    createdAt: timestamp("created_at").defaultNow(),
});
