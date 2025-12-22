"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Mail, Activity, Wind, Flame, Mountain, Heart, Apple } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Edit2, Save, X } from "lucide-react";

interface Profile {
    age: number | null;
    gender: string | null;
    height: number | null;
    weight: number | null;
    activityLevel: string | null;
    dosha: string | null;
    healthConcerns: string[];
    dietaryRestrictions: string[];
}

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

export default function ProfilePage() {
    const { data: session } = useSession();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Partial<Profile>>({});

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await fetch("/api/profile");
            if (response.ok) {
                const data = await response.json();
                setProfile(data);
                setFormData(data);
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const response = await fetch("/api/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                toast.success("Profile updated successfully");
                setIsEditing(false);
                fetchProfile();
            } else {
                toast.error("Failed to update profile");
            }
        } catch (error) {
            toast.error("An error occurred while updating profile");
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-64" />
                    <Skeleton className="h-64" />
                </div>
            </div>
        );
    }

    const DoshaIcon = profile?.dosha ? doshaIcons[profile.dosha as keyof typeof doshaIcons] : User;
    const doshaColorClass = profile?.dosha ? doshaColors[profile.dosha as keyof typeof doshaColors] : "";

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Profile</h1>
                    <p className="text-muted-foreground">Your personal and health information</p>
                </div>
                {!isEditing ? (
                    <Button onClick={() => setIsEditing(true)}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit Profile
                    </Button>
                ) : (
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setIsEditing(false)}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                        </Button>
                        <Button onClick={handleSave}>
                            <Save className="h-4 w-4 mr-2" />
                            Save Changes
                        </Button>
                    </div>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Personal Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Personal Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3 mb-4">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span>{session?.user?.email}</span>
                        </div>

                        {isEditing ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Age</Label>
                                        <Input
                                            type="number"
                                            value={formData.age || ""}
                                            onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Gender</Label>
                                        <Select
                                            value={formData.gender || ""}
                                            onValueChange={(value) => setFormData({ ...formData, gender: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="male">Male</SelectItem>
                                                <SelectItem value="female">Female</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Height (cm)</Label>
                                        <Input
                                            type="number"
                                            value={formData.height || ""}
                                            onChange={(e) => setFormData({ ...formData, height: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Weight (kg)</Label>
                                        <Input
                                            type="number"
                                            value={formData.weight || ""}
                                            onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Activity Level</Label>
                                    <Select
                                        value={formData.activityLevel || ""}
                                        onValueChange={(value) => setFormData({ ...formData, activityLevel: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select activity level" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="sedentary">Sedentary</SelectItem>
                                            <SelectItem value="light">Lightly Active</SelectItem>
                                            <SelectItem value="moderate">Moderately Active</SelectItem>
                                            <SelectItem value="active">Very Active</SelectItem>
                                            <SelectItem value="extra">Extra Active</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Age</p>
                                        <p className="font-medium">{profile?.age || "Not set"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Gender</p>
                                        <p className="font-medium capitalize">{profile?.gender || "Not set"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Height</p>
                                        <p className="font-medium">{profile?.height ? `${profile.height} cm` : "Not set"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Weight</p>
                                        <p className="font-medium">{profile?.weight ? `${profile.weight} kg` : "Not set"}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Activity Level</p>
                                    <p className="font-medium capitalize">{profile?.activityLevel || "Not set"}</p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Dosha */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5" />
                            Ayurvedic Profile
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {profile?.dosha ? (
                            <div className={`p-6 rounded-lg ${doshaColorClass}`}>
                                <div className="flex items-center gap-3 mb-4">
                                    <DoshaIcon className="h-8 w-8" />
                                    <div>
                                        <h3 className="text-2xl font-bold">{profile.dosha}</h3>
                                        <p className="text-sm opacity-80">Your primary dosha</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6">
                                <p className="text-muted-foreground mb-4">Complete your dosha assessment to see results</p>
                                <Button variant="outline">Start Assessment</Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Health Concerns */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Heart className="h-5 w-5" />
                            Health Concerns
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {profile?.healthConcerns && profile.healthConcerns.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {profile.healthConcerns.map((concern) => (
                                    <Badge key={concern} variant="secondary">
                                        {concern}
                                    </Badge>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground">No health concerns specified</p>
                        )}
                    </CardContent>
                </Card>

                {/* Dietary Restrictions */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Apple className="h-5 w-5" />
                            Dietary Restrictions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {profile?.dietaryRestrictions && profile.dietaryRestrictions.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {profile.dietaryRestrictions.map((restriction) => (
                                    <Badge key={restriction} variant="outline">
                                        {restriction}
                                    </Badge>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground">No dietary restrictions specified</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
