import React, { useState, useEffect, useCallback } from 'react';
import { SemesterRecord } from '@/api/entities';
import { AcademicAlert } from '@/api/entities';
import { StudyStrategy } from '@/api/entities';
import { Student } from '@/api/entities';
import { User } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, TrendingUp, AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

import SemesterForm from '../components/academic/SemesterForm';
import ProgressDashboard from '../components/academic/ProgressDashboard';
import StudyStrategies from '../components/academic/StudyStrategies';
import AlertsPanel from '../components/academic/AlertsPanel';

export default function AcademicSuccess() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [semesterRecords, setSemesterRecords] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showSemesterForm, setShowSemesterForm] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            if (userData.user_role === 'Student') {
                const studentData = await Student.filter({ user_id: userData.id });
                if (studentData.length > 0) {
                    const studentRecord = studentData[0];
                    setStudent(studentRecord);
                    
                    // Load semester records and alerts
                    const [records, alertData] = await Promise.all([
                        SemesterRecord.filter({ student_id: studentRecord.id }, '-updated_date'),
                        AcademicAlert.filter({ student_id: studentRecord.id, status: 'open' }, '-created_date')
                    ]);
                    
                    setSemesterRecords(records);
                    setAlerts(alertData);
                }
            }
        } catch (error) {
            console.error("Error loading academic data:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSemesterSubmit = async (semesterData) => {
        try {
            // Create semester record
            const newRecord = await SemesterRecord.create({
                ...semesterData,
                student_id: student.id,
                college_id: student.enrolled_college_id || 'unknown',
            });

            // Trigger AI analysis
            await analyzeAcademicPerformance(newRecord);
            
            // Refresh data
            await loadData();
            setShowSemesterForm(false);
            toast.success("Semester progress logged successfully!");
        } catch (error) {
            console.error("Error submitting semester data:", error);
            toast.error("Failed to save semester data. Please try again.");
        }
    };

    const analyzeAcademicPerformance = async (record) => {
        try {
            const prompt = `Analyze this student's academic performance and provide supportive recommendations:

Student Profile:
- Major: ${student.intended_majors?.[0] || 'Undeclared'}
- Year: ${student.high_school_class_year ? new Date().getFullYear() - student.high_school_class_year + 1 : 'Unknown'}

Current Semester:
- Term: ${record.term}
- Credits Attempted: ${record.credits_attempted}
- Credits Completed: ${record.credits_completed}
- Term GPA: ${record.gpa_term || 'Not provided'}
- Cumulative GPA: ${record.gpa_cumulative || 'Not provided'}
- Struggling subjects: ${record.struggling_subjects?.join(', ') || 'None reported'}

Previous Performance:
${semesterRecords.slice(0, 2).map(r => `${r.term}: ${r.credits_completed} credits, GPA ${r.gpa_term}`).join('\n')}

Please provide:
1. Risk assessment (low/medium/high)
2. Up to 3 specific study strategies
3. Campus resource recommendations
4. Supportive encouragement

Be encouraging, growth-focused, and specific. No shaming language.`;

            const response = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        risk_level: { type: "string", "enum": ["low", "medium", "high"] },
                        study_strategies: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    priority: { type: "string", "enum": ["low", "medium", "high"] }
                                }
                            }
                        },
                        campus_resources: { type: "array", items: { type: "string" } },
                        encouragement: { type: "string" },
                        alerts_needed: { type: "array", items: { type: "string" } }
                    }
                }
            });

            // Create alerts if needed
            if (response.alerts_needed?.length > 0) {
                for (const alertType of response.alerts_needed) {
                    await AcademicAlert.create({
                        student_id: student.id,
                        semester_record_id: record.id,
                        trigger: alertType,
                        recommendations: response.study_strategies.map(s => s.title),
                        severity: response.risk_level
                    });
                }
            }

        } catch (error) {
            console.error("Error analyzing academic performance:", error);
        }
    };

    const resolveAlert = async (alertId) => {
        try {
            await AcademicAlert.update(alertId, { status: 'resolved' });
            setAlerts(alerts.filter(a => a.id !== alertId));
            toast.success("Alert resolved!");
        } catch (error) {
            console.error("Error resolving alert:", error);
            toast.error("Failed to resolve alert.");
        }
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-64" />
                    <Skeleton className="h-64" />
                </div>
            </div>
        );
    }

    if (user?.user_role !== 'Student') {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                        Academic Success Tracker is only available for enrolled students.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    if (!student?.enrolled_college_id) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <Alert>
                    <BookOpen className="h-4 w-4" />
                    <AlertDescription>
                        Please update your student profile with your enrolled college to access the Academic Success Tracker.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-blue-500 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Academic Success Tracker</h1>
                        <p className="text-gray-600">Track your progress and get personalized study support</p>
                    </div>
                </div>
                <Button onClick={() => setShowSemesterForm(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Log Semester
                </Button>
            </div>

            {alerts.length > 0 && (
                <Alert className="border-orange-200 bg-orange-50">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <AlertDescription className="text-orange-800">
                        You have {alerts.length} academic alert{alerts.length > 1 ? 's' : ''} that need attention.
                    </AlertDescription>
                </Alert>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="progress">Progress</TabsTrigger>
                    <TabsTrigger value="strategies">Study Help</TabsTrigger>
                    <TabsTrigger value="alerts">
                        Alerts {alerts.length > 0 && <Badge className="ml-1 bg-orange-500 text-white text-xs">{alerts.length}</Badge>}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6 mt-6">
                    <ProgressDashboard 
                        records={semesterRecords} 
                        student={student}
                        onAddSemester={() => setShowSemesterForm(true)}
                    />
                </TabsContent>

                <TabsContent value="progress" className="space-y-6 mt-6">
                    <div className="grid gap-6">
                        {semesterRecords.length > 0 ? semesterRecords.map((record, index) => (
                            <motion.div
                                key={record.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center justify-between">
                                            <span>{record.term}</span>
                                            <Badge variant={record.gpa_term >= 3.0 ? "default" : "destructive"}>
                                                GPA: {record.gpa_term || 'N/A'}
                                            </Badge>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid md:grid-cols-3 gap-4">
                                            <div>
                                                <p className="text-sm text-gray-500">Credits</p>
                                                <p className="text-lg font-semibold">{record.credits_completed}/{record.credits_attempted}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Cumulative GPA</p>
                                                <p className="text-lg font-semibold">{record.gpa_cumulative || 'Calculating...'}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Major Declared</p>
                                                <p className="text-lg font-semibold">
                                                    {record.major_declared ? (
                                                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                    ) : (
                                                        <span className="text-yellow-600">Pending</span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                        {record.notes && (
                                            <div className="mt-4 p-3 bg-gray-50 rounded-md">
                                                <p className="text-sm text-gray-600">{record.notes}</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )) : (
                            <Card className="text-center py-12">
                                <CardContent>
                                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Records Yet</h3>
                                    <p className="text-gray-600 mb-4">Start by logging your first semester progress.</p>
                                    <Button onClick={() => setShowSemesterForm(true)}>
                                        Log Your First Semester
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="strategies" className="mt-6">
                    <StudyStrategies 
                        student={student} 
                        semesterRecords={semesterRecords}
                    />
                </TabsContent>

                <TabsContent value="alerts" className="mt-6">
                    <AlertsPanel 
                        alerts={alerts} 
                        onResolve={resolveAlert}
                    />
                </TabsContent>
            </Tabs>

            {showSemesterForm && (
                <SemesterForm
                    onSubmit={handleSemesterSubmit}
                    onCancel={() => setShowSemesterForm(false)}
                    student={student}
                />
            )}
        </div>
    );
}