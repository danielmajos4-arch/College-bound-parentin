import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Family } from "@/api/entities";
import { Parent } from "@/api/entities";
import { Student } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, User as UserIcon, Users, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function Pillar1() {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [progress, setProgress] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            // Check family profile completion
            let familyProfileComplete = false;
            let familyMembersInvited = false;

            if (userData.family_id) {
                try {
                    // Check if family record exists
                    const family = await Family.get(userData.family_id);
                    
                    // Check if parent profiles exist
                    const parents = await Parent.filter({ user_id: userData.id });
                    
                    // Check if student profiles exist
                    const students = await Student.filter({ family_id: userData.family_id });
                    
                    // Family profile is complete if we have family record, parent record, and at least one student
                    familyProfileComplete = family && parents.length > 0 && students.length > 0;
                    
                    // Check if multiple users are associated with this family (invited members joined)
                    const familyMembers = await User.filter({ family_id: userData.family_id });
                    familyMembersInvited = familyMembers.length > 1;
                    
                } catch (error) {
                    console.error("Error checking family data:", error);
                }
            }

            // Define Pillar 1 tasks with improved completion logic
            const pillar1Tasks = [
                {
                    id: "P1-T1",
                    title: "Complete Family Profile",
                    description: "Fill out your family, parent, and student information to personalize your experience.",
                    task_type: "form",
                    points: 50,
                    status: familyProfileComplete ? "done" : "todo",
                    role_scope: "all"
                },
                {
                    id: "P1-T2", 
                    title: "Invite Family Members",
                    description: "Invite your spouse and student(s) to the platform to collaborate.",
                    task_type: "form",
                    points: 50,
                    status: familyMembersInvited ? "done" : "todo",
                    role_scope: "parent"
                }
            ];
            
            setTasks(pillar1Tasks);
            
            // Calculate progress
            const totalPoints = pillar1Tasks.reduce((sum, task) => sum + task.points, 0);
            const completedPoints = pillar1Tasks
                .filter(task => task.status === "done")
                .reduce((sum, task) => sum + task.points, 0);
            
            setProgress(totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0);
            
        } catch (error) {
            console.error("Error loading Pillar 1 data:", error);
        }
        setIsLoading(false);
    };

    // Add a refresh function to update task status when user returns to the page
    const refreshTaskStatus = () => {
        loadData();
    };

    const getTaskIcon = (task) => {
        if (task.status === "done") {
            return <CheckCircle2 className="w-5 h-5 text-green-600" />;
        }
        return <Clock className="w-5 h-5 text-gray-400" />;
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                    <div className="space-y-4">
                        {Array(2).fill(0).map((_, i) => (
                            <div key={i} className="h-24 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="space-y-4">
                <Link to={createPageUrl("Pillars")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700">
                    <ArrowLeft className="w-4 h-4" />
                    Back to 9 Pillars
                </Link>
                
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl flex items-center justify-center text-2xl">
                        🚀
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Pillar 1: Get Started Now</h1>
                        <p className="text-gray-600">Complete your foundation to unlock personalized guidance</p>
                    </div>
                </div>
            </div>

            {/* Progress Card */}
            <Card className="bg-gradient-to-r from-blue-50 to-teal-50 border-0 shadow-lg">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Pillar Progress</CardTitle>
                        <Badge variant={progress >= 95 ? "default" : "secondary"} className={progress >= 95 ? "bg-green-600" : ""}>
                            {progress}% Complete
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <Progress value={progress} className="h-4 mb-4" />
                    <p className="text-gray-600">
                        {progress === 0 && "Complete both tasks below to finish this pillar."}
                        {progress > 0 && progress < 95 && "Great start! Finish the remaining tasks."}
                        {progress >= 95 && "🎉 Congratulations! You've completed Pillar 1!"}
                    </p>
                    <div className="mt-4">
                        <Button onClick={refreshTaskStatus} variant="outline" size="sm">
                            Refresh Status
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Tasks Section */}
            <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">Tasks</h2>
                
                {tasks.map((task, index) => (
                    <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className={`transition-all duration-200 ${
                            task.status === "done" ? "border-green-200 bg-green-50" : "hover:shadow-md"
                        }`}>
                            <CardContent className="p-6">
                                <div className="flex items-start gap-4">
                                    {getTaskIcon(task)}
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{task.title}</h3>
                                                <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline">
                                                    {task.points} points
                                                </Badge>
                                                {task.role_scope !== "all" && (
                                                    <Badge variant="secondary">
                                                        {task.role_scope}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                        
                                        {/* Task-specific content */}
                                        {task.id === "P1-T1" && task.status !== "done" && (
                                            <div className="bg-white p-4 rounded-lg border">
                                                <p className="text-sm text-gray-600 mb-3">
                                                    Complete your family profile by adding parent and student information.
                                                </p>
                                                <Link to={createPageUrl("FamilyProfile")}>
                                                    <Button>
                                                        <UserIcon className="w-4 h-4 mr-2" />
                                                        Complete Profile
                                                    </Button>
                                                </Link>
                                            </div>
                                        )}
                                        
                                        {task.id === "P1-T2" && task.status !== "done" && (
                                            <div className="bg-white p-4 rounded-lg border">
                                                 <p className="text-sm text-gray-600 mb-3">
                                                    Send invitations to your family members to join the platform.
                                                </p>
                                                <Link to={createPageUrl("InviteFamily")}>
                                                    <Button>
                                                        <Users className="w-4 h-4 mr-2" />
                                                        Invite Family
                                                    </Button>
                                                </Link>
                                            </div>
                                        )}

                                        {task.status === "done" && (
                                            <div className="bg-green-50 text-green-800 p-3 rounded-lg text-sm">
                                                ✅ Task completed! Great job.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Next Steps */}
            {progress >= 95 && (
                <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-6 text-center">
                        <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-green-900 mb-2">
                            Pillar 1 Complete!
                        </h3>
                        <p className="text-green-700 mb-4">
                            Excellent work! You've laid the foundation for your college journey.
                        </p>
                        <Link to={createPageUrl("Pillar2Informed")}>
                            <Button className="bg-green-600 hover:bg-green-700">
                                Continue to Pillar 2: Get Informed
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}