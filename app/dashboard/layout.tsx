"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Leaf,
    LayoutDashboard,
    UtensilsCrossed,
    Activity,
    Lightbulb,
    Calendar,
    History,
    User,
    LogOut,
    Menu,
    X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const sidebarItems = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Meal Analyzer", href: "/dashboard/analyzer", icon: UtensilsCrossed },
    { name: "Live Tracker", href: "/dashboard/tracker", icon: Activity },
    { name: "Smart Suggestions", href: "/dashboard/suggestions", icon: Lightbulb },
    { name: "Diet Plan", href: "/dashboard/diet-plan", icon: Calendar },
    { name: "History", href: "/dashboard/history", icon: History },
    { name: "Profile", href: "/dashboard/profile", icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-background">
            {/* Mobile Header */}
            <header className="lg:hidden flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-2">
                    <Leaf className="h-6 w-6 text-primary" />
                    <span className="font-bold">AI Nutrient Analyzer</span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
                    {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside
                    className={cn(
                        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static",
                        sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                >
                    {/* Sidebar Header */}
                    <div className="hidden lg:flex items-center gap-2 p-6 border-b">
                        <div className="bg-primary/10 p-2 rounded-lg">
                            <Leaf className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg">AI Nutrient</h1>
                            <p className="text-xs text-muted-foreground">Analyzer</p>
                        </div>
                    </div>

                    {/* Navigation */}
                    <ScrollArea className="flex-1 py-4">
                        <nav className="px-3 space-y-1">
                            {sidebarItems.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                                            isActive
                                                ? "bg-primary text-primary-foreground"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )}
                                    >
                                        <item.icon className="h-5 w-5" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>
                    </ScrollArea>

                    {/* Logout Button */}
                    <div className="p-4 border-t">
                        <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => signOut({ callbackUrl: "/" })}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Sign Out
                        </Button>
                    </div>
                </aside>

                {/* Overlay for mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <main className="flex-1 min-h-screen">
                    <div className="container mx-auto px-4 py-6 lg:px-8">{children}</div>
                </main>
            </div>
        </div>
    );
}
