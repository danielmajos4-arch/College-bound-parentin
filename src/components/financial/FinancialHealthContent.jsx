import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, DollarSign, AlertTriangle } from "lucide-react";

export default function FinancialHealthContent({ user }) {
    const [healthScore, setHealthScore] = useState(75);
    const [metrics, setMetrics] = useState({
        budgetCompliance: 80,
        savingsRate: 65,
        debtToIncomeRatio: 25,
        emergencyFund: 40
    });

    useEffect(() => {
        // Mock calculation - replace with actual financial health calculation
        const avgScore = Object.values(metrics).reduce((sum, val) => sum + val, 0) / Object.keys(metrics).length;
        setHealthScore(Math.round(avgScore));
    }, [metrics]);

    const getScoreColor = (score) => {
        if (score >= 80) return "text-green-600";
        if (score >= 60) return "text-yellow-600";
        return "text-red-600";
    };

    const getProgressColor = (score) => {
        if (score >= 80) return "bg-green-500";
        if (score >= 60) return "bg-yellow-500";
        return "bg-red-500";
    };

    return (
        <div className="space-y-6">
            {/* Overall Health Score */}
            <Card className="bg-gradient-to-r from-blue-50 to-teal-50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Financial Health Score
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between mb-4">
                        <div className={`text-4xl font-bold ${getScoreColor(healthScore)}`}>
                            {healthScore}/100
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-600">
                                {healthScore >= 80 ? 'Excellent' : 
                                 healthScore >= 60 ? 'Good' : 'Needs Improvement'}
                            </p>
                        </div>
                    </div>
                    <Progress value={healthScore} className="h-3" />
                </CardContent>
            </Card>

            {/* Detailed Metrics */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Budget Compliance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between mb-2">
                            <span className={`text-2xl font-semibold ${getScoreColor(metrics.budgetCompliance)}`}>
                                {metrics.budgetCompliance}%
                            </span>
                            <TrendingUp className={`w-5 h-5 ${getScoreColor(metrics.budgetCompliance)}`} />
                        </div>
                        <Progress value={metrics.budgetCompliance} className="h-2 mb-2" />
                        <p className="text-sm text-gray-600">How well you stick to your budget</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Savings Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between mb-2">
                            <span className={`text-2xl font-semibold ${getScoreColor(metrics.savingsRate)}`}>
                                {metrics.savingsRate}%
                            </span>
                            <DollarSign className={`w-5 h-5 ${getScoreColor(metrics.savingsRate)}`} />
                        </div>
                        <Progress value={metrics.savingsRate} className="h-2 mb-2" />
                        <p className="text-sm text-gray-600">Percentage of income saved monthly</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Debt-to-Income Ratio</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between mb-2">
                            <span className={`text-2xl font-semibold ${getScoreColor(100 - metrics.debtToIncomeRatio)}`}>
                                {metrics.debtToIncomeRatio}%
                            </span>
                            {metrics.debtToIncomeRatio > 40 ? (
                                <AlertTriangle className="w-5 h-5 text-red-600" />
                            ) : (
                                <TrendingDown className="w-5 h-5 text-green-600" />
                            )}
                        </div>
                        <Progress value={metrics.debtToIncomeRatio} className="h-2 mb-2" />
                        <p className="text-sm text-gray-600">Lower is better (under 36% ideal)</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Emergency Fund</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between mb-2">
                            <span className={`text-2xl font-semibold ${getScoreColor(metrics.emergencyFund)}`}>
                                {metrics.emergencyFund}%
                            </span>
                            <DollarSign className={`w-5 h-5 ${getScoreColor(metrics.emergencyFund)}`} />
                        </div>
                        <Progress value={metrics.emergencyFund} className="h-2 mb-2" />
                        <p className="text-sm text-gray-600">Progress toward 6-month expense goal</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recommendations */}
            <Card>
                <CardHeader>
                    <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                        {metrics.emergencyFund < 60 && (
                            <li className="flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                                <div>
                                    <p className="font-medium">Build Emergency Fund</p>
                                    <p className="text-sm text-gray-600">Aim to save 3-6 months of expenses for unexpected costs.</p>
                                </div>
                            </li>
                        )}
                        {metrics.debtToIncomeRatio > 36 && (
                            <li className="flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                                <div>
                                    <p className="font-medium">Reduce Debt Load</p>
                                    <p className="text-sm text-gray-600">Consider debt consolidation or payment strategies to lower your debt-to-income ratio.</p>
                                </div>
                            </li>
                        )}
                        {metrics.budgetCompliance < 70 && (
                            <li className="flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                                <div>
                                    <p className="font-medium">Improve Budget Discipline</p>
                                    <p className="text-sm text-gray-600">Track expenses more closely and identify areas for spending reduction.</p>
                                </div>
                            </li>
                        )}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}