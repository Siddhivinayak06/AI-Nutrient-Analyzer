"use client";

import { useState, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, X, ChevronRight, Info } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export function AlertBanner() {
    const [latestPrediction, setLatestPrediction] = useState<any>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLatestPrediction = async () => {
            try {
                const response = await fetch("/api/ml-predict/latest");
                if (response.ok) {
                    const data = await response.json();
                    setLatestPrediction(data);

                    // Check if any risk is 'high' or 'critical'
                    if (data.risk_assessment) {
                        const hasHighRisk = Object.values(data.risk_assessment).some(
                            (risk) => risk === 'high' || risk === 'critical'
                        );
                        setIsVisible(hasHighRisk);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch latest prediction:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchLatestPrediction();
    }, []);

    if (loading || !isVisible || !latestPrediction) return null;

    const highRisks = Object.entries(latestPrediction.risk_assessment)
        .filter(([_, risk]) => risk === 'high' || risk === 'critical')
        .map(([key, _]) => key.replace('_def', ''));

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-6"
            >
                <div className="relative overflow-hidden rounded-xl border border-destructive/20 bg-destructive/5 p-4 md:p-6 shadow-sm">
                    {/* Background glow */}
                    <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-destructive/10 blur-3xl" />

                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                                <AlertCircle className="h-6 w-6 text-destructive" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="font-bold text-destructive flex items-center gap-2">
                                    Deficiency Alert Detected
                                    <Badge variant="destructive" className="text-[10px] h-4 px-1 leading-none uppercase">
                                        Action Required
                                    </Badge>
                                </h3>
                                <p className="text-sm text-destructive/80 max-w-2xl leading-relaxed">
                                    Our ML model has detected high risk for <span className="font-semibold">{highRisks.join(', ')}</span> based on your recent meals.
                                    Consistent neglect of these nutrients can impact your vitality and Dosha balance.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 md:self-center">
                            <Button asChild variant="destructive" size="sm" className="shadow-sm">
                                <Link href="/dashboard/suggestions" className="flex items-center gap-2">
                                    View Recommendations
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-destructive/10"
                                onClick={() => setIsVisible(false)}
                            >
                                <X className="h-4 w-4 text-destructive/60" />
                            </Button>
                        </div>
                    </div>

                    {/* Quick Suggestions Preview */}
                    {latestPrediction.suggestions && latestPrediction.suggestions.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2 relative">
                            <div className="flex items-center gap-1.5 text-[11px] font-medium text-destructive/60 mr-2">
                                <Info className="h-3.5 w-3.5" />
                                <span>Quick Tips:</span>
                            </div>
                            {latestPrediction.suggestions.slice(0, 2).map((tip: string, i: number) => (
                                <span key={i} className="text-[11px] bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded-full border border-destructive/10 text-destructive/70 italic">
                                    "{tip.split(':')[1]?.trim() || tip}"
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
