
import React, { useState, useEffect, useCallback } from 'react';
import { LoanScenario } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator, AlertCircle, TrendingUp, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function LoanSimulator({ student, semesterFinances }) {
    const [principal, setPrincipal] = useState([25000]);
    const [interestRate, setInterestRate] = useState([6.5]);
    const [termYears, setTermYears] = useState([10]);
    const [repaymentPlan, setRepaymentPlan] = useState('standard');
    const [monthlyPayment, setMonthlyPayment] = useState(0);
    const [totalPaid, setTotalPaid] = useState(0);
    const [totalInterest, setTotalInterest] = useState(0);

    // Calculate estimated current loan balance from semester finances
    const currentLoanBalance = semesterFinances.reduce((sum, finance) => 
        sum + (finance.loans_usd || 0), 0
    );

    const calculateLoanPayments = useCallback(() => {
        const P = principal[0];
        const r = interestRate[0] / 100 / 12; // Monthly interest rate
        const n = termYears[0] * 12; // Total number of payments

        if (P === 0 || r === 0) {
            setMonthlyPayment(0);
            setTotalPaid(0);
            setTotalInterest(0);
            return;
        }

        let monthly = 0;
        let total = 0;

        if (repaymentPlan === 'standard') {
            // Standard repayment calculation
            monthly = (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
            total = monthly * n;
        } else if (repaymentPlan === 'graduated') {
            // Simplified graduated calculation (starts at 50% of standard, increases every 2 years)
            const standardPayment = (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
            monthly = standardPayment * 0.5; // Starting payment
            total = standardPayment * n * 1.1; // Rough estimate with 10% premium
        } else if (repaymentPlan === 'income_based') {
            // Simplified income-based calculation (assume 10% of discretionary income)
            // Using $45,000 as estimated starting salary
            monthly = (45000 * 0.1) / 12;
            total = monthly * 25 * 12; // Assume 25-year term for IBR
        }

        setMonthlyPayment(Math.round(monthly));
        setTotalPaid(Math.round(total));
        setTotalInterest(Math.round(total - P));
    }, [principal, interestRate, termYears, repaymentPlan]);

    useEffect(() => {
        calculateLoanPayments();
    }, [calculateLoanPayments]);

    const handleSaveScenario = async () => {
        try {
            await LoanScenario.create({
                student_id: student.id,
                principal_usd: principal[0],
                interest_rate: interestRate[0],
                repayment_plan: repaymentPlan,
                term_years: termYears[0],
                monthly_payment_usd: monthlyPayment,
                total_paid_usd: totalPaid
            });

            toast.success("Loan scenario saved!");
        } catch (error) {
            console.error("Error saving loan scenario:", error);
            toast.error("Failed to save loan scenario.");
        }
    };

    return (
        <div className="space-y-6">
            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calculator className="w-5 h-5" />
                        Student Loan Simulator
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-blue-700 mb-4">
                        <strong>Disclaimer:</strong> This is an estimate for planning purposes only and not financial advice. 
                        Actual loan terms may vary based on your credit history, lender, and federal loan programs.
                    </div>
                    
                    {currentLoanBalance > 0 && (
                        <div className="bg-white p-3 rounded-md border mb-4">
                            <p className="text-sm text-gray-600">Your current estimated loan balance: 
                                <span className="font-semibold ml-1">${currentLoanBalance.toLocaleString()}</span>
                            </p>
                            <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => setPrincipal([currentLoanBalance])}
                                className="mt-2"
                            >
                                Use Current Balance
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Loan Parameters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Loan Parameters</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label>Loan Amount</Label>
                                <span className="text-lg font-semibold">${principal[0].toLocaleString()}</span>
                            </div>
                            <Slider
                                value={principal}
                                onValueChange={setPrincipal}
                                min={5000}
                                max={200000}
                                step={1000}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>$5,000</span>
                                <span>$200,000</span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label>Interest Rate</Label>
                                <span className="text-lg font-semibold">{interestRate[0]}%</span>
                            </div>
                            <Slider
                                value={interestRate}
                                onValueChange={setInterestRate}
                                min={3}
                                max={12}
                                step={0.1}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>3.0%</span>
                                <span>12.0%</span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label>Repayment Term</Label>
                                <span className="text-lg font-semibold">{termYears[0]} years</span>
                            </div>
                            <Slider
                                value={termYears}
                                onValueChange={setTermYears}
                                min={5}
                                max={30}
                                step={1}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>5 years</span>
                                <span>30 years</span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label>Repayment Plan</Label>
                            <Select value={repaymentPlan} onValueChange={setRepaymentPlan}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="standard">Standard Repayment</SelectItem>
                                    <SelectItem value="graduated">Graduated Repayment</SelectItem>
                                    <SelectItem value="income_based">Income-Based Repayment</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="text-xs text-gray-500">
                                {repaymentPlan === 'standard' && "Fixed payments for the life of the loan"}
                                {repaymentPlan === 'graduated' && "Lower payments initially, increasing over time"}
                                {repaymentPlan === 'income_based' && "Payments based on your income and family size"}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Payment Results */}
                <Card>
                    <CardHeader>
                        <CardTitle>Payment Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-blue-50 rounded-lg">
                                <DollarSign className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                                <p className="text-sm text-gray-600">Monthly Payment</p>
                                <p className="text-2xl font-bold text-blue-600">${monthlyPayment.toLocaleString()}</p>
                            </div>
                            
                            <div className="text-center p-4 bg-orange-50 rounded-lg">
                                <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                                <p className="text-sm text-gray-600">Total Paid</p>
                                <p className="text-2xl font-bold text-orange-600">${totalPaid.toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span className="text-sm font-medium">Principal Amount</span>
                                <span className="font-semibold">${principal[0].toLocaleString()}</span>
                            </div>
                            
                            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                <span className="text-sm font-medium">Total Interest</span>
                                <span className="font-semibold text-red-600">${totalInterest.toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                <span className="text-sm font-medium">Interest Saved vs 30-year</span>
                                <span className="font-semibold text-green-600">
                                    {termYears[0] < 30 ? `$${Math.max(0, (totalPaid * (30/termYears[0]) - totalPaid)).toLocaleString()}` : '$0'}
                                </span>
                            </div>
                        </div>

                        <div className="pt-4 border-t">
                            <div className="bg-yellow-50 border-yellow-200 border rounded-lg p-3">
                                <div className="flex items-center gap-2 text-yellow-800 mb-2">
                                    <AlertCircle className="w-4 h-4" />
                                    <span className="font-medium text-sm">Tips for Managing Loans</span>
                                </div>
                                <ul className="text-xs text-yellow-700 space-y-1">
                                    <li>• Consider making extra principal payments to reduce interest</li>
                                    <li>• Look into income-driven repayment if struggling with payments</li>
                                    <li>• Explore loan forgiveness programs in your field</li>
                                </ul>
                            </div>
                        </div>

                        <Button onClick={handleSaveScenario} className="w-full">
                            Save This Scenario
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
