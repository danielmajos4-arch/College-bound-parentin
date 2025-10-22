
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, CheckCircle2, AlertTriangle, Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/auth/AuthGuard'; // Changed from PremiumGuard to AuthGuard

// ============================================================================
// UTILITY FUNCTIONS FOR PLAN NORMALIZATION
// ============================================================================

const asArr = v => (Array.isArray(v) ? v : []);

function normalizePlanV2(p = {}) {
    return {
        format_version: p.format_version ?? 'v2',
        student: p.student ?? {},
        summary: typeof p.summary === 'string' ? p.summary : '',
        milestones: asArr(p.milestones),
        weekly_actions: asArr(p.weekly_actions),
        scholarship_plan: p.scholarship_plan ?? {},
        testing_plan: p.testing_plan ?? {},
    };
}

function ensureBaseline(plan, grade) {
    if (!plan.weekly_actions || plan.weekly_actions.length < 6) {
        plan.weekly_actions = (plan.weekly_actions || []).concat([
            { title: "Start scholarship tracker (3 this week)", tips: "Reuse essays with light edits", links: [] },
            { title: "Block SAT/ACT practice (3×45m)", tips: "Use official QBank", links: [] },
            { title: "Email counselor for course audit", tips: "Use in-app draft", links: [] },
            { title: "EC depth step", tips: "Define a leadership micro-project", links: [] },
            { title: "Shortlist 3 summer programs", tips: "Match interest + budget", links: [] },
            { title: "Create story bank (10 moments)", tips: "Impact • resilience • initiative", links: [] }
        ]).slice(0, 10);
    }
    
    if (!plan.scholarship_plan?.weekly_target) {
        const gradeNum = parseInt(grade) || 11;
        const t = gradeNum === 12 ? 4 : gradeNum === 11 ? 3 : gradeNum === 10 ? 2 : 1;
        plan.scholarship_plan = {
            ...(plan.scholarship_plan || {}),
            weekly_target: t,
            buckets: plan.scholarship_plan?.buckets || ["Merit", "Local/State", "Identity", "Major-Specific"]
        };
    }
    
    if (!plan.milestones || plan.milestones.length < 4) {
        plan.milestones = (plan.milestones || []).concat([
            { title: "Complete college list", due_by: null, why_it_matters: "Foundation for all application work" },
            { title: "Draft personal statement", due_by: null, why_it_matters: "Core essay for Common App" },
            { title: "Submit 10 scholarship applications", due_by: null, why_it_matters: "Reduce financial burden" },
            { title: "Complete standardized testing", due_by: null, why_it_matters: "Meet admission requirements" }
        ]).slice(0, 8);
    }
    
    return plan;
}

// ============================================================================
// CONVERSION FUNCTION: V2 format -> TimelineTask records
// ============================================================================

function convertV2ToTasks(plan, student) {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const academicYear = currentMonth >= 8 ? currentYear : currentYear - 1;
    const grade = student.high_school_class_year - academicYear;
    
    const getStageKey = (gradeNum) => {
        if (gradeNum <= 8) return 'middle';
        if (gradeNum <= 12) return 'hs';
        return 'ug_admissions';
    };
    
    const stageKey = getStageKey(grade);
    const tasks = [];
    
    // Add weekly actions
    (plan.weekly_actions ?? []).forEach((action, idx) => {
        tasks.push({
            task_id: `weekly_${idx + 1}`,
            title: action.title || 'Weekly Action',
            stage_key: `${stageKey}.courses`,
            assignee: "both",
            description: action.tips || '',
            due_date: null,
            priority: "High",
            tags: ["weekly", "immediate"],
            timeline: {
                granularity: "none",
                label: "Next 4 Weeks"
            }
        });
    });
    
    // Add milestones
    (plan.milestones ?? []).forEach((milestone, idx) => {
        tasks.push({
            task_id: `milestone_${idx + 1}`,
            title: milestone.title || 'Milestone',
            stage_key: `${stageKey}.extracurriculars`,
            assignee: "both",
            description: milestone.why_it_matters || '',
            due_date: milestone.due_by || null,
            priority: "Med",
            tags: ["milestone"],
            timeline: {
                granularity: "season",
                label: "This Academic Year"
            }
        });
    });
    
    return tasks;
}

// ============================================================================
// MAIN COMPONENT LOGIC
// ============================================================================

