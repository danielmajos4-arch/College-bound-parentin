
import React, { useState, useEffect, useCallback } from "react";
import { Scholarship } from "@/api/entities";
import { User } from "@/api/entities"; // Keep import for User entity if it's used elsewhere, but not directly for User.me() in this component anymore.
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ScholarshipCard from "../scholarships/ScholarshipCard";

export default function FeaturedScholarships({ showHeader = true, maxScholarships = 5, user }) {
    const [scholarships, setScholarships] = useState([]);
    // Remove user state since it's passed as prop
    const [isLoading, setIsLoading] = useState(true);

    const loadData = useCallback(async () => {
        try {
            // Remove User.me() call since user is passed as prop
            const allScholarships = await Scholarship.filter({ is_active: true, is_featured: true }, '-priority', maxScholarships + 10);

            // Filter scholarships based on user's profile
            let filteredScholarships = allScholarships;
            
            if (user?.grade_level) {
                filteredScholarships = filteredScholarships.filter(scholarship => 
                    scholarship.grade_levels?.includes(user.grade_level) || 
                    scholarship.grade_levels?.includes('all')
                );
            }

            if (user?.interests?.length > 0) {
                // Prioritize scholarships that match user's interests
                filteredScholarships = filteredScholarships.sort((a, b) => {
                    const aMatches = a.academic_interests?.some(interest => 
                        user.interests.some(userInterest => 
                            interest.toLowerCase().includes(userInterest.toLowerCase())
                        )
                    ) ? 1 : 0;
                    
                    const bMatches = b.academic_interests?.some(interest => 
                        user.interests.some(userInterest => 
                            interest.toLowerCase().includes(userInterest.toLowerCase())
                        )
                    ) ? 1 : 0;

                    return bMatches - aMatches;
                });
            }

            // Prioritize Editor's Picks
            filteredScholarships = filteredScholarships.sort((a, b) => {
                if (a.is_editors_pick && !b.is_editors_pick) return -1;
                if (!a.is_editors_pick && b.is_editors_pick) return 1;
                return b.priority - a.priority;
            });

            setScholarships(filteredScholarships.slice(0, maxScholarships));
        } catch (error) {
            console.error("Error loading scholarships:", error);
        }
        setIsLoading(false);
    }, [maxScholarships, user]); // Add user as dependency

    useEffect(() => {
        // Only load data if user object is available (or null, which means it has been fetched)
        // This prevents double-loading if user prop changes from undefined to null/object.
        // It's important for the parent component to pass `user` either as `null` or the actual user object once available.
        if (user !== undefined) { 
            loadData();
        }
    }, [loadData, user]); // Add user to useEffect dependency array as well, to re-run when user object changes

    if (isLoading) {
        return (
            <Card className="border-0 shadow-lg">
                {showHeader && (
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            🏆 Featured Scholarships
                        </CardTitle>
                    </CardHeader>
                )}
                <CardContent>
                    <div className="animate-pulse space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="p-4 border rounded-lg">
                                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                                <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-0 shadow-lg">
            {showHeader && (
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            🏆 Featured Scholarships
                            {user?.grade_level && (
                                <Badge variant="outline" className="text-xs">
                                    For {user.grade_level}s
                                </Badge>
                            )}
                        </CardTitle>
                        <Link to={createPageUrl("ScholarshipAcademy")}>
                            <div className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                                View All
                                <ArrowRight className="w-4 h-4" />
                            </div>
                        </Link>
                    </div>
                </CardHeader>
            )}
            <CardContent className="space-y-4">
                {scholarships.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <GraduationCap className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No scholarships match your profile yet</p>
                        <p className="text-sm">Complete your profile to see personalized recommendations</p>
                    </div>
                ) : (
                    scholarships.map((scholarship) => (
                        <ScholarshipCard
                            key={scholarship.id}
                            scholarship={scholarship}
                            showSaveButton={true}
                            onSaveToggle={loadData}
                            user={user}
                        />
                    ))
                )}
            </CardContent>
        </Card>
    );
}
