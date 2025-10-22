import React, { useState } from 'react';
import { AlumniProfile } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Users, Heart, MessageCircle, Star, Handshake } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const CAREER_FIELDS = [
    'Technology & Engineering',
    'Healthcare & Medicine',
    'Business & Finance',
    'Education',
    'Legal',
    'Arts & Media',
    'Government & Public Service',
    'Non-Profit & Social Impact',
    'Research & Academia',
    'Entrepreneurship',
    'Other'
];

export default function AlumniTransition({ student, alumniProfile, onProfileCreated, onUpdate }) {
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [formData, setFormData] = useState({
        grad_year: new Date().getFullYear(),
        career_field: '',
        mentorship_availability: 'no',
        contact_pref: 'app_chat',
        bio: '',
        specialties: [],
        mentor_areas: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.career_field) return;

        setIsSubmitting(true);
        try {
            const profileData = {
                student_id: student.id,
                grad_year: formData.grad_year,
                career_field: formData.career_field,
                mentorship_availability: formData.mentorship_availability,
                contact_pref: formData.contact_pref
            };

            const newProfile = await AlumniProfile.create(profileData);
            onProfileCreated(newProfile);
            setShowCreateForm(false);
        } catch (error) {
            console.error("Error creating alumni profile:", error);
            toast.error("Failed to create alumni profile");
        }
        setIsSubmitting(false);
    };

    // Check if student is close to graduation
    const isEligibleForAlumni = () => {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        const academicYear = currentMonth >= 6 ? currentYear + 1 : currentYear;
        
        // If graduating this academic year or already graduated
        return student.high_school_class_year <= academicYear + 4; // 4 years after HS
    };

    if (alumniProfile) {
        return (
            <div className="space-y-6">
                <Card className="bg-gradient-to-r from-teal-50 to-green-50 border-0 shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Star className="w-5 h-5 text-teal-600" />
                            Welcome to The Village Alumni Network!
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto">
                                <Users className="w-8 h-8 text-teal-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">
                                    You're now part of our alumni community!
                                </h3>
                                <p className="text-gray-600 mt-2">
                                    Class of {alumniProfile.grad_year} • {alumniProfile.career_field}
                                </p>
                            </div>
                            
                            <div className="flex justify-center gap-4">
                                <Badge className={`${
                                    alumniProfile.mentorship_availability === 'yes' 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {alumniProfile.mentorship_availability === 'yes' ? (
                                        <>
                                            <Heart className="w-3 h-3 mr-1" />
                                            Available for Mentorship
                                        </>
                                    ) : (
                                        'Not Available for Mentorship'
                                    )}
                                </Badge>
                                <Badge variant="outline">
                                    Contact: {alumniProfile.contact_pref.replace('_', ' ')}
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Alumni Benefits */}
                <div className="grid md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Handshake className="w-5 h-5" />
                                Give Back & Connect
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 bg-blue-50 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-2">Mentor Current Students</h4>
                                <p className="text-sm text-blue-700">
                                    Share your journey and help students in your field navigate college and career decisions.
                                </p>
                                <Button size="sm" className="mt-3 bg-blue-600 hover:bg-blue-700">
                                    Browse Students to Mentor
                                </Button>
                            </div>
                            
                            <div className="p-4 bg-purple-50 rounded-lg">
                                <h4 className="font-semibold text-purple-900 mb-2">Connect with Alumni</h4>
                                <p className="text-sm text-purple-700">
                                    Network with fellow alumni in your industry for career opportunities and collaboration.
                                </p>
                                <Button size="sm" variant="outline" className="mt-3 border-purple-300 text-purple-700">
                                    Find Alumni in {alumniProfile.career_field}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageCircle className="w-5 h-5" />
                                Stay Engaged
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium">Alumni Newsletter</div>
                                        <div className="text-sm text-gray-600">Monthly updates and success stories</div>
                                    </div>
                                    <Button size="sm" variant="outline">Subscribe</Button>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium">Alumni Events</div>
                                        <div className="text-sm text-gray-600">Virtual and in-person networking</div>
                                    </div>
                                    <Button size="sm" variant="outline">View Events</Button>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium">Guest Speaker Opportunities</div>
                                        <div className="text-sm text-gray-600">Share your expertise in webinars</div>
                                    </div>
                                    <Button size="sm" variant="outline">Learn More</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (!isEligibleForAlumni()) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Alumni Transition</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8">
                        <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Almost Ready!</h3>
                        <p className="text-gray-600">
                            Your alumni profile will be available as you approach graduation. 
                            Complete your other launch plan steps and check back soon!
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <Card className="bg-gradient-to-r from-teal-50 to-green-50 border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Join The Village Alumni Network
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto">
                            <Heart className="w-8 h-8 text-teal-600" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Ready to Give Back?</h3>
                            <p className="text-gray-600 mt-2 max-w-md mx-auto">
                                Create your alumni profile to mentor current students, connect with fellow alumni, 
                                and stay engaged with our community.
                            </p>
                        </div>
                        <Button 
                            onClick={() => setShowCreateForm(true)}
                            className="bg-teal-600 hover:bg-teal-700"
                        >
                            Create Alumni Profile
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {showCreateForm && (
                <Card>
                    <CardHeader>
                        <CardTitle>Create Your Alumni Profile</CardTitle>
                        <p className="text-gray-600">Help us connect you with the right opportunities to give back</p>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="grad_year">Graduation Year</Label>
                                    <Input
                                        id="grad_year"
                                        type="number"
                                        min="2020"
                                        max="2030"
                                        value={formData.grad_year}
                                        onChange={(e) => handleInputChange('grad_year', parseInt(e.target.value))}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="career_field">Career Field *</Label>
                                    <Select value={formData.career_field} onValueChange={(value) => handleInputChange('career_field', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select your field" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CAREER_FIELDS.map(field => (
                                                <SelectItem key={field} value={field}>{field}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label>Are you available to mentor students?</Label>
                                <RadioGroup 
                                    value={formData.mentorship_availability} 
                                    onValueChange={(value) => handleInputChange('mentorship_availability', value)}
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="yes" id="mentor-yes" />
                                        <Label htmlFor="mentor-yes">Yes, I'd love to mentor students in my field</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="no" id="mentor-no" />
                                        <Label htmlFor="mentor-no">Not right now, but maybe in the future</Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {formData.mentorship_availability === 'yes' && (
                                <div className="space-y-3">
                                    <Label>How would you prefer to be contacted for mentorship?</Label>
                                    <RadioGroup 
                                        value={formData.contact_pref} 
                                        onValueChange={(value) => handleInputChange('contact_pref', value)}
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="app_chat" id="contact-app" />
                                            <Label htmlFor="contact-app">Through the app messaging</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="email" id="contact-email" />
                                            <Label htmlFor="contact-email">Via email introduction</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                            )}

                            <div className="flex justify-end gap-4">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={() => setShowCreateForm(false)}
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    disabled={!formData.career_field || isSubmitting}
                                    className="bg-teal-600 hover:bg-teal-700"
                                >
                                    {isSubmitting ? 'Creating Profile...' : 'Join Alumni Network'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}