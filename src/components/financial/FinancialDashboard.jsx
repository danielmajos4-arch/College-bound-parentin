import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PieChart, TrendingUp, AlertCircle, DollarSign, GraduationCap } from 'lucide-react';

export default function FinancialDashboard({ semesterFinances, student, onAddFinance }) {
    const latestFinance = semesterFinances[0];
    const totalCreditsToGrad = 120; // Standard bachelor's degree

    const calculateTotalCosts = (finance) => {
        if (!finance) return 0;
        return (finance.tuition_usd || 0) + (finance.fees_usd || 0) + 
               (finance.housing_usd || 0) + (finance.meal_plan_usd || 0) + 
               (finance.books_usd || 0);
    };

    const calculateTotalAid = (finance) => {
        if (!finance) return 0;
        return (finance.scholarships_usd || 0) + (finance.grants_usd || 0) + 
               (finance.loans_usd || 0) + (finance.work_study_usd || 0);
    };

    const calculateAidCoverage = (finance) => {
        if (!finance) return 0;
        const totalCosts = calculateTotalCosts(finance);
        const totalAid = calculateTotalAid(finance);
        return totalCosts > 0 ? Math.round((totalAid / totalCosts) * 100) : 0;
    };

    const calculateProjectedDebt = () => {
        const totalLoans = semesterFinances.reduce((sum, finance) => 
            sum + (finance.loans_usd || 0), 0);
        return totalLoans;
    };

    if (semesterFinances.length === 0) {
        return (
            <Card className="text-center py-12">
                <CardContent>
                    <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Financial Data Yet</h3>
                    <p className="text-gray-600 mb-4">Start by logging your tuition and aid for this semester.</p>
                    <Button onClick={onAddFinance}>
                        Log Financial Data
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="grid gap-6">
            {/* Current Semester Overview */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Costs</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            ${calculateTotalCosts(latestFinance).toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {latestFinance?.term || 'Current semester'}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Aid Coverage</CardTitle>
                        <PieChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {calculateAidCoverage(latestFinance)}%
                        </div>
                        <div className="mt-2">
                            <Progress 
                                value={calculateAidCoverage(latestFinance)} 
                                className="h-2" 
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Out of Pocket</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">
                            ${(latestFinance?.out_of_pocket_usd || 0).toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            After aid and loans
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Financial Breakdown */}
            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Cost Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {latestFinance && (
                            <>
                                <div className="flex justify-between">
                                    <span>Tuition</span>
                                    <span className="font-semibold">${(latestFinance.tuition_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Fees</span>
                                    <span className="font-semibold">${(latestFinance.fees_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Housing</span>
                                    <span className="font-semibold">${(latestFinance.housing_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Meal Plan</span>
                                    <span className="font-semibold">${(latestFinance.meal_plan_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Books & Supplies</span>
                                    <span className="font-semibold">${(latestFinance.books_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="border-t pt-2 flex justify-between font-bold">
                                    <span>Total</span>
                                    <span>${calculateTotalCosts(latestFinance).toLocaleString()}</span>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Aid Sources</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {latestFinance && (
                            <>
                                <div className="flex justify-between">
                                    <span>Scholarships</span>
                                    <span className="font-semibold text-green-600">${(latestFinance.scholarships_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Grants</span>
                                    <span className="font-semibold text-green-600">${(latestFinance.grants_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Work Study</span>
                                    <span className="font-semibold text-blue-600">${(latestFinance.work_study_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Loans</span>
                                    <span className="font-semibold text-orange-600">${(latestFinance.loans_usd || 0).toLocaleString()}</span>
                                </div>
                                <div className="border-t pt-2 flex justify-between font-bold">
                                    <span>Total Aid</span>
                                    <span>${calculateTotalAid(latestFinance).toLocaleString()}</span>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Scholarship Renewal Status */}
            {latestFinance?.gpa_requirement && (
                <Card className="bg-blue-50 border-blue-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <GraduationCap className="w-5 h-5" />
                            Scholarship Renewal Requirements
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">GPA Requirement</p>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg font-semibold">{latestFinance.gpa_requirement}</span>
                                    <Badge variant={latestFinance.renewal_status === 'renewed' ? 'default' : 'secondary'}>
                                        {latestFinance.renewal_status}
                                    </Badge>
                                </div>
                            </div>
                            {latestFinance.credit_requirement && (
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Credit Requirement</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-semibold">{latestFinance.credit_requirement}</span>
                                        <span className="text-sm text-gray-500">credits/semester</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Projected Debt */}
            {calculateProjectedDebt() > 0 && (
                <Card className="bg-orange-50 border-orange-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-orange-600" />
                            Projected Student Loan Debt
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600 mb-2">
                            ${calculateProjectedDebt().toLocaleString()}
                        </div>
                        <p className="text-sm text-orange-700">
                            Total loans across all semesters. Consider using the Loan Simulator to plan repayment.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}