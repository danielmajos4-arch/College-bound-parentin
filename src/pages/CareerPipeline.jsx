import React, { useState, useEffect, useCallback } from 'react';
import { CareerProfile } from '@/api/entities';
import { Opportunity } from '@/api/entities';
import { OpportunityMatch } from '@/api/entities';
import { ApplicationTracker } from '@/api/entities';
import { InterviewPrepKit } from '@/api/entities';
import { Student } from '@/api/entities';
import { User } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Briefcase, Target, FileText, Users, Plus } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import CareerProfileSetup from '../components/career/CareerProfileSetup';
import OpportunitySearch from '../components/career/OpportunitySearch';
import ApplicationBoard from '../components/career/ApplicationBoard';
import ResumeScanner from '../components/career/ResumeScanner';
import InterviewPrep from '../components/career/InterviewPrep';

export default function CareerPipeline() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [careerProfile, setCareerProfile] = useState(null);
    const [opportunities, setOpportunities] = useState([]);
    const [applications, setApplications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            const students = await Student.filter({ family_id: userData.family_id });
            const currentStudent = students.find(s => s.status === 'Enrolled') || students[0];
            
            if (currentStudent) {
                setStudent(currentStudent);
                
                // Load career profile
                const profiles = await CareerProfile.filter({ student_id: currentStudent.id });
                setCareerProfile(profiles[0] || null);
                
                // Load applications
                const apps = await ApplicationTracker.filter({ student_id: currentStudent.id }, '-updated_date');
                setApplications(apps);
                
                // Load opportunities if profile exists
                if (profiles[0]) {
                    const opps = await Opportunity.filter({ level: getCurrentLevel(currentStudent) }, '-created_date', 50);
                    setOpportunities(opps);
                }
            }
        } catch (error) {
            console.error("Error loading career pipeline data:", error);
        }
        setIsLoading(false);
    }, []);

    const getCurrentLevel = (student) => {
        const currentYear = new Date().getFullYear();
        const classYear = student.high_school_class_year;
        const collegeYear = currentYear - classYear + 1;
        
        if (collegeYear <= 1) return 'frosh';
        if (collegeYear === 2) return 'soph';
        if (collegeYear === 3) return 'jr';
        return 'sr';
    };

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleProfileCreated = (profile) => {
        setCareerProfile(profile);
        setActiveTab("search");
        toast.success("Career profile created! Let's find some opportunities.");
    };

    const handleApplicationUpdate = (updatedApp) => {
        setApplications(prev => prev.map(app => 
            app.id === updatedApp.id ? updatedApp : app
        ));
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                <Skeleton className="h-10 w-72" />
                <div className="grid md:grid-cols-3 gap-6">
                    {Array(6).fill(0).map((_, i) => (
                        <Skeleton key={i} className="h-48" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Career Pipeline</h1>
                    <p className="text-gray-600">Your pathway to meaningful internships and career opportunities</p>
                </div>
            </div>

            {!careerProfile ? (
                <CareerProfileSetup student={student} onProfileCreated={handleProfileCreated} />
            ) : (
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-5">
                        <TabsTrigger value="overview">
                            <Target className="w-4 h-4 mr-2" />
                            Overview
                        </TabsTrigger>
                        <TabsTrigger value="search">
                            <Briefcase className="w-4 h-4 mr-2" />
                            Find Opportunities
                        </TabsTrigger>
                        <TabsTrigger value="applications">
                            <FileText className="w-4 h-4 mr-2" />
                            My Applications
                        </TabsTrigger>
                        <TabsTrigger value="resume">
                            <FileText className="w-4 h-4 mr-2" />
                            Resume Tools
                        </TabsTrigger>
                        <TabsTrigger value="prep">
                            <Users className="w-4 h-4 mr-2" />
                            Interview Prep
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid md:grid-cols-3 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Target className="w-5 h-5 text-blue-600" />
                                        Career Profile
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Target Roles</p>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {careerProfile.target_roles?.slice(0, 3).map(role => (
                                                <Badge key={role} variant="outline" className="text-xs">
                                                    {role}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Industries</p>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {careerProfile.target_industries?.slice(0, 2).map(industry => (
                                                <Badge key={industry} variant="secondary" className="text-xs">
                                                    {industry}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => setActiveTab("search")}>
                                        Update Profile
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-green-600" />
                                        Application Pipeline
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span>Applied</span>
                                            <span>{applications.filter(a => a.status !== 'saved').length}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span>Interviews</span>
                                            <span>{applications.filter(a => a.status === 'interview').length}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span>Offers</span>
                                            <span>{applications.filter(a => a.status === 'offer').length}</span>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => setActiveTab("applications")}>
                                        View Applications
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="w-5 h-5 text-purple-600" />
                                        Network Power
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-purple-600">
                                            {applications.filter(a => a.referral_contact_id).length}
                                        </div>
                                        <p className="text-sm text-gray-600">Referral connections</p>
                                    </div>
                                    <Button variant="outline" size="sm" className="w-full">
                                        Explore The Village
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="search">
                        <OpportunitySearch 
                            opportunities={opportunities}
                            careerProfile={careerProfile}
                            student={student}
                            applications={applications}
                            onApplicationUpdate={handleApplicationUpdate}
                        />
                    </TabsContent>

                    <TabsContent value="applications">
                        <ApplicationBoard 
                            applications={applications}
                            opportunities={opportunities}
                            onApplicationUpdate={handleApplicationUpdate}
                        />
                    </TabsContent>

                    <TabsContent value="resume">
                        <ResumeScanner 
                            careerProfile={careerProfile}
                            student={student}
                        />
                    </TabsContent>

                    <TabsContent value="prep">
                        <InterviewPrep 
                            student={student}
                            applications={applications.filter(a => a.status === 'interview')}
                        />
                    </TabsContent>
                </Tabs>
            )}
        </div>
    );
}