import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const SUBJECT_TAGS = [
    'Math', 'Writing', 'Science', 'Lab', 'Online Learning', 
    'Group Work', 'Research', 'Language', 'History', 'Economics'
];

export default function SemesterForm({ onSubmit, onCancel, student }) {
    const [formData, setFormData] = useState({
        term: '',
        credits_attempted: '',
        credits_completed: '',
        gpa_term: '',
        gpa_cumulative: '',
        major_declared: false,
        struggling_subjects: [],
        notes: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            ...formData,
            credits_attempted: parseInt(formData.credits_attempted),
            credits_completed: parseInt(formData.credits_completed),
            gpa_term: formData.gpa_term ? parseFloat(formData.gpa_term) : null,
            gpa_cumulative: formData.gpa_cumulative ? parseFloat(formData.gpa_cumulative) : null,
        });
    };

    const handleSubjectToggle = (subject, checked) => {
        setFormData(prev => ({
            ...prev,
            struggling_subjects: checked 
                ? [...prev.struggling_subjects, subject]
                : prev.struggling_subjects.filter(s => s !== subject)
        }));
    };

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const academicYear = currentMonth < 6 ? currentYear : currentYear + 1;

    return (
        <Dialog open={true} onOpenChange={onCancel}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Log Semester Progress</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="term">Academic Term</Label>
                            <Select value={formData.term} onValueChange={(value) => setFormData({...formData, term: value})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select term" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={`Fall ${academicYear - 1}`}>Fall {academicYear - 1}</SelectItem>
                                    <SelectItem value={`Spring ${academicYear}`}>Spring {academicYear}</SelectItem>
                                    <SelectItem value={`Summer ${academicYear}`}>Summer {academicYear}</SelectItem>
                                    <SelectItem value={`Fall ${academicYear}`}>Fall {academicYear}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="credits_attempted">Credits Attempted</Label>
                            <Input
                                id="credits_attempted"
                                type="number"
                                min="0"
                                max="25"
                                value={formData.credits_attempted}
                                onChange={(e) => setFormData({...formData, credits_attempted: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="credits_completed">Credits Completed</Label>
                            <Input
                                id="credits_completed"
                                type="number"
                                min="0"
                                max="25"
                                value={formData.credits_completed}
                                onChange={(e) => setFormData({...formData, credits_completed: e.target.value})}
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="gpa_term">Term GPA (optional)</Label>
                            <Input
                                id="gpa_term"
                                type="number"
                                step="0.01"
                                min="0"
                                max="4"
                                value={formData.gpa_term}
                                onChange={(e) => setFormData({...formData, gpa_term: e.target.value})}
                                placeholder="e.g., 3.25"
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="gpa_cumulative">Cumulative GPA (optional)</Label>
                            <Input
                                id="gpa_cumulative"
                                type="number"
                                step="0.01"
                                min="0"
                                max="4"
                                value={formData.gpa_cumulative}
                                onChange={(e) => setFormData({...formData, gpa_cumulative: e.target.value})}
                                placeholder="e.g., 3.15"
                            />
                        </div>
                        <div className="flex items-center space-x-2 mt-6">
                            <Checkbox
                                id="major_declared"
                                checked={formData.major_declared}
                                onCheckedChange={(checked) => setFormData({...formData, major_declared: checked})}
                            />
                            <Label htmlFor="major_declared">Major declared this term</Label>
                        </div>
                    </div>

                    <div>
                        <Label>Any subjects you're struggling with? (optional)</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                            {SUBJECT_TAGS.map(subject => (
                                <label key={subject} className="flex items-center space-x-2 text-sm">
                                    <Checkbox
                                        checked={formData.struggling_subjects.includes(subject)}
                                        onCheckedChange={(checked) => handleSubjectToggle(subject, checked)}
                                    />
                                    <span>{subject}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="notes">Additional notes (optional)</Label>
                        <Textarea
                            id="notes"
                            value={formData.notes}
                            onChange={(e) => setFormData({...formData, notes: e.target.value})}
                            placeholder="Any challenges, wins, or context you'd like to remember..."
                            className="h-20"
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onCancel}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={!formData.term || !formData.credits_attempted || !formData.credits_completed}>
                            Save Progress
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}