function RoadmapAgentContent() {
    const [user, setUser] = useState(null);
    const [students, setStudents] = useState([]);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationComplete, setGenerationComplete] = useState(false);
    const [error, setError] = useState(null);
    const [generatedPlanId, setGeneratedPlanId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [diagId, setDiagId] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await User.me();
                setUser(currentUser);

                if (currentUser.family_id) {
                    const familyStudents = await Student.filter({ family_id: currentUser.family_id });
                    setStudents(familyStudents || []);
                    
                    const urlParams = new URLSearchParams(window.location.search);
                    const studentIdFromUrl = urlParams.get('student_id');
                    if (studentIdFromUrl && familyStudents.some(s => s.id === studentIdFromUrl)) {
                        setSelectedStudentId(studentIdFromUrl);
                    } else if (familyStudents.length > 0) {
                        setSelectedStudentId(familyStudents[0].id);
                    }
                }
            } catch (error) {
                console.error('Error loading user:', error);
                setError('Failed to load user data');
            }
            setIsLoading(false);
        };
        loadUser();
    }, []);

    const handleGenerateRoadmap = async () => {
        if (!selectedStudentId) {
            setError('Please select a student first');
            return;
        }

        setIsGenerating(true);
        setError(null);
        setGenerationComplete(false);
        setGeneratedPlanId(null);
        setDiagId(null);

        try {
            const student = students.find(s => s.id === selectedStudentId);
            if (!student) {
                setError('Student not found');
                setIsGenerating(false);
                return;
            }

            // Call the v2 function
            const response = await base44.functions.invoke('generateRoadmapV2', {
                student_id: selectedStudentId
            });

            if (!response.data.success) {
                throw new Error(response.data.error || 'Failed to generate roadmap');
            }

            const { plan, diag_id } = response.data;
            setDiagId(diag_id);

            // Normalize and ensure baseline
            const currentYear = new Date().getFullYear();
            const currentMonth = new Date().getMonth();
            const academicYear = currentMonth >= 8 ? currentYear : currentYear - 1;
            const grade = student.high_school_class_year - academicYear;
            
            let normalizedPlan = normalizePlanV2(plan);
            normalizedPlan = ensureBaseline(normalizedPlan, String(grade));

            console.log('Normalized plan:', normalizedPlan);
            console.log('Weekly actions count:', (normalizedPlan.weekly_actions ?? []).length);
            console.log('Milestones count:', (normalizedPlan.milestones ?? []).length);

            // Create RoadmapPlan record
            const planRecord = await RoadmapPlan.create({
                student_id: selectedStudentId,
                status: 'Active',
                generated_at: new Date().toISOString(),
                summary: normalizedPlan.summary || 'Comprehensive college prep roadmap',
                plan_json: JSON.stringify(normalizedPlan),
                class_year: student.high_school_class_year,
                zip_code: student.zip_code || '',
                major_interests: Array.isArray(student.intended_majors) ? student.intended_majors : []
            });

            console.log('Created RoadmapPlan:', planRecord.id);

            // Archive previous active plans
            const existingPlans = await RoadmapPlan.filter({
                student_id: selectedStudentId,
                status: 'Active'
            });

            for (const oldPlan of (existingPlans ?? [])) {
                if (oldPlan.id !== planRecord.id) {
                    await RoadmapPlan.update(oldPlan.id, { status: 'Archived' });
                }
            }

            // Convert to tasks and create TimelineTask records
            const tasks = convertV2ToTasks(normalizedPlan, student);
            console.log('Generated tasks:', tasks.length);

            let tasksCreated = 0;
            for (const task of tasks) {
                try {
                    await TimelineTask.create({
                        roadmap_plan_id: planRecord.id,
                        student_id: selectedStudentId,
                        task_id: task.task_id,
                        title: task.title,
                        stage_key: task.stage_key,
                        assignee: task.assignee,
                        description: task.description,
                        due_date: task.due_date,
                        priority: task.priority,
                        tags: task.tags,
                        timeline: task.timeline
                    });
                    tasksCreated++;
                } catch (taskError) {
                    console.error('Error creating task:', task.task_id, taskError);
                }
            }

            console.log('Created', tasksCreated, 'timeline tasks');

            setGeneratedPlanId(planRecord.id);
            setGenerationComplete(true);

        } catch (err) {
            console.error('Error generating roadmap:', err);
            setError(err.message || 'Failed to generate roadmap');
        } finally {
            setIsGenerating(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Alert variant="destructive">
                    <AlertDescription>Please log in to generate a roadmap</AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Map className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">AI Roadmap Generator</h1>
                    <p className="text-gray-600">Generate a personalized college prep roadmap for your student</p>
                    <p className="text-xs text-gray-500 mt-1">Powered by Roadmap v2</p>
                </div>
            </div>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Select Student</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {students.length === 0 ? (
                        <Alert>
                            <AlertDescription>
                                No students found. Please <Link to={createPageUrl('StudentIntakeForm')} className="underline">create a student profile</Link> first.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <>
                            <Select value={selectedStudentId} onValueChange={setSelectedStudentId} disabled={isGenerating}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a student" />
                                </SelectTrigger>
                                <SelectContent>
                                    {(students ?? []).map((student) => (
                                        <SelectItem key={student.id} value={student.id}>
                                            {student.first_name} {student.last_name} - Class of {student.high_school_class_year}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Button
                                onClick={handleGenerateRoadmap}
                                disabled={isGenerating || !selectedStudentId}
                                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                                size="lg"
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Generating Roadmap...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-5 h-5 mr-2" />
                                        Generate Roadmap
                                    </>
                                )}
                            </Button>
                        </>
                    )}
                </CardContent>
            </Card>

            {error && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTriangle className="w-4 h-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {isGenerating && (
                <Card>
                    <CardContent className="p-8">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
                            <div>
                                <h3 className="font-semibold text-lg mb-2">Generating Your Personalized Roadmap</h3>
                                <p className="text-gray-600 text-sm">
                                    This may take 1-2 minutes. We're analyzing your student's profile and creating a customized plan...
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {generationComplete && generatedPlanId && (
                <Card className="border-green-200 bg-green-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-green-900">
                            <CheckCircle2 className="w-5 h-5" />
                            Roadmap Generated Successfully!
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-gray-700">
                            Your personalized roadmap has been created and is now available on the dashboard and journey pages.
                        </p>
                        {diagId && (
                            <p className="text-xs text-gray-500">
                                Diagnostic ID: {diagId}
                            </p>
                        )}
                        <div className="flex gap-3">
                            <Link to={createPageUrl('Dashboard')} className="flex-1">
                                <Button variant="outline" className="w-full border-green-600 text-green-700 hover:bg-green-100">
                                    View Dashboard
                                </Button>
                            </Link>
                            <Link to={createPageUrl('ParentDashboard') + '?tab=journey'} className="flex-1">
                                <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                                    View Journey & Plan
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

// ============================================================================
// MAIN COMPONENT EXPORT WITH AUTH GUARD
// ============================================================================

export default function RoadmapAgent() {
    return (
        <AuthGuard>
            <RoadmapAgentContent />
        </AuthGuard>
    );
}
