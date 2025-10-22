import React, { useState, useEffect } from 'react';
import { RoadmapPlan } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Sparkles, ArrowRight, BookOpen } from 'lucide-react';

export default function AIHighSchoolCoursePlan({ user }) {
    const [plan, setPlan] = useState(null);
    const [coursePlan, setCoursePlan] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!user?.id) {
            setIsLoading(false);
            return;
        }

        const fetchPlan = async () => {
            setIsLoading(true);
            try {
                const plans = await RoadmapPlan.filter({ user_id: user.id }, '-created_date', 1);
                if (plans && plans.length > 0) {
                    const latestPlan = plans[0];
                    setPlan(latestPlan);
                    const planData = JSON.parse(latestPlan.plan_json);
                    if (planData.course_plan) {
                        setCoursePlan(planData.course_plan);
                    }
                }
            } catch (error) {
                console.error("Error fetching roadmap plan:", error);
            }
            setIsLoading(false);
        };

        fetchPlan();
    }, [user]);

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
            </div>
        );
    }

    if (!coursePlan) {
        return (
            <div className="text-center p-4">
                <Sparkles className="w-8 h-8 mx-auto text-support mb-3" />
                <h4 className="font-semibold text-text-primary mb-2">Unlock Your Personalized Course Plan</h4>
                <p className="text-sm text-text-secondary mb-4">
                    Generate a comprehensive AI roadmap to see course recommendations tailored to your goals.
                </p>
                <Link to={createPageUrl("RoadmapAgent")}>
                    <Button className="bg-[var(--accent)] hover:bg-[var(--accent-light)]">
                        Generate My Roadmap
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                </Link>
            </div>
        );
    }
    
    // Ensure we have a consistent order for grades
    const gradeOrder = ["9th_grade", "10th_grade", "11th_grade", "12th_grade"];
    const planEntries = Object.entries(coursePlan).filter(([grade]) => grade !== 'additional_recommendations');
    
    // Sort the entries based on our defined grade order
    planEntries.sort(([a], [b]) => gradeOrder.indexOf(a) - gradeOrder.indexOf(b));


    return (
        <div className="space-y-4">
            {planEntries.map(([grade, courses]) => (
                <div key={grade}>
                    <h5 className="font-semibold text-md text-text-primary mb-2 capitalize">
                        {grade.replace('_', ' ')}
                    </h5>
                    <ul className="space-y-3">
                        {Array.isArray(courses) && courses.map((course, idx) => (
                            <li key={idx} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <p className="font-semibold text-sm text-text-primary">{course.course}</p>
                                <p className="text-xs text-text-secondary mt-1">{course.reason}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}

            {coursePlan.additional_recommendations && (
                 <div className="mt-4">
                    <h5 className="font-semibold text-md text-text-primary mb-2">
                        Additional Recommendations
                    </h5>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 rounded-lg text-sm text-blue-800 dark:text-blue-200">
                         <ul className="space-y-2">
                            {coursePlan.additional_recommendations.map((rec, idx) => (
                                <li key={idx}><strong>{rec.item}:</strong> {rec.details}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
}