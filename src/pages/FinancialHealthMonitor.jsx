
import React, { useState, useEffect, useCallback } from 'react';
import { SemesterFinance } from '@/api/entities';
import { Budget } from '@/api/entities';
import { LoanScenario } from '@/api/entities';
import { FinanceAlert } from '@/api/entities';
import { SemesterRecord } from '@/api/entities';
import { Student } from '@/api/entities';
import { User } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, PieChart, Calculator, AlertTriangle, Plus } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import FinancialDashboard from '../components/financial/FinancialDashboard';
import SemesterFinanceForm from '../components/financial/SemesterFinanceForm';
import BudgetPlanner from '../components/financial/BudgetPlanner';
import LoanSimulator from '../components/financial/LoanSimulator';
import FinanceAlerts from '../components/financial/FinanceAlerts';

export default function FinancialHealthMonitor() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [semesterFinances, setSemesterFinances] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showFinanceForm, setShowFinanceForm] = useState(false);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [hasAccess, setHasAccess] = useState(false); // New state for access control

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
                    studentData = familyStudents[0];
                } catch (error) {
                    console.warn("Could not load family students:", error);
                }
            }

            if (!studentData) {
                setHasAccess(false); // No student data means no access
                setIsLoading(false);
                return;
            }

            setStudent(studentData);

            // Check if student is in college
            const inCollege = studentData.status === 'Enrolled';
            setHasAccess(inCollege);

            if (!inCollege) {
                setIsLoading(false);
                return;
            }

            // Load financial data with error handling
            try {
                const semesterFinancesData = await SemesterFinance.filter({ student_id: studentData.id });
                setSemesterFinances(semesterFinancesData);
                // The original code had a merit risk check here, which the outline removed from this specific block.
                // If it needs to be preserved, it should be re-added explicitly after semesterFinancesData is loaded.
                // await checkMeritRisks(studentData.id, semesterFinancesData);
            } catch (error) {
                console.warn("Could not load semester finances:", error);
                setSemesterFinances([]);
            }

            try {
                const budgetsData = await Budget.filter({ student_id: studentData.id });
                setBudgets(budgetsData);
            } catch (error) {
                console.warn("Could not load budgets:", error);
                setBudgets([]);
            }

            try {
                const alertsData = await FinanceAlert.filter({ student_id: studentData.id, status: 'open' });
                setAlerts(alertsData);
            } catch (error) {
                console.warn("Could not load finance alerts:", error);
                setAlerts([]);
            }

        } catch (error) {
            console.error("Error loading Financial Health Monitor data:", error);
            setHasAccess(false); // If a critical error occurs, user loses access
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const checkMeritRisks = async (studentId, finances) => {
        try {
            // Get latest academic record
            const academicRecords = await SemesterRecord.filter({ student_id: studentId }, '-updated_date', 1);
            if (academicRecords.length === 0) return;

            const latestRecord = academicRecords[0];
            // Ensure finances array is not empty and has the required property
            const latestFinance = finances.length > 0 ? finances[0] : null; 
            
            if (latestFinance && latestFinance.gpa_requirement) {
                if (latestRecord.gpa_cumulative < latestFinance.gpa_requirement) {
                    // Create merit risk alert
                    await FinanceAlert.create({
                        student_id: studentId,
                        type: 'merit_risk',
                        message: `Your cumulative GPA (${latestRecord.gpa_cumulative}) is below the requirement (${latestFinance.gpa_requirement}) for merit scholarship renewal. Meet with your advisor immediately.`,
                        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 30 days
                    });
                }
            }
        } catch (error) {
            console.error("Error checking merit risks:", error);
        }
    };

    const handleFinanceSubmit = async (financeData) => {
        try {
            const outOfPocket = calculateOutOfPocket(financeData);
            const newRecord = await SemesterFinance.create({
                ...financeData,
                student_id: student.id,
                out_of_pocket_usd: outOfPocket
            });

            await loadData();
            setShowFinanceForm(false);
            toast.success("Financial data updated successfully!");
        } catch (error) {
            console.error("Error submitting financial data:", error);
            toast.error("Failed to save financial data. Please try again.");
        }
    };

    const calculateOutOfPocket = (data) => {
        const totalCosts = (data.tuition_usd || 0) + (data.fees_usd || 0) + 
                          (data.housing_usd || 0) + (data.meal_plan_usd || 0) + 
                          (data.books_usd || 0);
        
        const totalAid = (data.scholarships_usd || 0) + (data.grants_usd || 0) + 
                        (data.loans_usd || 0) + (data.work_study_usd || 0);
        
        return Math.max(0, totalCosts - totalAid);
    };

    const resolveAlert = async (alertId) => {
        try {
            await FinanceAlert.update(alertId, { status: 'resolved' });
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

    if (!hasAccess) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                        Financial Health Monitor is only available for enrolled students or accessible through a family account linked to an enrolled student. Please ensure your student status is 'Enrolled'.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-blue-600 rounded-xl flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Financial Health Monitor</h1>
                        <p className="text-gray-600">Track costs, aid, and plan for financial success</p>
                    </div>
                </div>
                <Button onClick={() => setShowFinanceForm(true)} className="bg-green-600 hover:bg-green-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Log Finances
                </Button>
            </div>

            {alerts.length > 0 && (
                <Alert className="border-orange-200 bg-orange-50">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <AlertDescription className="text-orange-800">
                        You have {alerts.length} financial alert{alerts.length > 1 ? 's' : ''} that need attention.
                    </AlertDescription>
                </Alert>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="dashboard">
                        <PieChart className="w-4 h-4 mr-2" />
                        Dashboard
                    </TabsTrigger>
                    <TabsTrigger value="budget">Budget Planner</TabsTrigger>
                    <TabsTrigger value="loans">
                        <Calculator className="w-4 h-4 mr-2" />
                        Loan Simulator
                    </TabsTrigger>
                    <TabsTrigger value="alerts">
                        Alerts {alerts.length > 0 && <Badge className="ml-1 bg-orange-500 text-white text-xs">{alerts.length}</Badge>}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="dashboard" className="space-y-6 mt-6">
                    <FinancialDashboard 
                        semesterFinances={semesterFinances} 
                        student={student}
                        onAddFinance={() => setShowFinanceForm(true)}
                    />
                </TabsContent>

                <TabsContent value="budget" className="mt-6">
                    <BudgetPlanner 
                        budgets={budgets} 
                        student={student}
                        onDataChange={loadData}
                    />
                </TabsContent>

                <TabsContent value="loans" className="mt-6">
                    <LoanSimulator 
                        student={student}
                        semesterFinances={semesterFinances}
                    />
                </TabsContent>

                <TabsContent value="alerts" className="mt-6">
                    <FinanceAlerts 
                        alerts={alerts} 
                        onResolve={resolveAlert}
                    />
                </TabsContent>
            </Tabs>

            {showFinanceForm && (
                <SemesterFinanceForm
                    onSubmit={handleFinanceSubmit}
                    onCancel={() => setShowFinanceForm(false)}
                    student={student}
                    existingFinances={semesterFinances}
                />
            )}
        </div>
    );
}
