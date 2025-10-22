
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Rocket, Users } from 'lucide-react';
import PassionProfileBuilder from '../components/middle-school/PassionProfileBuilder';
import ActivityPlanner from '../components/middle-school/ActivityPlanner';
import ParentCoachToolkit from '../components/middle-school/ParentCoachToolkit';
import { Skeleton } from '@/components/ui/skeleton';

export default function MiddleSchoolFoundation() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);
            // Assuming the first student linked to the family is the one to use.
            // In a multi-student household, a student selector would be needed.
            const students = await Student.filter({ family_id: userData.family_id });
            if (students.length > 0) {
                setStudent(students[0]);
            }
        } catch (error) {
            console.error("Error loading user/student data:", error);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);
    
    const onProfileComplete = () => {
        // Refresh data to get the completed profile and unlock activity planner
        loadData();
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
                <Skeleton className="h-24 w-full" />
                <div className="grid lg:grid-cols-2 gap-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
                <Skeleton className="h-48 w-full" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 bg-blue-50/50 rounded-lg">
            <div className="text-center space-y-4">
                 <div className="flex items-center justify-center gap-3 mb-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-sky-500 rounded-2xl flex items-center justify-center">
                        <Rocket className="w-8 h-8 text-white" />
                    </div>
                </div>
                <h1 className="text-4xl font-bold text-gray-900">Middle School Foundation Builder</h1>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Grades 6-8: Discover your passions and build the groundwork for a standout high school profile.
                </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-8">
                    {/* Passion Profile Builder */}
                    <Card className="shadow-lg border-0">
                        <CardHeader className="bg-gradient-to-r from-blue-100 to-sky-100">
                            <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                                <Lightbulb className="w-6 h-6 text-blue-600" />
                                1. Build Your Passion Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <PassionProfileBuilder 
                                student={student}
                                onComplete={onProfileComplete}
                            />
                        </CardContent>
                    </Card>
                    
                    {/* Activity Planner */}
                    <Card className="shadow-lg border-0">
                         <CardHeader className="bg-gradient-to-r from-green-100 to-teal-100">
                            <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                                <Rocket className="w-6 h-6 text-green-600" />
                                2. Plan Your Activities
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <ActivityPlanner student={student} />
                        </CardContent>
                    </Card>
                </div>

                {/* Parent-as-Coach Toolkit */}
                <div className="lg:col-span-1 sticky top-8">
                    <Card className="shadow-lg border-0">
                        <CardHeader className="bg-gradient-to-r from-purple-100 to-pink-100">
                            <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                                <Users className="w-6 h-6 text-purple-600" />
                                Parent-as-Coach Toolkit
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                           <ParentCoachToolkit />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
