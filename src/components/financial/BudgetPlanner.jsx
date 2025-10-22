import React, { useState } from 'react';
import { Budget } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Minus, PiggyBank, TrendingUp, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function BudgetPlanner({ budgets, student, onDataChange }) {
    const [selectedTerm, setSelectedTerm] = useState('');
    const [currentBudget, setCurrentBudget] = useState({
        term: '',
        income_sources: [{ source: 'Work Study', amount: 0 }],
        fixed_expenses: [{ category: 'Rent', amount: 0 }],
        variable_expenses: [{ category: 'Food', amount: 0 }],
        savings_goal_usd: 0,
        status: 'draft'
    });

    const handleTermSelect = (term) => {
        setSelectedTerm(term);
        const existingBudget = budgets.find(b => b.term === term);
        if (existingBudget) {
            setCurrentBudget(existingBudget);
        } else {
            setCurrentBudget({
                term,
                income_sources: [{ source: 'Work Study', amount: 0 }],
                fixed_expenses: [{ category: 'Rent', amount: 0 }],
                variable_expenses: [{ category: 'Food', amount: 0 }],
                savings_goal_usd: 0,
                status: 'draft'
            });
        }
    };

    const handleAddItem = (type) => {
        const newItem = type === 'income_sources' 
            ? { source: '', amount: 0 }
            : { category: '', amount: 0 };
        
        setCurrentBudget(prev => ({
            ...prev,
            [type]: [...prev[type], newItem]
        }));
    };

    const handleRemoveItem = (type, index) => {
        setCurrentBudget(prev => ({
            ...prev,
            [type]: prev[type].filter((_, i) => i !== index)
        }));
    };

    const handleUpdateItem = (type, index, field, value) => {
        setCurrentBudget(prev => ({
            ...prev,
            [type]: prev[type].map((item, i) => 
                i === index ? { ...item, [field]: value } : item
            )
        }));
    };

    const calculateTotal = (items) => {
        return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    };

    const totalIncome = calculateTotal(currentBudget.income_sources);
    const totalFixedExpenses = calculateTotal(currentBudget.fixed_expenses);
    const totalVariableExpenses = calculateTotal(currentBudget.variable_expenses);
    const netBalance = totalIncome - totalFixedExpenses - totalVariableExpenses;

    const handleSaveBudget = async () => {
        try {
            const budgetData = {
                ...currentBudget,
                student_id: student.id,
                savings_goal_usd: parseFloat(currentBudget.savings_goal_usd) || 0
            };

            if (currentBudget.id) {
                await Budget.update(currentBudget.id, budgetData);
            } else {
                await Budget.create(budgetData);
            }

            toast.success("Budget saved successfully!");
            onDataChange();
        } catch (error) {
            console.error("Error saving budget:", error);
            toast.error("Failed to save budget.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Term Selection */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <PiggyBank className="w-5 h-5" />
                        Budget Planner
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="term-select">Select Semester</Label>
                            <Select value={selectedTerm} onValueChange={handleTermSelect}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a term to budget for" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Fall 2024">Fall 2024</SelectItem>
                                    <SelectItem value="Spring 2025">Spring 2025</SelectItem>
                                    <SelectItem value="Summer 2025">Summer 2025</SelectItem>
                                    <SelectItem value="Fall 2025">Fall 2025</SelectItem>
                                    <SelectItem value="Spring 2026">Spring 2026</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {selectedTerm && (
                <>
                    {/* Budget Overview */}
                    <div className="grid md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-sm text-gray-600">Total Income</p>
                                    <p className="text-2xl font-bold text-green-600">${totalIncome.toLocaleString()}</p>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-sm text-gray-600">Fixed Expenses</p>
                                    <p className="text-2xl font-bold text-red-600">${totalFixedExpenses.toLocaleString()}</p>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-sm text-gray-600">Variable Expenses</p>
                                    <p className="text-2xl font-bold text-orange-600">${totalVariableExpenses.toLocaleString()}</p>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-sm text-gray-600">Net Balance</p>
                                    <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        ${netBalance.toLocaleString()}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Budget Details */}
                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Income Sources */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Income Sources</CardTitle>
                                    <Button 
                                        size="sm" 
                                        onClick={() => handleAddItem('income_sources')}
                                        className="bg-green-600 hover:bg-green-700"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {currentBudget.income_sources.map((item, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <Input
                                            placeholder="Income source"
                                            value={item.source}
                                            onChange={(e) => handleUpdateItem('income_sources', index, 'source', e.target.value)}
                                            className="flex-1"
                                        />
                                        <Input
                                            type="number"
                                            placeholder="Amount"
                                            value={item.amount}
                                            onChange={(e) => handleUpdateItem('income_sources', index, 'amount', e.target.value)}
                                            className="w-24"
                                        />
                                        <Button 
                                            size="sm" 
                                            variant="outline"
                                            onClick={() => handleRemoveItem('income_sources', index)}
                                        >
                                            <Minus className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Fixed Expenses */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Fixed Expenses</CardTitle>
                                    <Button 
                                        size="sm" 
                                        onClick={() => handleAddItem('fixed_expenses')}
                                        className="bg-red-600 hover:bg-red-700"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {currentBudget.fixed_expenses.map((item, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <Input
                                            placeholder="Expense category"
                                            value={item.category}
                                            onChange={(e) => handleUpdateItem('fixed_expenses', index, 'category', e.target.value)}
                                            className="flex-1"
                                        />
                                        <Input
                                            type="number"
                                            placeholder="Amount"
                                            value={item.amount}
                                            onChange={(e) => handleUpdateItem('fixed_expenses', index, 'amount', e.target.value)}
                                            className="w-24"
                                        />
                                        <Button 
                                            size="sm" 
                                            variant="outline"
                                            onClick={() => handleRemoveItem('fixed_expenses', index)}
                                        >
                                            <Minus className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Variable Expenses */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Variable Expenses</CardTitle>
                                <Button 
                                    size="sm" 
                                    onClick={() => handleAddItem('variable_expenses')}
                                    className="bg-orange-600 hover:bg-orange-700"
                                >
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 gap-3">
                                {currentBudget.variable_expenses.map((item, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <Input
                                            placeholder="Expense category"
                                            value={item.category}
                                            onChange={(e) => handleUpdateItem('variable_expenses', index, 'category', e.target.value)}
                                            className="flex-1"
                                        />
                                        <Input
                                            type="number"
                                            placeholder="Amount"
                                            value={item.amount}
                                            onChange={(e) => handleUpdateItem('variable_expenses', index, 'amount', e.target.value)}
                                            className="w-24"
                                        />
                                        <Button 
                                            size="sm" 
                                            variant="outline"
                                            onClick={() => handleRemoveItem('variable_expenses', index)}
                                        >
                                            <Minus className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Savings Goal */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Savings Goal</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <Label htmlFor="savings-goal">Monthly Savings Target</Label>
                                    <Input
                                        id="savings-goal"
                                        type="number"
                                        value={currentBudget.savings_goal_usd}
                                        onChange={(e) => setCurrentBudget(prev => ({ ...prev, savings_goal_usd: e.target.value }))}
                                        placeholder="0"
                                        className="w-32"
                                    />
                                </div>
                                
                                {netBalance < (currentBudget.savings_goal_usd || 0) && (
                                    <div className="flex items-center gap-2 text-orange-600">
                                        <AlertTriangle className="w-4 h-4" />
                                        <span className="text-sm">Your current budget doesn't allow for your savings goal.</span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <Button onClick={handleSaveBudget} className="bg-blue-600 hover:bg-blue-700">
                            Save Budget
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}