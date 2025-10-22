import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, FileText, Calculator } from 'lucide-react';

export default function SemesterFinanceForm({ onSubmit, onCancel, student, existingFinances }) {
    const [formData, setFormData] = useState({
        term: '',
        tuition_usd: '',
        fees_usd: '',
        housing_usd: '',
        meal_plan_usd: '',
        books_usd: '',
        scholarships_usd: '',
        grants_usd: '',
        loans_usd: '',
        work_study_usd: '',
        family_contribution_usd: '',
        gpa_requirement: '',
        credit_requirement: '',
        renewal_status: 'pending',
        notes: ''
    });

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Convert string values to numbers where appropriate
        const processedData = {
            ...formData,
            tuition_usd: parseFloat(formData.tuition_usd) || 0,
            fees_usd: parseFloat(formData.fees_usd) || 0,
            housing_usd: parseFloat(formData.housing_usd) || 0,
            meal_plan_usd: parseFloat(formData.meal_plan_usd) || 0,
            books_usd: parseFloat(formData.books_usd) || 0,
            scholarships_usd: parseFloat(formData.scholarships_usd) || 0,
            grants_usd: parseFloat(formData.grants_usd) || 0,
            loans_usd: parseFloat(formData.loans_usd) || 0,
            work_study_usd: parseFloat(formData.work_study_usd) || 0,
            family_contribution_usd: parseFloat(formData.family_contribution_usd) || 0,
            gpa_requirement: parseFloat(formData.gpa_requirement) || null,
            credit_requirement: parseInt(formData.credit_requirement) || null
        };

        onSubmit(processedData);
    };

    const calculateTotal = (type) => {
        if (type === 'costs') {
            return (parseFloat(formData.tuition_usd) || 0) + 
                   (parseFloat(formData.fees_usd) || 0) + 
                   (parseFloat(formData.housing_usd) || 0) + 
                   (parseFloat(formData.meal_plan_usd) || 0) + 
                   (parseFloat(formData.books_usd) || 0);
        } else if (type === 'aid') {
            return (parseFloat(formData.scholarships_usd) || 0) + 
                   (parseFloat(formData.grants_usd) || 0) + 
                   (parseFloat(formData.loans_usd) || 0) + 
                   (parseFloat(formData.work_study_usd) || 0);
        }
        return 0;
    };

    const outOfPocket = Math.max(0, calculateTotal('costs') - calculateTotal('aid'));

    return (
        <Dialog open={true} onOpenChange={onCancel}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <DollarSign className="w-5 h-5" />
                        Log Semester Financial Data
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Term Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="term">Semester/Term</Label>
                        <Select value={formData.term} onValueChange={(value) => handleChange('term', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select term" />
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

                    <Tabs defaultValue="costs">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="costs">Costs</TabsTrigger>
                            <TabsTrigger value="aid">Financial Aid</TabsTrigger>
                            <TabsTrigger value="requirements">Requirements</TabsTrigger>
                        </TabsList>

                        <TabsContent value="costs" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Semester Costs</CardTitle>
                                </CardHeader>
                                <CardContent className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="tuition">Tuition *</Label>
                                        <Input
                                            id="tuition"
                                            type="number"
                                            value={formData.tuition_usd}
                                            onChange={(e) => handleChange('tuition_usd', e.target.value)}
                                            placeholder="0"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="fees">Fees *</Label>
                                        <Input
                                            id="fees"
                                            type="number"
                                            value={formData.fees_usd}
                                            onChange={(e) => handleChange('fees_usd', e.target.value)}
                                            placeholder="0"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="housing">Housing</Label>
                                        <Input
                                            id="housing"
                                            type="number"
                                            value={formData.housing_usd}
                                            onChange={(e) => handleChange('housing_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="meal_plan">Meal Plan</Label>
                                        <Input
                                            id="meal_plan"
                                            type="number"
                                            value={formData.meal_plan_usd}
                                            onChange={(e) => handleChange('meal_plan_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="books">Books & Supplies</Label>
                                        <Input
                                            id="books"
                                            type="number"
                                            value={formData.books_usd}
                                            onChange={(e) => handleChange('books_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <div className="text-right">
                                            <p className="text-sm text-gray-600">Total Costs</p>
                                            <p className="text-xl font-bold">${calculateTotal('costs').toLocaleString()}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="aid" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Financial Aid</CardTitle>
                                </CardHeader>
                                <CardContent className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="scholarships">Scholarships</Label>
                                        <Input
                                            id="scholarships"
                                            type="number"
                                            value={formData.scholarships_usd}
                                            onChange={(e) => handleChange('scholarships_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="grants">Grants</Label>
                                        <Input
                                            id="grants"
                                            type="number"
                                            value={formData.grants_usd}
                                            onChange={(e) => handleChange('grants_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="loans">Student Loans</Label>
                                        <Input
                                            id="loans"
                                            type="number"
                                            value={formData.loans_usd}
                                            onChange={(e) => handleChange('loans_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="work_study">Work Study</Label>
                                        <Input
                                            id="work_study"
                                            type="number"
                                            value={formData.work_study_usd}
                                            onChange={(e) => handleChange('work_study_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="family_contribution">Family Contribution</Label>
                                        <Input
                                            id="family_contribution"
                                            type="number"
                                            value={formData.family_contribution_usd}
                                            onChange={(e) => handleChange('family_contribution_usd', e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <div className="text-right">
                                            <p className="text-sm text-gray-600">Total Aid</p>
                                            <p className="text-xl font-bold text-green-600">${calculateTotal('aid').toLocaleString()}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Out of Pocket Summary */}
                            <Card className="bg-blue-50 border-blue-200">
                                <CardContent className="pt-6">
                                    <div className="text-center">
                                        <p className="text-sm text-gray-600 mb-1">Estimated Out of Pocket</p>
                                        <p className="text-3xl font-bold text-blue-600">${outOfPocket.toLocaleString()}</p>
                                        <p className="text-xs text-gray-500 mt-1">Total costs minus total aid</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="requirements" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Scholarship Renewal Requirements</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="gpa_requirement">GPA Requirement</Label>
                                            <Input
                                                id="gpa_requirement"
                                                type="number"
                                                step="0.01"
                                                max="4.0"
                                                value={formData.gpa_requirement}
                                                onChange={(e) => handleChange('gpa_requirement', e.target.value)}
                                                placeholder="e.g., 3.0"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="credit_requirement">Credit Requirement</Label>
                                            <Input
                                                id="credit_requirement"
                                                type="number"
                                                value={formData.credit_requirement}
                                                onChange={(e) => handleChange('credit_requirement', e.target.value)}
                                                placeholder="e.g., 15"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="renewal_status">Renewal Status</Label>
                                        <Select 
                                            value={formData.renewal_status} 
                                            onValueChange={(value) => handleChange('renewal_status', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="pending">Pending</SelectItem>
                                                <SelectItem value="renewed">Renewed</SelectItem>
                                                <SelectItem value="lost">Lost</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="notes">Notes</Label>
                                        <Textarea
                                            id="notes"
                                            value={formData.notes}
                                            onChange={(e) => handleChange('notes', e.target.value)}
                                            placeholder="Additional notes about this semester..."
                                            rows={3}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onCancel}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={!formData.term || !formData.tuition_usd}>
                            Save Financial Data
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}