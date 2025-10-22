
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { Family } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UserPlus, Loader2, CheckCircle, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ImageUploader from '../components/family-profile/ImageUploader';
import ActivitySelector from '../components/activities/ActivitySelector';
import PremiumGuard from '../components/auth/PremiumGuard';

function StudentIntakeFormContent() {
    const [user, setUser] = useState(null);
    const [family, setFamily] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [createdStudentName, setCreatedStudentName] = useState('');
    
    const [studentData, setStudentData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        photo_url: '',
        high_school_class_year: new Date().getFullYear() + 4,
        zip_code: '',
        status: 'Pre-College',
        gpa: '',
        gpa_weighted: '',
        sat: '',
        act: '',
        psat: '',
        intended_majors: '',
        aspiration_colleges: '',
        activities_tags: [], // Changed from '' to []
        career_goal: ''
    });

    useEffect(() => {
        loadUserAndFamily();
    }, []);

    const loadUserAndFamily = async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            if (!userData.family_id) {
                setError('Please complete your Family Profile first before adding students.');
                setIsLoading(false);
                return;
            }

            const familyData = await Family.get(userData.family_id);
            setFamily(familyData);
        } catch (error) {
            console.error('Error loading user/family:', error);
            setError('Failed to load user data. Please try again.');
        }
        setIsLoading(false);
    };

    const handleInputChange = (field, value) => {
        setStudentData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleImageUpload = (url) => {
        setStudentData(prev => ({
            ...prev,
            photo_url: url
        }));
    };

    const resetForm = () => {
        setStudentData({
            first_name: '',
            last_name: '',
            email: '',
            photo_url: '',
            high_school_class_year: new Date().getFullYear() + 4,
            zip_code: '',
            status: 'Pre-College',
            gpa: '',
            gpa_weighted: '',
            sat: '',
            act: '',
            psat: '',
            intended_majors: '',
            aspiration_colleges: '',
            activities_tags: [], // Changed from '' to []
            career_goal: ''
        });
        setSuccess(false);
        setCreatedStudentName('');
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            // Validate required fields
            if (!studentData.first_name?.trim() || !studentData.last_name?.trim()) {
                throw new Error('Student first and last name are required.');
            }

            if (!studentData.high_school_class_year) {
                throw new Error('High school graduation year is required.');
            }

            // Prepare student data
            const studentPayload = {
                family_id: family.id,
                first_name: studentData.first_name.trim(),
                last_name: studentData.last_name.trim(),
                email: studentData.email?.trim() || '',
                photo_url: studentData.photo_url || '',
                high_school_class_year: parseInt(studentData.high_school_class_year),
                zip_code: studentData.zip_code?.trim() || '',
                status: studentData.status,
                gpa: studentData.gpa ? parseFloat(studentData.gpa) : null,
                gpa_weighted: studentData.gpa_weighted ? parseFloat(studentData.gpa_weighted) : null,
                sat: studentData.sat ? parseInt(studentData.sat) : null,
                act: studentData.act ? parseInt(studentData.act) : null,
                psat: studentData.psat ? parseInt(studentData.psat) : null,
                intended_majors: studentData.intended_majors 
                    ? studentData.intended_majors.split(',').map(m => m.trim()).filter(Boolean)
                    : [],
                aspiration_colleges: studentData.aspiration_colleges
                    ? studentData.aspiration_colleges.split(',').map(c => c.trim()).filter(Boolean)
                    : [],
                activities_tags: Array.isArray(studentData.activities_tags) 
                    ? studentData.activities_tags 
                    : [], // Modified to expect array directly
                career_goal: studentData.career_goal?.trim() || '',
                visible_in_village: false,
                open_to_connect: false
            };

            // Create the student
            const createdStudent = await Student.create(studentPayload);
            console.log('Student created successfully:', createdStudent);

            // Update family's student_ids array
            const currentStudentIds = family.student_ids || [];
            if (!currentStudentIds.includes(createdStudent.id)) {
                await Family.update(family.id, {
                    student_ids: [...currentStudentIds, createdStudent.id]
                });
            }

            // Set success state
            setCreatedStudentName(`${studentData.first_name} ${studentData.last_name}`);
            setSuccess(true);

        } catch (error) {
            console.error('Error creating student:', error);
            setError(error.message || 'Failed to create student profile. Please try again.');
        }
        setIsSubmitting(false);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!family) {
        return (
            <div className="p-8 max-w-2xl mx-auto">
                <Alert variant="destructive">
                    <AlertDescription>
                        Please complete your Family Profile before adding students.
                    </AlertDescription>
                </Alert>
                <Link to={createPageUrl('FamilyProfile')}>
                    <Button className="mt-4">
                        Go to Family Profile
                    </Button>
                </Link>
            </div>
        );
    }

    // Success state - show options to add another student or go to dashboard
    if (success) {
        return (
            <div className="p-8 max-w-2xl mx-auto">
                <Card className="shadow-brand border-0 rounded-brand-lg">
                    <CardContent className="p-8">
                        <div className="text-center">
                            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                Student Profile Created Successfully!
                            </h2>
                            <p className="text-gray-600 mb-6">
                                {createdStudentName}'s profile has been added to your family.
                            </p>
                            
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Button
                                    onClick={resetForm}
                                    size="lg"
                                    variant="outline"
                                    className="flex items-center gap-2"
                                >
                                    <UserPlus className="w-5 h-5" />
                                    Add Another Student
                                </Button>
                                
                                <Link to={createPageUrl('Dashboard')}>
                                    <Button
                                        size="lg"
                                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                                    >
                                        <Home className="w-5 h-5" />
                                        Go to Dashboard
                                    </Button>
                                </Link>
                            </div>
                            
                            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                                <p className="text-sm text-blue-800">
                                    <strong>Next Step:</strong> Once you've added all your students, go to the Dashboard and click on "Roadmap AI" to generate personalized college prep roadmaps.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                        <UserPlus className="w-6 h-6 text-blue-600" />
                        Add Student Profile
                    </CardTitle>
                    <p className="text-gray-600 mt-2">
                        Add your student's information to get started with personalized college prep guidance.
                    </p>
                </CardHeader>
                <CardContent>
                    {error && (
                        <Alert variant="destructive" className="mb-6">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Profile Photo */}
                        <div>
                            <Label>Profile Photo (Optional)</Label>
                            <div className="mt-2">
                                <ImageUploader
                                    photoUrl={studentData.photo_url}
                                    onPhotoChange={handleImageUpload}
                                />
                            </div>
                        </div>

                        {/* Basic Information */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="first_name">First Name *</Label>
                                <Input
                                    id="first_name"
                                    value={studentData.first_name}
                                    onChange={(e) => handleInputChange('first_name', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="last_name">Last Name *</Label>
                                <Input
                                    id="last_name"
                                    value={studentData.last_name}
                                    onChange={(e) => handleInputChange('last_name', e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="email">Email (Optional)</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={studentData.email}
                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="zip_code">Zip Code</Label>
                                <Input
                                    id="zip_code"
                                    value={studentData.zip_code}
                                    onChange={(e) => handleInputChange('zip_code', e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="class_year">High School Graduation Year *</Label>
                            <Input
                                id="class_year"
                                type="number"
                                value={studentData.high_school_class_year}
                                onChange={(e) => handleInputChange('high_school_class_year', e.target.value)}
                                required
                            />
                        </div>

                        {/* Academic Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Academic Profile</h3>
                            
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="gpa">GPA (Unweighted)</Label>
                                    <Input
                                        id="gpa"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="4"
                                        value={studentData.gpa}
                                        onChange={(e) => handleInputChange('gpa', e.target.value)}
                                        placeholder="e.g., 3.85"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Typically on a 4.0 scale</p>
                                </div>
                                <div>
                                    <Label htmlFor="gpa_weighted">GPA (Weighted)</Label>
                                    <Input
                                        id="gpa_weighted"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="6"
                                        value={studentData.gpa_weighted}
                                        onChange={(e) => handleInputChange('gpa_weighted', e.target.value)}
                                        placeholder="e.g., 4.35"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Can exceed 4.0 with AP/IB/Honors</p>
                                </div>
                            </div>
                        </div>

                        {/* Testing Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Test Scores</h3>
                            
                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <Label htmlFor="psat">PSAT Score</Label>
                                    <Input
                                        id="psat"
                                        type="number"
                                        min="320"
                                        max="1520"
                                        step="10"
                                        value={studentData.psat}
                                        onChange={(e) => handleInputChange('psat', e.target.value)}
                                        placeholder="e.g., 1180"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Enter your highest PSAT/NMSQT composite score</p>
                                </div>
                                <div>
                                    <Label htmlFor="sat">SAT Score</Label>
                                    <Input
                                        id="sat"
                                        type="number"
                                        min="400"
                                        max="1600"
                                        step="10"
                                        value={studentData.sat}
                                        onChange={(e) => handleInputChange('sat', e.target.value)}
                                        placeholder="e.g., 1450"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">400-1600 range</p>
                                </div>
                                <div>
                                    <Label htmlFor="act">ACT Score</Label>
                                    <Input
                                        id="act"
                                        type="number"
                                        min="1"
                                        max="36"
                                        value={studentData.act}
                                        onChange={(e) => handleInputChange('act', e.target.value)}
                                        placeholder="e.g., 32"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">1-36 range</p>
                                </div>
                            </div>
                        </div>

                        {/* Goals and Interests */}
                        <div>
                            <Label htmlFor="intended_majors">Intended Majors (comma-separated)</Label>
                            <Input
                                id="intended_majors"
                                value={studentData.intended_majors}
                                onChange={(e) => handleInputChange('intended_majors', e.target.value)}
                                placeholder="e.g., Computer Science, Biology, Business"
                            />
                        </div>

                        <div>
                            <Label htmlFor="aspiration_colleges">Aspiration Colleges (comma-separated)</Label>
                            <Input
                                id="aspiration_colleges"
                                value={studentData.aspiration_colleges}
                                onChange={(e) => handleInputChange('aspiration_colleges', e.target.value)}
                                placeholder="e.g., Stanford, MIT, Harvard"
                            />
                        </div>

                        {/* Activities & Interests - New Structured Selector */}
                        <div>
                            <Label>Activities & Interests</Label>
                            <p className="text-sm text-gray-500 mb-3">
                                Select up to 10 activities that best represent your student's involvement and interests.
                            </p>
                            <ActivitySelector
                                selectedActivities={Array.isArray(studentData.activities_tags) ? studentData.activities_tags : []}
                                onChange={(newActivities) => handleInputChange('activities_tags', newActivities)}
                                maxSelections={10}
                            />
                        </div>

                        <div>
                            <Label htmlFor="career_goal">Career Goal or Aspiration</Label>
                            <Textarea
                                id="career_goal"
                                value={studentData.career_goal}
                                onChange={(e) => handleInputChange('career_goal', e.target.value)}
                                placeholder="What does your student want to be when they grow up?"
                                rows={3}
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end gap-4 pt-4">
                            <Link to={createPageUrl('Dashboard')}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating Profile...
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="w-4 h-4 mr-2" />
                                        Create Student Profile
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

export default function StudentIntakeForm() {
    return (
        <PremiumGuard redirectMessage="Upgrade to create student profiles">
            <StudentIntakeFormContent />
        </PremiumGuard>
    );
}
