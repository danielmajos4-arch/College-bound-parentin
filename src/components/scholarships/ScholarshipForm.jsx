import React, { useState } from 'react';
import { Scholarship } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, DollarSign, Loader2, Plus, X } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function ScholarshipForm({ scholarship, onSuccess, onCancel }) {
    const [formData, setFormData] = useState(scholarship || {
        title: '',
        description: '',
        award_amount_display: '',
        amount_min: '',
        amount_max: '',
        deadline_at: '',
        link_url: '',
        sponsor: '',
        cycle: 'annual',
        is_featured: false,
        is_editors_pick: false,
        is_active: true,
        priority: 0,
        grade_levels: [],
        academic_interests: [],
        eligibility: [],
        tags: []
    });

    const [newEligibility, setNewEligibility] = useState('');
    const [newTag, setNewTag] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const gradeLevelOptions = ['freshman', 'sophomore', 'junior', 'senior', 'all'];
    const interestOptions = [
        'Engineering', 'Computer Science', 'Business', 'Medicine', 'Arts', 
        'Education', 'Social Sciences', 'STEM', 'Humanities', 'Public Service'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        
        try {
            const scholarshipData = {
                ...formData,
                amount_min: formData.amount_min ? parseFloat(formData.amount_min) : null,
                amount_max: formData.amount_max ? parseFloat(formData.amount_max) : null,
                priority: parseInt(formData.priority) || 0,
                deadline_at: new Date(formData.deadline_at).toISOString()
            };
            
            if (scholarship) {
                await Scholarship.update(scholarship.id, scholarshipData);
                setSuccess('Scholarship updated successfully!');
            } else {
                await Scholarship.create(scholarshipData);
                setSuccess('Scholarship added successfully!');
                
                setFormData({
                    title: '',
                    description: '',
                    award_amount_display: '',
                    amount_min: '',
                    amount_max: '',
                    deadline_at: '',
                    link_url: '',
                    sponsor: '',
                    cycle: 'annual',
                    is_featured: false,
                    is_editors_pick: false,
                    is_active: true,
                    priority: 0,
                    grade_levels: [],
                    academic_interests: [],
                    eligibility: [],
                    tags: []
                });
            }
            
            if (onSuccess) onSuccess();
            
        } catch (err) {
            console.error('Error saving scholarship:', err);
            setError('Failed to save scholarship. Please check all required fields.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const addEligibility = () => {
        if (newEligibility.trim() && !formData.eligibility.includes(newEligibility.trim())) {
            setFormData(prev => ({
                ...prev,
                eligibility: [...prev.eligibility, newEligibility.trim()]
            }));
            setNewEligibility('');
        }
    };

    const removeEligibility = (item) => {
        setFormData(prev => ({
            ...prev,
            eligibility: prev.eligibility.filter(e => e !== item)
        }));
    };

    const addTag = () => {
        if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
            setFormData(prev => ({
                ...prev,
                tags: [...prev.tags, newTag.trim()]
            }));
            setNewTag('');
        }
    };

    const removeTag = (item) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(t => t !== item)
        }));
    };

    const toggleGradeLevel = (level) => {
        setFormData(prev => ({
            ...prev,
            grade_levels: prev.grade_levels.includes(level)
                ? prev.grade_levels.filter(l => l !== level)
                : [...prev.grade_levels, level]
        }));
    };

    const toggleInterest = (interest) => {
        setFormData(prev => ({
            ...prev,
            academic_interests: prev.academic_interests.includes(interest)
                ? prev.academic_interests.filter(i => i !== interest)
                : [...prev.academic_interests, interest]
        }));
    };

    return (
        <Card className="border-0 shadow-lg">
            <CardHeader>
                <CardTitle>{scholarship ? 'Edit Scholarship' : 'Add New Scholarship'}</CardTitle>
            </CardHeader>
            <CardContent>
                {error && (
                    <Alert variant="destructive" className="mb-4">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                
                {success && (
                    <Alert className="mb-4 bg-green-50 border-green-200">
                        <AlertDescription className="text-green-800">{success}</AlertDescription>
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Left Column */}
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="title">Scholarship Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                    placeholder="e.g., National Merit Scholarship"
                                    required
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="sponsor">Sponsor Organization *</Label>
                                <Input
                                    id="sponsor"
                                    value={formData.sponsor}
                                    onChange={(e) => setFormData(prev => ({ ...prev, sponsor: e.target.value }))}
                                    placeholder="e.g., College Board"
                                    required
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="award_amount_display">Award Amount Display *</Label>
                                <div className="relative mt-1">
                                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="award_amount_display"
                                        value={formData.award_amount_display}
                                        onChange={(e) => setFormData(prev => ({ ...prev, award_amount_display: e.target.value }))}
                                        placeholder="e.g., $5,000 or Up to $10,000"
                                        required
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="amount_min">Min Amount (USD)</Label>
                                    <Input
                                        id="amount_min"
                                        type="number"
                                        value={formData.amount_min}
                                        onChange={(e) => setFormData(prev => ({ ...prev, amount_min: e.target.value }))}
                                        placeholder="1000"
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="amount_max">Max Amount (USD)</Label>
                                    <Input
                                        id="amount_max"
                                        type="number"
                                        value={formData.amount_max}
                                        onChange={(e) => setFormData(prev => ({ ...prev, amount_max: e.target.value }))}
                                        placeholder="5000"
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="deadline_at">Application Deadline *</Label>
                                <div className="relative mt-1">
                                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="deadline_at"
                                        type="date"
                                        value={formData.deadline_at ? formData.deadline_at.split('T')[0] : ''}
                                        onChange={(e) => setFormData(prev => ({ ...prev, deadline_at: e.target.value }))}
                                        required
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="link_url">Application URL *</Label>
                                <Input
                                    id="link_url"
                                    type="url"
                                    value={formData.link_url}
                                    onChange={(e) => setFormData(prev => ({ ...prev, link_url: e.target.value }))}
                                    placeholder="https://..."
                                    required
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Brief description of the scholarship opportunity..."
                                    rows={4}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="cycle">Scholarship Cycle</Label>
                                <Select
                                    value={formData.cycle}
                                    onValueChange={(value) => setFormData(prev => ({ ...prev, cycle: value }))}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="annual">Annual</SelectItem>
                                        <SelectItem value="rolling">Rolling</SelectItem>
                                        <SelectItem value="one-time">One-Time</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="priority">Display Priority (0-100)</Label>
                                <Input
                                    id="priority"
                                    type="number"
                                    value={formData.priority}
                                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                                    placeholder="0"
                                    min="0"
                                    max="100"
                                    className="mt-1"
                                />
                                <p className="text-xs text-gray-500 mt-1">Higher priority scholarships appear first</p>
                            </div>

                            {/* Status Checkboxes - Now Orange */}
                            <div className="space-y-3 pt-4">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_active"
                                        checked={formData.is_active}
                                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                                    />
                                    <Label htmlFor="is_active" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Active (visible to users)
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_featured"
                                        checked={formData.is_featured}
                                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
                                    />
                                    <Label htmlFor="is_featured" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Featured Scholarship
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_editors_pick"
                                        checked={formData.is_editors_pick}
                                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_editors_pick: checked }))}
                                    />
                                    <Label htmlFor="is_editors_pick" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Editor's Pick
                                    </Label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Grade Levels */}
                    <div>
                        <Label>Eligible Grade Levels</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {gradeLevelOptions.map(level => (
                                <Badge
                                    key={level}
                                    variant={formData.grade_levels.includes(level) ? "default" : "outline"}
                                    className={`cursor-pointer ${formData.grade_levels.includes(level) ? 'bg-orange-500 hover:bg-orange-600' : 'hover:bg-orange-50'}`}
                                    onClick={() => toggleGradeLevel(level)}
                                >
                                    {level}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Academic Interests */}
                    <div>
                        <Label>Academic Interests</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {interestOptions.map(interest => (
                                <Badge
                                    key={interest}
                                    variant={formData.academic_interests.includes(interest) ? "default" : "outline"}
                                    className={`cursor-pointer ${formData.academic_interests.includes(interest) ? 'bg-orange-500 hover:bg-orange-600' : 'hover:bg-orange-50'}`}
                                    onClick={() => toggleInterest(interest)}
                                >
                                    {interest}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Eligibility Requirements */}
                    <div>
                        <Label>Eligibility Requirements</Label>
                        <div className="flex gap-2 mt-2">
                            <Input
                                value={newEligibility}
                                onChange={(e) => setNewEligibility(e.target.value)}
                                placeholder="Add requirement (e.g., 'GPA 3.0+')"
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addEligibility())}
                            />
                            <Button type="button" onClick={addEligibility} variant="outline" size="icon">
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {formData.eligibility.map((item, index) => (
                                <Badge key={index} variant="secondary" className="gap-1">
                                    {item}
                                    <X
                                        className="w-3 h-3 cursor-pointer hover:text-red-500"
                                        onClick={() => removeEligibility(item)}
                                    />
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Tags */}
                    <div>
                        <Label>Tags (Optional)</Label>
                        <div className="flex gap-2 mt-2">
                            <Input
                                value={newTag}
                                onChange={(e) => setNewTag(e.target.value)}
                                placeholder="Add tag (e.g., 'STEM', 'Women', 'Minority')"
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                            />
                            <Button type="button" onClick={addTag} variant="outline" size="icon">
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {formData.tags.map((item, index) => (
                                <Badge key={index} variant="secondary" className="gap-1">
                                    {item}
                                    <X
                                        className="w-3 h-3 cursor-pointer hover:text-red-500"
                                        onClick={() => removeTag(item)}
                                    />
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Submit Buttons - Orange Save Button */}
                    <div className="flex justify-end gap-3 pt-6 border-t">
                        {onCancel && (
                            <Button type="button" variant="outline" onClick={onCancel}>
                                Cancel
                            </Button>
                        )}
                        <Button 
                            type="submit" 
                            disabled={isSubmitting}
                            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    {scholarship ? 'Update Scholarship' : 'Save Scholarship'}
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}