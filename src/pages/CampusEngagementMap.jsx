import React, { useState, useEffect, useCallback } from 'react';
import { CampusEngagement } from '@/api/entities';
import { EngagementScore } from '@/api/entities';
import { Student } from '@/api/entities';
import { User } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Award, TrendingUp, Plus, Share2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import EngagementDashboard from '../components/engagement/EngagementDashboard';
import ActivityList from '../components/engagement/ActivityList';
import EngagementRecommendations from '../components/engagement/EngagementRecommendations';
import VillageConnections from '../components/engagement/VillageConnections';
import ActivityForm from '../components/engagement/ActivityForm';

export default function CampusEngagementMap() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [engagements, setEngagements] = useState([]);
    const [engagementScore, setEngagementScore] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddingActivity, setIsAddingActivity] = useState(false);
    const [activeTab, setActiveTab] = useState("dashboard");

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            const students = await Student.filter({ family_id: userData.family_id });
            const currentStudent = students.find(s => s.status === 'Enrolled') || students[0];
            
            if (currentStudent) {
                setStudent(currentStudent);
                
                const [engagementData, scoreData] = await Promise.all([
                    CampusEngagement.filter({ student_id: currentStudent.id }, '-last_updated_at'),
                    EngagementScore.filter({ student_id: currentStudent.id })
                ]);
                
                setEngagements(engagementData);
                setEngagementScore(scoreData[0] || null);
                
                // Generate recommendations if we have activities
                if (engagementData.length > 0) {
                    await generateRecommendations(currentStudent, engagementData);
                }
            }
        } catch (error) {
            console.error("Error loading engagement data:", error);
            toast.error("Failed to load engagement data");
        }
        setIsLoading(false);
    }, []);

    const generateRecommendations = async (studentData, activities) => {
        try {
            const prompt = `Analyze this college student's campus engagement and provide 2-3 specific recommendations for growth:

Student Profile:
- Major: ${studentData.intended_majors?.join(', ') || 'Undeclared'}
- Year: ${studentData.high_school_class_year ? (4 - (studentData.high_school_class_year - new Date().getFullYear())) : 'Unknown'}

Current Activities:
${activities.map(a => `- ${a.org_name} (${a.category}, ${a.role}): ${a.outcomes || 'No outcomes listed'}`).join('\n')}

Provide actionable recommendations focusing on:
1. Leadership development opportunities
2. Category balance (breadth vs depth)
3. Impact documentation

Keep each recommendation under 120 characters.`;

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
                                    category: { type: "string" },
                                    priority: { type: "string", "enum": ["high", "medium", "low"] }
                                }
                            }
                        }
                    }
                }
            });

            setRecommendations(response.recommendations || []);
        } catch (error) {
            console.error("Error generating recommendations:", error);
        }
    };

    const calculateEngagementScore = (activities) => {
        const categories = [...new Set(activities.map(a => a.category))];
        const leadershipRoles = activities.filter(a => ['officer', 'founder', 'captain'].includes(a.role));
        const impactEvents = activities.filter(a => a.outcomes && a.outcomes.trim());
        
        const breadth = categories.length;
        const depth = Math.max(...activities.map(a => {
            const roleWeights = { member: 1, volunteer: 1, officer: 3, captain: 3, founder: 4, mentor: 2 };
            return roleWeights[a.role] || 1;
        }));
        
        const score = Math.min(100, 
            (breadth * 15) + 
            (depth * 20) + 
            (leadershipRoles.length * 25) + 
            (impactEvents.length * 10)
        );
        
        return {
            breadth,
            depth,
            leadership_roles_count: leadershipRoles.length,
            impact_events_count: impactEvents.length,
            score_total: score
        };
    };

    const handleActivityAdded = async (newActivity) => {
        try {
            const created = await CampusEngagement.create(newActivity);
            const updatedEngagements = [...engagements, created];
            setEngagements(updatedEngagements);
            
            // Recalculate and update engagement score
            const newScore = calculateEngagementScore(updatedEngagements);
            if (engagementScore) {
                await EngagementScore.update(engagementScore.id, newScore);
                setEngagementScore({ ...engagementScore, ...newScore });
            } else {
                const created = await EngagementScore.create({ ...newScore, student_id: student.id });
                setEngagementScore(created);
            }
            
            // Regenerate recommendations
            await generateRecommendations(student, updatedEngagements);
            
            setIsAddingActivity(false);
            toast.success("Campus activity added successfully!");
            
            if (window.analytics) {
                window.analytics.track('engagement_activity_added', {
                    category: newActivity.category,
                    role: newActivity.role
                });
            }
        } catch (error) {
            console.error("Error adding activity:", error);
            toast.error("Failed to add activity");
        }
    };

    useEffect(() => {
        loadData();
    }, [loadData]);

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                <Skeleton className="h-10 w-72" />
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <Skeleton className="h-64" />
                        <Skeleton className="h-48" />
                    </div>
                    <Skeleton className="h-80" />
                </div>
            </div>
        );
    }

    if (!student || student.status !== 'Enrolled') {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                <Alert>
                    <AlertDescription>
                        Campus Engagement Map is available for enrolled college students. 
                        Please update your student status to "Enrolled" to access this feature.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-xl flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Campus Engagement Map</h1>
                        <p className="text-gray-600">Track your involvement and leadership growth</p>
                    </div>
                </div>
                
                <Button onClick={() => setIsAddingActivity(true)} className="bg-purple-600 hover:bg-purple-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Log Activity
                </Button>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid w-full max-w-2xl grid-cols-4">
                    <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                    <TabsTrigger value="activities">Activities</TabsTrigger>
                    <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
                    <TabsTrigger value="connections">Village</TabsTrigger>
                </TabsList>

                <TabsContent value="dashboard" className="space-y-6">
                    <EngagementDashboard 
                        student={student}
                        engagements={engagements}
                        engagementScore={engagementScore}
                    />
                </TabsContent>

                <TabsContent value="activities" className="space-y-6">
                    <ActivityList 
                        engagements={engagements}
                        onRefresh={loadData}
                    />
                </TabsContent>

                <TabsContent value="recommendations" className="space-y-6">
                    <EngagementRecommendations 
                        recommendations={recommendations}
                        student={student}
                        onRefresh={loadData}
                    />
                </TabsContent>

                <TabsContent value="connections" className="space-y-6">
                    <VillageConnections 
                        engagements={engagements}
                        student={student}
                    />
                </TabsContent>
            </Tabs>

            <ActivityForm
                isOpen={isAddingActivity}
                onOpenChange={setIsAddingActivity}
                onSubmit={handleActivityAdded}
                student={student}
            />
        </div>
    );
}