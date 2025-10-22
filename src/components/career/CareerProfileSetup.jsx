import React, { useState } from 'react';
import { CareerProfile } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Target, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

const COMMON_ROLES = [
    'Software Engineer', 'Data Analyst', 'Investment Banking', 'Consultant', 'Policy Fellow',
    'Research Assistant', 'Product Manager', 'UX Designer', 'Marketing Associate', 'Teacher'
];

const INDUSTRIES = [
    'Technology', 'Finance', 'Healthcare', 'Government', 'Nonprofit', 'Consulting',
    'Education', 'Media', 'Energy', 'Retail', 'Manufacturing'
];

const SKILLS = [
    'Python', 'JavaScript', 'Excel', 'R', 'SQL', 'Figma', 'Adobe Creative Suite',
    'Leadership', 'Public Speaking', 'Research', 'Writing', 'Project Management'
];

export default function CareerProfileSetup({ student, onProfileCreated }) {
    const [profile, setProfile] = useState({
        target_roles: [],
        target_industries: [],
        skills: [],
        work_authorization: '',
        preferred_locations: [],
        linkedin_url: '',
        portfolio_url: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const toggleSelection = (field, value) => {
        setProfile(prev => ({
            ...prev,
            [field]: prev[field].includes(value) 
                ? prev[field].filter(item => item !== value)
                : [...prev[field], value]
        }));
    };

    const addCustomItem = (field, value) => {
        if (value.trim() && !profile[field].includes(value.trim())) {
            setProfile(prev => ({
                ...prev,
                [field]: [...prev[field], value.trim()]
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (profile.target_roles.length === 0 || profile.target_industries.length === 0) {
            toast.error("Please select at least one target role and industry.");
            return;
        }

        setIsSubmitting(true);
        try {
            const newProfile = await CareerProfile.create({
                ...profile,
                student_id: student.id
            });
            onProfileCreated(newProfile);
        } catch (error) {
            console.error("Error creating career profile:", error);
            toast.error("Failed to create career profile. Please try again.");
        }
        setIsSubmitting(false);
    };

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Set Up Your Career Profile
                </CardTitle>
                <p className="text-gray-600">
                    Tell us about your career goals so we can find the best opportunities for you.
                </p>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Target Roles */}
                    <div>
                        <Label className="text-base font-semibold">What types of roles are you interested in?</Label>
                        <p className="text-sm text-gray-600 mb-4">Select all that apply:</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {COMMON_ROLES.map(role => (
                                <label key={role} className="flex items-center space-x-2 cursor-pointer">
                                    <Checkbox
                                        checked={profile.target_roles.includes(role)}
                                        onCheckedChange={() => toggleSelection('target_roles', role)}
                                    />
                                    <span className="text-sm">{role}</span>
                                </label>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                            {profile.target_roles.map(role => (
                                <Badge key={role} className="bg-blue-100 text-blue-800">
                                    {role}
                                    <X
                                        className="w-3 h-3 ml-1 cursor-pointer"
                                        onClick={() => toggleSelection('target_roles', role)}
                                    />
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Industries */}
                    <div>
                        <Label className="text-base font-semibold">Which industries interest you?</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                            {INDUSTRIES.map(industry => (
                                <label key={industry} className="flex items-center space-x-2 cursor-pointer">
                                    <Checkbox
                                        checked={profile.target_industries.includes(industry)}
                                        onCheckedChange={() => toggleSelection('target_industries', industry)}
                                    />
                                    <span className="text-sm">{industry}</span>
                                </label>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                            {profile.target_industries.map(industry => (
                                <Badge key={industry} className="bg-green-100 text-green-800">
                                    {industry}
                                    <X
                                        className="w-3 h-3 ml-1 cursor-pointer"
                                        onClick={() => toggleSelection('target_industries', industry)}
                                    />
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Skills */}
                    <div>
                        <Label className="text-base font-semibold">What are your key skills?</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                            {SKILLS.map(skill => (
                                <label key={skill} className="flex items-center space-x-2 cursor-pointer">
                                    <Checkbox
                                        checked={profile.skills.includes(skill)}
                                        onCheckedChange={() => toggleSelection('skills', skill)}
                                    />
                                    <span className="text-sm">{skill}</span>
                                </label>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                            {profile.skills.map(skill => (
                                <Badge key={skill} className="bg-purple-100 text-purple-800">
                                    {skill}
                                    <X
                                        className="w-3 h-3 ml-1 cursor-pointer"
                                        onClick={() => toggleSelection('skills', skill)}
                                    />
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Work Authorization */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Label htmlFor="work_auth">Work Authorization</Label>
                            <Input
                                id="work_auth"
                                placeholder="e.g., US Citizen, F-1 OPT eligible"
                                value={profile.work_authorization}
                                onChange={(e) => setProfile(prev => ({ ...prev, work_authorization: e.target.value }))}
                            />
                        </div>
                        <div>
                            <Label htmlFor="linkedin">LinkedIn Profile</Label>
                            <Input
                                id="linkedin"
                                placeholder="https://linkedin.com/in/yourprofile"
                                value={profile.linkedin_url}
                                onChange={(e) => setProfile(prev => ({ ...prev, linkedin_url: e.target.value }))}
                            />
                        </div>
                    </div>

                    <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">
                        {isSubmitting ? "Creating Profile..." : "Create Career Profile"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}