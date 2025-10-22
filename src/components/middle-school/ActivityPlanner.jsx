import React, { useState, useEffect } from 'react';
import { InvokeLLM } from '@/api/integrations';
import { Student } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Zap, Lightbulb } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ActivityPlanner({ student }) {
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (student?.suggested_activities?.length > 0) {
            setActivities(student.suggested_activities);
        }
    }, [student]);

    const generateActivities = async () => {
        setIsLoading(true);
        try {
            const prompt = `A middle school student has the following passion profile:
            - Core Interests: ${student.passion_profile.interests.join(', ')}
            - Potential Strengths: ${student.passion_profile.strengths.join(', ')}
            - Core Values: ${student.passion_profile.values.join(', ')}
            - A problem they want to solve: "${student.passion_profile.problem_to_solve}"

            Based on this profile, suggest 3 high-impact, long-term activities they can start in middle school to build a unique high school profile. For each activity, provide a title, a detailed description of WHAT to do, and an explanation of WHY it's a great idea for them.

            Your response MUST be a JSON object with the following structure:
            {
                "suggested_activities": [
                    {
                        "title": "Activity Title",
                        "description": "Detailed description of the activity.",
                        "rationale": "Explanation of why this activity is a good fit."
                    }
                ]
            }`;

            const response = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        suggested_activities: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    rationale: { type: "string" }
                                }
                            }
                        }
                    }
                }
            });

            const newActivities = response.suggested_activities || [];
            setActivities(newActivities);
            await Student.update(student.id, { suggested_activities: newActivities });

        } catch (error) {
            console.error("Error generating activities:", error);
        }
        setIsLoading(false);
    };

    if (!student?.middle_school_foundation_completed) {
        return (
            <div className="text-center py-8 px-4 bg-gray-50 rounded-lg">
                <Lightbulb className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-800">Your Activity Plan Awaits</h3>
                <p className="text-gray-600">Complete your Passion Profile above to unlock your personalized activity suggestions!</p>
            </div>
        );
    }
    
    if (isLoading) {
        return (
             <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
            </div>
        );
    }

    if (activities.length > 0) {
        return (
            <div className="space-y-4">
                {activities.map((activity, index) => (
                    <Card key={index} className="bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold text-gray-900">{activity.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <h4 className="font-semibold text-gray-700">What to do:</h4>
                                <p className="text-gray-600">{activity.description}</p>
                            </div>
                             <div>
                                <h4 className="font-semibold text-gray-700">Why it's a great idea:</h4>
                                <p className="text-gray-600">{activity.rationale}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                 <div className="text-center pt-4">
                    <Button variant="outline" onClick={generateActivities}>
                        <Zap className="w-4 h-4 mr-2" />
                        Regenerate Ideas
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="text-center py-8 px-4">
            <h3 className="text-lg font-semibold text-gray-800">Ready to build your roadmap?</h3>
            <p className="text-gray-600 mb-4">Click the button below to generate activity ideas based on your passion profile.</p>
            <Button onClick={generateActivities} disabled={isLoading} className="bg-green-600 hover:bg-green-700">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate My Activity Plan'}
            </Button>
        </div>
    );
}