import React, { useState } from 'react';
import { GradSchoolTarget } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { GraduationCap, Plus, Calendar, BookOpen, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const STATUS_COLORS = {
    not_started: 'bg-gray-100 text-gray-800',
    in_progress: 'bg-blue-100 text-blue-800',
    submitted: 'bg-yellow-100 text-yellow-800',
    decision_pending: 'bg-purple-100 text-purple-800',
    admitted: 'bg-green-100 text-green-800',
    denied: 'bg-red-100 text-red-800'
};

export default function GradSchoolPath({ student, launchPlan, gradTargets, onTargetAdded, onUpdate }) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        school_name: '',
        program: '',
        degree_type: '',
        deadline: '',
        requirements: { gpa_min: '', test_required: false },
        notes: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (field, value) => {
        if (field.startsWith('requirements.')) {
            const reqField = field.split('.')[1];
            setFormData(prev => ({
                ...prev,
                requirements: {
                    ...prev.requirements,
                    [reqField]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.school_name || !formData.program || !formData.degree_type) return;

        setIsSubmitting(true);
        try {
            const targetData = {
                student_id: student.id,
                ...formData,
                requirements: {
                    gpa_min: formData.requirements.gpa_min ? parseFloat(formData.requirements.gpa_min) : null,
                    test_required: formData.requirements.test_required
                }
            };

            const newTarget = await GradSchoolTarget.create(targetData);
            onTargetAdded(newTarget);
            setShowAddForm(false);
            setFormData({
                school_name: '',
                program: '',
                degree_type: '',
                deadline: '',
                requirements: { gpa_min: '', test_required: false },
                notes: ''
            });
        } catch (error) {
            console.error("Error adding grad school target:", error);
            toast.error("Failed to add graduate school target");
        }
        setIsSubmitting(false);
    };

    const getStatusText = (status) => {
        return status.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    const getUpcomingDeadlines = () => {
        const now = new Date();
        const soon = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days from now
        
        return gradTargets
            .filter(target => new Date(target.deadline) <= soon && new Date(target.deadline) >= now)
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    };

    const upcomingDeadlines = getUpcomingDeadlines();

    return (
        <div className="space-y-6">
            {/* Overview Stats */}
            <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="w-5 h-5" />
                        Graduate School Plan
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-purple-600">{gradTargets.length}</div>
                            <div className="text-sm text-gray-600">Target Programs</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">
                                {gradTargets.filter(t => t.application_status === 'submitted').length}
                            </div>
                            <div className="text-sm text-gray-600">Submitted</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-green-600">
                                {gradTargets.filter(t => t.application_status === 'admitted').length}
                            </div>
                            <div className="text-sm text-gray-600">Admitted</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-orange-600">{upcomingDeadlines.length}</div>
                            <div className="text-sm text-gray-600">Due Soon</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Upcoming Deadlines Alert */}
            {upcomingDeadlines.length > 0 && (
                <Card className="border-orange-200 bg-orange-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-800">
                            <Calendar className="w-5 h-5" />
                            Upcoming Deadlines
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {upcomingDeadlines.map(target => (
                                <div key={target.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                                    <div>
                                        <div className="font-semibold">{target.program} at {target.school_name}</div>
                                        <div className="text-sm text-gray-600">{target.degree_type}</div>
                                    </div>
                                    <Badge className="bg-orange-100 text-orange-800">
                                        Due: {new Date(target.deadline).toLocaleDateString()}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Add New Target */}
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Add Program</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
                            <DialogTrigger asChild>
                                <Button className="w-full bg-purple-600 hover:bg-purple-700">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Grad School Target
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Add Graduate School Target</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="school_name">School Name *</Label>
                                            <Input
                                                id="school_name"
                                                value={formData.school_name}
                                                onChange={(e) => handleInputChange('school_name', e.target.value)}
                                                placeholder="e.g., Stanford University"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="degree_type">Degree Type *</Label>
                                            <Select value={formData.degree_type} onValueChange={(value) => handleInputChange('degree_type', value)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select degree" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="MS">Master of Science (MS)</SelectItem>
                                                    <SelectItem value="MBA">Master of Business Administration (MBA)</SelectItem>
                                                    <SelectItem value="JD">Juris Doctor (JD)</SelectItem>
                                                    <SelectItem value="MD">Doctor of Medicine (MD)</SelectItem>
                                                    <SelectItem value="PhD">Doctor of Philosophy (PhD)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="program">Program Name *</Label>
                                        <Input
                                            id="program"
                                            value={formData.program}
                                            onChange={(e) => handleInputChange('program', e.target.value)}
                                            placeholder="e.g., Computer Science, Data Science, Business Analytics"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="deadline">Application Deadline *</Label>
                                        <Input
                                            id="deadline"
                                            type="date"
                                            value={formData.deadline}
                                            onChange={(e) => handleInputChange('deadline', e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="gpa_min">Minimum GPA</Label>
                                            <Input
                                                id="gpa_min"
                                                type="number"
                                                step="0.1"
                                                min="0"
                                                max="4.0"
                                                value={formData.requirements.gpa_min}
                                                onChange={(e) => handleInputChange('requirements.gpa_min', e.target.value)}
                                                placeholder="e.g., 3.5"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Standardized Test Required</Label>
                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id="test_required"
                                                    checked={formData.requirements.test_required}
                                                    onCheckedChange={(checked) => handleInputChange('requirements.test_required', checked)}
                                                />
                                                <Label htmlFor="test_required">GRE/GMAT/MCAT required</Label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="notes">Notes</Label>
                                        <Textarea
                                            id="notes"
                                            value={formData.notes}
                                            onChange={(e) => handleInputChange('notes', e.target.value)}
                                            placeholder="Additional requirements, contacts, or notes..."
                                            className="h-20"
                                        />
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                                            Cancel
                                        </Button>
                                        <Button type="submit" disabled={isSubmitting}>
                                            {isSubmitting ? 'Adding...' : 'Add Target'}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>

                {/* Target Programs List */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Target Programs</CardTitle>
                            <p className="text-gray-600">Track your graduate school applications</p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <AnimatePresence>
                                {gradTargets.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        <GraduationCap className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                        <p>No graduate school targets added yet.</p>
                                        <p className="text-sm">Click "Add Grad School Target" to get started.</p>
                                    </div>
                                ) : (
                                    gradTargets.map((target, index) => (
                                        <motion.div
                                            key={target.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="p-4 border rounded-lg hover:border-purple-300 transition-colors"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h4 className="font-semibold text-lg">{target.program}</h4>
                                                    <p className="text-gray-600">{target.school_name} • {target.degree_type}</p>
                                                </div>
                                                <Badge className={STATUS_COLORS[target.application_status]}>
                                                    {getStatusText(target.application_status)}
                                                </Badge>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="text-gray-500">Deadline:</span>
                                                    <span className="ml-2 font-medium">
                                                        {new Date(target.deadline).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                {target.requirements?.gpa_min && (
                                                    <div>
                                                        <span className="text-gray-500">Min GPA:</span>
                                                        <span className="ml-2 font-medium">{target.requirements.gpa_min}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {target.requirements?.test_required && (
                                                <div className="mt-2">
                                                    <Badge variant="outline" className="text-xs">
                                                        <BookOpen className="w-3 h-3 mr-1" />
                                                        Standardized Test Required
                                                    </Badge>
                                                </div>
                                            )}

                                            {target.notes && (
                                                <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                                                    {target.notes}
                                                </div>
                                            )}
                                        </motion.div>
                                    ))
                                )}
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}