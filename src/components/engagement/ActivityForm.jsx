import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = [
    { value: 'academic', label: 'Academic', desc: 'Honor societies, subject clubs, academic competitions' },
    { value: 'service', label: 'Service', desc: 'Community service, volunteer organizations' },
    { value: 'cultural', label: 'Cultural', desc: 'Cultural clubs, heritage organizations, language groups' },
    { value: 'career', label: 'Career', desc: 'Professional clubs, industry organizations' },
    { value: 'athletics', label: 'Athletics', desc: 'Sports teams, recreational clubs' },
    { value: 'Greek', label: 'Greek Life', desc: 'Fraternities, sororities, Divine Nine' },
    { value: 'research', label: 'Research', desc: 'Research groups, lab work, academic projects' },
    { value: 'leadership', label: 'Leadership', desc: 'Student government, leadership programs' }
];

const ROLES = [
    { value: 'member', label: 'Member', weight: 1 },
    { value: 'volunteer', label: 'Volunteer', weight: 1 },
    { value: 'officer', label: 'Officer', weight: 3 },
    { value: 'captain', label: 'Captain', weight: 3 },
    { value: 'founder', label: 'Founder', weight: 4 },
    { value: 'mentor', label: 'Mentor', weight: 2 }
];

const VISIBILITY_OPTIONS = [
    { value: 'private', label: 'Private', desc: 'Only you can see this' },
    { value: 'family', label: 'Family', desc: 'Your family can see this' },
    { value: 'village', label: 'Village', desc: 'Connect with other families' }
];

const COMMON_ORGS = [
    'Black Student Union', 'NSBE (National Society of Black Engineers)', 'Student Government',
    'Alpha Phi Alpha', 'Delta Sigma Theta', 'Omega Psi Phi', 'Alpha Kappa Alpha',
    'Kappa Alpha Psi', 'Zeta Phi Beta', 'Phi Beta Sigma', 'Sigma Gamma Rho',
    'Iota Phi Theta', 'NAACP', 'Pre-Law Society', 'Pre-Med Society',
    'Honors College', 'Debate Team', 'Model UN', 'Campus Ministry',
    'Volunteer Corps', 'Tutoring Center', 'Residence Hall Association'
];

