import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import PersonalizedRecommendations from "../components/dashboard/PersonalizedRecommendations";

export default function ActionPlans() {
    const [user, setUser] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const generatePersonalizedRecommendations = useCallback(async (userData) => {
        try {
            const prompt = `You are a college admissions expert. Based on this student profile, provide 4 specific, actionable recommendations for college preparation:

Student Profile:
- Grade: ${userData.grade_level}
- GPA: ${userData.gpa || 'Not specified'}
- Interests: ${userData.interests?.join(', ') || 'Not specified'}
- Special circumstances: ${userData.special_circumstances?.join(', ') || 'None'}
- Parent education: ${userData.parent_education_level || 'Not specified'}
- Target colleges: ${userData.target_colleges?.join(', ') || 'Not specified'}

For each recommendation, provide:
1. A specific action to take
2. Why it matters for college admissions
3. How to get started
4. Priority level (high/medium/low)

Be specific and actionable, focusing on what they can do RIGHT NOW based on their grade level and profile.`;

            const response = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        recommendations: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    action_steps: { type: "string" },
                                    priority: { type: "string", enum: ["high", "medium", "low"] },
                                    category: { type: "string" }
                                }
                            }
                        }
                    }
                }
            });

            setRecommendations(response.recommendations || []);
        } catch (err) {
            console.error("Error generating recommendations:", err);
            setError("Failed to generate personalized recommendations. Please try again later.");
        }
    }, []);

    const loadUserData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const userData = await User.me();
            setUser(userData);
            
            if (userData.grade_level) {
                await generatePersonalizedRecommendations(userData); 
            } else {
                setError("Please complete your Family Profile to generate an Action Plan.");
            }
        } catch (err) {
            setError("Could not load your profile. Please complete your profile setup first.");
        }
        setIsLoading(false);
    }, [generatePersonalizedRecommendations]);

    useEffect(() => {
        loadUserData();
    }, [loadUserData]);

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <Skeleton className="h-48 w-full" />
                <div className="mt-6 space-y-4">
                    {Array(3).fill(0).map((_, i) => (
                        <Skeleton key={i} className="h-24" />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
            <PersonalizedRecommendations 
                recommendations={recommendations} 
                onRefresh={() => generatePersonalizedRecommendations(user)}
            />
        </div>
    );
}