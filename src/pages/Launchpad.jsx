
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { CareerLaunchPlan } from '@/api/entities';
import { GradSchoolTarget } from '@/api/entities';
import { FinancialReadiness } from '@/api/entities';
import { AlumniProfile } from '@/api/entities';
import { CareerProfile } from '@/api/entities';
import { ApplicationTracker } from '@/api/entities';
import { SemesterFinance } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Rocket, Briefcase, GraduationCap, DollarSign, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import LaunchPlanSetup from '../components/launchpad/LaunchPlanSetup';
import JobSearchPath from '../components/launchpad/JobSearchPath';
import GradSchoolPath from '../components/launchpad/GradSchoolPath';
import FinancialLiteracy from '../components/launchpad/FinancialLiteracy';
import AlumniTransition from '../components/launchpad/AlumniTransition';

export default function Launchpad() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [launchPlan, setLaunchPlan] = useState(null);
    const [gradTargets, setGradTargets] = useState([]);
    const [financialReadiness, setFinancialReadiness] = useState(null);
    const [alumniProfile, setAlumniProfile] = useState(null);
    const [careerProfile, setCareerProfile] = useState(null);
    const [applications, setApplications] = useState([]);
    const [semesterFinances, setSemesterFinances] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [hasAccess, setHasAccess] = useState(false);

    const checkAccess = useCallback((studentData) => {
        // Check if student is senior year or enrolled in college for 3+ years
        if (!studentData) return false;
        
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        const academicYear = currentMonth >= 6 ? currentYear + 1 : currentYear;
        
        // High school seniors
        if (studentData.high_school_class_year === academicYear) {
            return true;
        }
        
        // College seniors (enrolled for 3+ years)
        if (studentData.status === 'Enrolled' && studentData.high_school_class_year) {
            const yearsInCollege = currentYear - studentData.high_school_class_year;
            return yearsInCollege >= 3;
        }
        
        return false;
    }, []);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            // Load student data
            let studentData = null;
            if (userData.user_role === 'Student') {
                try {
                    const students = await Student.filter({ user_id: userData.id });
                    studentData = students[0];
                } catch (error) {
                    console.warn("Could not load student data:", error);
                }
            } else if (userData.family_id) {
                try {
                    const familyStudents = await Student.filter({ family_id: userData.family_id });
                    studentData = familyStudents[0]; // Default to first student
                } catch (error) {
                    console.warn("Could not load family students:", error);
                }
            }

            if (!studentData) {
                setIsLoading(false);
                return;
            }

            setStudent(studentData);

            // Check if user has access to Launchpad
            const access = checkAccess(studentData);
            setHasAccess(access);

            if (!access) {
                setIsLoading(false);
                return;
            }

            // Load all Launchpad data with individual error handling
            try {
                const launchPlanData = await CareerLaunchPlan.filter({ student_id: studentData.id });
                setLaunchPlan(launchPlanData[0] || null);
            } catch (error) {
                console.warn("Could not load launch plan data:", error);
                setLaunchPlan(null);
            }

            try {
                const gradTargetsData = await GradSchoolTarget.filter({ student_id: studentData.id });
                setGradTargets(gradTargetsData);
            } catch (error) {
                console.warn("Could not load grad school targets:", error);
                setGradTargets([]);
            }

            try {
                const financialReadinessData = await FinancialReadiness.filter({ student_id: studentData.id });
                setFinancialReadiness(financialReadinessData[0] || null);
            } catch (error) {
                console.warn("Could not load financial readiness data:", error);
                setFinancialReadiness(null);
            }

            try {
                const alumniProfileData = await AlumniProfile.filter({ student_id: studentData.id });
                setAlumniProfile(alumniProfileData[0] || null);
            } catch (error) {
                console.warn("Could not load alumni profile data:", error);
                setAlumniProfile(null);
            }

            try {
                const careerProfileData = await CareerProfile.filter({ student_id: studentData.id });
                setCareerProfile(careerProfileData[0] || null);
            } catch (error) {
                console.warn("Could not load career profile data:", error);
                setCareerProfile(null);
            }

            try {
                const applicationsData = await ApplicationTracker.filter({ student_id: studentData.id });
                setApplications(applicationsData);
            } catch (error) {
                console.warn("Could not load applications data:", error);
                setApplications([]);
            }

            try {
                const semesterFinancesData = await SemesterFinance.filter({ student_id: studentData.id });
                setSemesterFinances(semesterFinancesData);
            } catch (error) {
                console.warn("Could not load semester finances data:", error);
                setSemesterFinances([]);
            }

        } catch (error) {
            console.error("Error loading Launchpad data:", error);
            // Optionally, set a general error state or show a toast
            toast.error("Failed to load some Launchpad data. Please try again.");
        }
        setIsLoading(false);
    }, [checkAccess]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handlePlanCreated = (plan) => {
        setLaunchPlan(plan);
        toast.success("Launch plan created successfully!");
    };

    const handleGradTargetAdded = (target) => {
        setGradTargets(prev => [...prev, target]);
        toast.success("Graduate school target added!");
    };

    const handleFinancialReadinessUpdated = (readiness) => {
        setFinancialReadiness(readiness);
        toast.success("Financial readiness updated!");
    };

    const handleAlumniProfileCreated = (profile) => {
        setAlumniProfile(profile);
        toast.success("Alumni profile created! Welcome to The Village mentorship community!");
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-12 w-full" />
                    <div className="grid gap-4">
                        {Array(6).fill(0).map((_, i) => (
                            <Skeleton key={i} className="h-32" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!hasAccess) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        The Launchpad is available for graduating seniors and students in their final year of college. 
                        Complete your student profile or check back when you're closer to graduation.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    // If no launch plan exists, show setup wizard
    if (!launchPlan) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl flex items-center justify-center">
                        <Rocket className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">🚀 Graduation & Beyond Launchpad</h1>
                        <p className="text-gray-600">Plan your next chapter with confidence</p>
                    </div>
                </div>

                <LaunchPlanSetup 
                    student={student}
                    careerProfile={careerProfile}
                    onPlanCreated={handlePlanCreated}
                />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl flex items-center justify-center">
                    <Rocket className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">🚀 Graduation & Beyond Launchpad</h1>
                    <p className="text-gray-600">Your roadmap to post-graduation success</p>
                </div>
            </div>

            {/* Progress Overview */}
            <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-purple-600" />
                        Your Launch Plan Progress
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-purple-600">
                                {launchPlan.goal.charAt(0).toUpperCase() + launchPlan.goal.slice(1).replace('_', ' ')}
                            </div>
                            <div className="text-sm text-gray-600">Primary Goal</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">{gradTargets.length}</div>
                            <div className="text-sm text-gray-600">Grad School Targets</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-green-600">{applications.length}</div>
                            <div className="text-sm text-gray-600">Job Applications</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-orange-600">
                                {financialReadiness ? '$' + (financialReadiness.monthly_payment_simulated || 0) : 'Not Set'}
                            </div>
                            <div className="text-sm text-gray-600">Est. Loan Payment</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid w-full max-w-2xl grid-cols-4">
                    <TabsTrigger value="job" className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        Job Search
                    </TabsTrigger>
                    <TabsTrigger value="grad" className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4" />
                        Grad School
                    </TabsTrigger>
                    <TabsTrigger value="financial" className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Financial
                    </TabsTrigger>
                    <TabsTrigger value="alumni" className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Alumni
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="job">
                    <JobSearchPath 
                        student={student}
                        launchPlan={launchPlan}
                        careerProfile={careerProfile}
                        applications={applications}
                        onUpdate={loadData}
                    />
                </TabsContent>

                <TabsContent value="grad">
                    <GradSchoolPath 
                        student={student}
                        launchPlan={launchPlan}
                        gradTargets={gradTargets}
                        onTargetAdded={handleGradTargetAdded}
                        onUpdate={loadData}
                    />
                </TabsContent>

                <TabsContent value="financial">
                    <FinancialLiteracy 
                        student={student}
                        financialReadiness={financialReadiness}
                        semesterFinances={semesterFinances}
                        onUpdate={handleFinancialReadinessUpdated}
                    />
                </TabsContent>

                <TabsContent value="alumni">
                    <AlumniTransition 
                        student={student}
                        alumniProfile={alumniProfile}
                        onProfileCreated={handleAlumniProfileCreated}
                        onUpdate={loadData}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}