export default function ActivityForm({ isOpen, onOpenChange, onSubmit, student }) {
    const [formData, setFormData] = useState({
        org_name: '',
        category: '',
        role: '',
        hours_per_week: '',
        semester_active: [],
        outcomes: '',
        evidence_links: [],
        visibility: 'private'
    });
    
    const [newSemester, setNewSemester] = useState('');
    const [newLink, setNewLink] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.org_name.trim() || !formData.category || !formData.role) {
            toast.error("Please fill in all required fields");
            return;
        }

        setIsSubmitting(true);

        try {
            const activityData = {
                ...formData,
                student_id: student.id,
                hours_per_week: formData.hours_per_week ? parseFloat(formData.hours_per_week) : null
            };

            await onSubmit(activityData);
            
            // Reset form
            setFormData({
                org_name: '',
                category: '',
                role: '',
                hours_per_week: '',
                semester_active: [],
                outcomes: '',
                evidence_links: [],
                visibility: 'private'
            });
            
        } catch (error) {
            console.error("Error submitting activity:", error);
            toast.error("Failed to add activity");
        }
        
        setIsSubmitting(false);
    };

    const addSemester = () => {
        if (newSemester.trim() && !formData.semester_active.includes(newSemester.trim())) {
            setFormData({
                ...formData,
                semester_active: [...formData.semester_active, newSemester.trim()]
            });
            setNewSemester('');
        }
    };

    const removeSemester = (semester) => {
        setFormData({
            ...formData,
            semester_active: formData.semester_active.filter(s => s !== semester)
        });
    };

    const addLink = () => {
        if (newLink.trim() && !formData.evidence_links.includes(newLink.trim())) {
            setFormData({
                ...formData,
                evidence_links: [...formData.evidence_links, newLink.trim()]
            });
            setNewLink('');
        }
    };

    const removeLink = (link) => {
        setFormData({
            ...formData,
            evidence_links: formData.evidence_links.filter(l => l !== link)
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Log Campus Activity</DialogTitle>
                    <DialogDescription>
                        Add an organization, club, or activity you're involved with on campus.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Tabs defaultValue="basic" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="basic">Basic Info</TabsTrigger>
                            <TabsTrigger value="details">Details</TabsTrigger>
                            <TabsTrigger value="privacy">Privacy</TabsTrigger>
                        </TabsList>

                        <TabsContent value="basic" className="space-y-4">
                            <div>
                                <Label htmlFor="org_name">Organization Name *</Label>
                                <Input
                                    id="org_name"
                                    value={formData.org_name}
                                    onChange={(e) => setFormData({...formData, org_name: e.target.value})}
                                    placeholder="e.g., Black Student Union"
                                    list="common-orgs"
                                />
                                <datalist id="common-orgs">
                                    {COMMON_ORGS.map(org => (
                                        <option key={org} value={org} />
                                    ))}
                                </datalist>
                            </div>

                            <div>
                                <Label>Category *</Label>
                                <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map(cat => (
                                            <SelectItem key={cat.value} value={cat.value}>
                                                <div>
                                                    <div className="font-medium">{cat.label}</div>
                                                    <div className="text-xs text-gray-500">{cat.desc}</div>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label>Your Role *</Label>
                                <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select your role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ROLES.map(role => (
                                            <SelectItem key={role.value} value={role.value}>
                                                {role.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="hours_per_week">Hours per Week (optional)</Label>
                                <Input
                                    id="hours_per_week"
                                    type="number"
                                    min="0"
                                    max="40"
                                    step="0.5"
                                    value={formData.hours_per_week}
                                    onChange={(e) => setFormData({...formData, hours_per_week: e.target.value})}
                                    placeholder="e.g., 5"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="details" className="space-y-4">
                            <div>
                                <Label>Active Semesters</Label>
                                <div className="flex gap-2 mb-2">
                                    <Input
                                        value={newSemester}
                                        onChange={(e) => setNewSemester(e.target.value)}
                                        placeholder="e.g., Fall 2024"
                                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSemester())}
                                    />
                                    <Button type="button" variant="outline" onClick={addSemester}>
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {formData.semester_active.map(semester => (
                                        <Badge key={semester} variant="secondary" className="flex items-center gap-1">
                                            {semester}
                                            <button
                                                type="button"
                                                onClick={() => removeSemester(semester)}
                                                className="ml-1 hover:text-red-600"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="outcomes">Outcomes & Impact</Label>
                                <Textarea
                                    id="outcomes"
                                    value={formData.outcomes}
                                    onChange={(e) => setFormData({...formData, outcomes: e.target.value})}
                                    placeholder="What have you accomplished? Awards, events organized, people helped, etc."
                                    className="h-24"
                                />
                            </div>

                            <div>
                                <Label>Evidence Links (Portfolio, Press, etc.)</Label>
                                <div className="flex gap-2 mb-2">
                                    <Input
                                        value={newLink}
                                        onChange={(e) => setNewLink(e.target.value)}
                                        placeholder="https://..."
                                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLink())}
                                    />
                                    <Button type="button" variant="outline" onClick={addLink}>
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                                <div className="space-y-1">
                                    {formData.evidence_links.map((link, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                            <span className="text-sm text-blue-600 truncate">{link}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeLink(link)}
                                                className="ml-2 text-red-600 hover:text-red-800"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="privacy" className="space-y-4">
                            <div>
                                <Label>Visibility</Label>
                                <Select value={formData.visibility} onValueChange={(value) => setFormData({...formData, visibility: value})}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {VISIBILITY_OPTIONS.map(option => (
                                            <SelectItem key={option.value} value={option.value}>
                                                <div>
                                                    <div className="font-medium">{option.label}</div>
                                                    <div className="text-xs text-gray-500">{option.desc}</div>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-gray-500 mt-1">
                                    Setting visibility to "Village" helps you connect with other families whose students are in similar organizations.
                                </p>
                            </div>
                        </TabsContent>
                    </Tabs>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-purple-600 hover:bg-purple-700"
                        >
                            {isSubmitting ? 'Adding...' : 'Add Activity'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}