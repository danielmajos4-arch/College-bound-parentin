
import React, { useState, useEffect } from 'react';
import { FinancialReadiness } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, Calculator, BookOpen, PiggyBank, CreditCard } from 'lucide-react';
import LoanSimulator from '../financial/LoanSimulator';

const FINANCIAL_RESOURCES = [
    {
        title: "Building Credit 101",
        description: "Essential steps to establish and maintain good credit after graduation",
        type: "guide",
        duration: "10 min read"
    },
    {
        title: "Budgeting Your First Salary",
        description: "How to allocate your income: 50/30/20 rule and beyond",
        type: "calculator",
        duration: "Interactive"
    },
    {
        title: "Emergency Fund Basics",
        description: "Why you need 3-6 months of expenses saved and how to build it",
        type: "guide",
        duration: "8 min read"
    },
    {
        title: "Understanding Your Benefits",
        description: "Health insurance, 401k, and other benefits explained",
        type: "guide",
        duration: "12 min read"
    }
];

export default function FinancialLiteracy({ student, financialReadiness, semesterFinances, onUpdate }) {
    const [formData, setFormData] = useState({
        loan_total_usd: 0,
        loan_plan_selected: 'standard',
        credit_score_goal: 750,
        savings_goal_usd: 5000
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (financialReadiness) {
            setFormData({
                loan_total_usd: financialReadiness.loan_total_usd || 0,
                loan_plan_selected: financialReadiness.loan_plan_selected || 'standard',
                credit_score_goal: financialReadiness.credit_score_goal || 750,
                savings_goal_usd: financialReadiness.savings_goal_usd || 5000
            });
        } else {
            // Calculate total loans from semester finances
            const totalLoans = semesterFinances.reduce((sum, finance) => 
                sum + (finance.loans_usd || 0), 0
            );
            setFormData(prev => ({ ...prev, loan_total_usd: totalLoans }));
        }
    }, [financialReadiness, semesterFinances]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            let readinessData;
            
            if (financialReadiness) {
                readinessData = await FinancialReadiness.update(financialReadiness.id, formData);
            } else {
                readinessData = await FinancialReadiness.create({
                    student_id: student.id,
                    ...formData
                });
            }
            
            onUpdate(readinessData);
        } catch (error) {
            console.error("Error updating financial readiness:", error);
        }
        setIsSubmitting(false);
    };

    const calculateMonthlyPayment = () => {
        const principal = formData.loan_total_usd;
        const rate = 0.065 / 12; // 6.5% annual rate, monthly
        const payments = 10 * 12; // 10 years standard

        if (principal === 0 || rate === 0) return 0;

        const monthlyPayment = (principal * (rate * Math.pow(1 + rate, payments))) / (Math.pow(1 + rate, payments) - 1);
        return Math.round(monthlyPayment);
    };

    return (
        <div className="space-y-6">
            {/* Financial Overview */}
            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="w-5 h-5" />
                        Financial Readiness Overview
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-green-600">
                                ${formData.loan_total_usd?.toLocaleString() || 0}
                            </div>
                            <div className="text-sm text-gray-600">Total Student Loans</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">
                                ${calculateMonthlyPayment().toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-600">Est. Monthly Payment</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-purple-600">{formData.credit_score_goal}</div>
                            <div className="text-sm text-gray-600">Credit Score Goal</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-orange-600">
                                ${formData.savings_goal_usd?.toLocaleString() || 0}
                            </div>
                            <div className="text-sm text-gray-600">Emergency Fund Goal</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="simulator" className="space-y-6">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                    <TabsTrigger value="simulator">Loan Simulator</TabsTrigger>
                    <TabsTrigger value="goals">Financial Goals</TabsTrigger>
                    <TabsTrigger value="resources">Learning Center</TabsTrigger>
                </TabsList>

                <TabsContent value="simulator">
                    <LoanSimulator student={student} semesterFinances={semesterFinances} />
                </TabsContent>

                <TabsContent value="goals" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Set Your Financial Goals</CardTitle>
                            <p className="text-gray-600">Plan for post-graduation financial success</p>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="loan_total">Total Student Loan Debt</Label>
                                        <Input
                                            id="loan_total"
                                            type="number"
                                            value={formData.loan_total_usd}
                                            onChange={(e) => handleInputChange('loan_total_usd', parseInt(e.target.value) || 0)}
                                            placeholder="0"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="loan_plan">Preferred Repayment Plan</Label>
                                        <Select value={formData.loan_plan_selected} onValueChange={(value) => handleInputChange('loan_plan_selected', value)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="standard">Standard (10 years)</SelectItem>
                                                <SelectItem value="graduated">Graduated (10 years)</SelectItem>
                                                <SelectItem value="income_based">Income-Based (20-25 years)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="credit_goal">Credit Score Goal</Label>
                                        <Input
                                            id="credit_goal"
                                            type="number"
                                            min="300"
                                            max="850"
                                            value={formData.credit_score_goal}
                                            onChange={(e) => handleInputChange('credit_score_goal', parseInt(e.target.value) || 750)}
                                        />
                                        <p className="text-xs text-gray-500">
                                            700+ is good, 750+ is excellent
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="savings_goal">Emergency Fund Goal</Label>
                                        <Input
                                            id="savings_goal"
                                            type="number"
                                            value={formData.savings_goal_usd}
                                            onChange={(e) => handleInputChange('savings_goal_usd', parseInt(e.target.value) || 0)}
                                            placeholder="5000"
                                        />
                                        <p className="text-xs text-gray-500">
                                            Aim for 3-6 months of living expenses
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full">
                                {isSubmitting ? 'Saving...' : 'Save Financial Goals'}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="resources" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Financial Literacy Toolkit
                            </CardTitle>
                            <p className="text-gray-600">Essential knowledge for financial independence</p>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4">
                                {FINANCIAL_RESOURCES.map((resource, index) => (
                                    <div key={index} className="p-4 border rounded-lg hover:border-green-300 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                    {resource.type === 'guide' ? (
                                                        <BookOpen className="w-5 h-5 text-green-600" />
                                                    ) : resource.type === 'calculator' ? (
                                                        <Calculator className="w-5 h-5 text-green-600" />
                                                    ) : (
                                                        <PiggyBank className="w-5 h-5 text-green-600" />
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-gray-900">{resource.title}</h4>
                                                    <p className="text-sm text-gray-600 mt-1">{resource.description}</p>
                                                    <div className="text-xs text-gray-500 mt-2">{resource.duration}</div>
                                                </div>
                                            </div>
                                            <Button size="sm" variant="outline">
                                                {resource.type === 'calculator' ? 'Open Tool' : 'Read Guide'}
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
