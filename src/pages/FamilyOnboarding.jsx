
import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { FamilyInvite } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Users, Mail, Check, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PROFESSIONAL_ORGANIZATIONS = [
    "Jack and Jill",
    "AKA",
    "Delta",
    "Omega Psi Phi",
    "Kappa",
    "Urban League",
    "Church",
    "Links",
    "Lady's of Distinction",
    "Zeta",
    "NAACP",
    "100 Black Men"
];

export default function FamilyOnboarding() {
    const [currentUser, setCurrentUser] = useState(null);
    const [step, setStep] = useState(1);
    const [progress, setProgress] = useState(33);
    const [parentProfile, setParentProfile] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        employer: "",
        job_title: "",
        undergraduate_colleges: [],
        graduate_schools: [],
        professional_organizations: [],
        linkedin_url: "",
        strategic_insights_contribution: "",
        willing_to_be_contacted: false,
        preferred_contact_methods: [],
        location_city: "",
        location_state: "",
        geo_sharing_enabled: false
    });
    const [invites, setInvites] = useState({
        parent_2: { email: "", phone: "" },
        students: [{ first_name: "", last_name: "", email: "", high_school_class: "" }]
    });
    const [newCollege, setNewCollege] = useState("");
    const [newGradSchool, setNewGradSchool] = useState("");
    const [customOrg, setCustomOrg] = useState("");

    useEffect(() => {
        loadUserProfile();
    }, []);

    const loadUserProfile = async () => {
        try {
            const user = await User.me();
            setCurrentUser(user);
            
            // Pre-populate from existing profile if available
            if (user.first_name) {
                setParentProfile(prev => ({
                    ...prev,
                    first_name: user.first_name || "",
                    last_name: user.last_name || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    employer: user.employer || "",
                    job_title: user.job_title || "",
                    undergraduate_colleges: user.undergraduate_colleges || [],
                    graduate_schools: user.graduate_schools || [],
                    professional_organizations: user.professional_organizations || [],
                    linkedin_url: user.linkedin_url || "",
                    strategic_insights_contribution: user.strategic_insights_contribution || "",
                    willing_to_be_contacted: user.willing_to_be_contacted || false,
                    preferred_contact_methods: user.preferred_contact_methods || [],
                    location_city: user.location_city || "",
                    location_state: user.location_state || "",
                    geo_sharing_enabled: user.geo_sharing_enabled || false
                }));
            }
        } catch (error) {
            console.error("Error loading user profile:", error);
        }
    };

    const updateProgress = useCallback(() => {
        let completedSteps = 0;
        
        // Step 1: Parent profile completion
        if (parentProfile.first_name && parentProfile.last_name && parentProfile.email) {
            completedSteps++;
        }
        
        // Step 2: Invitations sent (optional)
        completedSteps++; // Always consider this step complete since it's optional
        
        // Step 3: Ready to go
        if (completedSteps >= 2) {
            completedSteps++;
        }
        
        setProgress((completedSteps / 3) * 100);
    }, [parentProfile.first_name, parentProfile.last_name, parentProfile.email]);

    useEffect(() => {
        updateProgress();
    }, [updateProgress]);

    const handleParentProfileSave = async () => {
        try {
            // Generate a family_id if user doesn't have one
            const familyId = currentUser.family_id || `family_${currentUser.id}_${Date.now()}`;
            
            await User.updateMyUserData({
                ...parentProfile,
                family_id: familyId,
                role_in_family: "parent_1"
            });
            
            setStep(2);
        } catch (error) {
            console.error("Error saving parent profile:", error);
        }
    };

    const addCollege = () => {
        if (newCollege.trim()) {
            setParentProfile(prev => ({
                ...prev,
                undergraduate_colleges: [...prev.undergraduate_colleges, newCollege.trim()]
            }));
            setNewCollege("");
        }
    };

    const removeCollege = (index) => {
        setParentProfile(prev => ({
            ...prev,
            undergraduate_colleges: prev.undergraduate_colleges.filter((_, i) => i !== index)
        }));
    };

    const addGradSchool = () => {
        if (newGradSchool.trim()) {
            setParentProfile(prev => ({
                ...prev,
                graduate_schools: [...prev.graduate_schools, newGradSchool.trim()]
            }));
            setNewGradSchool("");
        }
    };

    const removeGradSchool = (index) => {
        setParentProfile(prev => ({
            ...prev,
            graduate_schools: prev.graduate_schools.filter((_, i) => i !== index)
        }));
    };

    const toggleOrganization = (org) => {
        setParentProfile(prev => ({
            ...prev,
            professional_organizations: prev.professional_organizations.includes(org)
                ? prev.professional_organizations.filter(o => o !== org)
                : [...prev.professional_organizations, org]
        }));
    };

    const addCustomOrganization = () => {
        if (customOrg.trim()) {
            setParentProfile(prev => ({
                ...prev,
                professional_organizations: [...prev.professional_organizations, customOrg.trim()]
            }));
            setCustomOrg("");
        }
    };

    const toggleContactMethod = (method) => {
        setParentProfile(prev => ({
            ...prev,
            preferred_contact_methods: prev.preferred_contact_methods.includes(method)
                ? prev.preferred_contact_methods.filter(m => m !== method)
                : [...prev.preferred_contact_methods, method]
        }));
    };

    const sendInvites = async () => {
        try {
            const familyId = currentUser.family_id;
            
            // Send parent 2 invite if provided
            if (invites.parent_2.email) {
                await FamilyInvite.create({
                    family_id: familyId,
                    inviter_user_id: currentUser.id,
                    invite_email: invites.parent_2.email,
                    invite_phone: invites.parent_2.phone || "",
                    invite_role: "parent_2",
                    invite_code: `invite_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
                });
            }
            
            // Send student invites
            for (const student of invites.students) {
                if (student.email && student.first_name) {
                    await FamilyInvite.create({
                        family_id: familyId,
                        inviter_user_id: currentUser.id,
                        invite_email: student.email,
                        invite_role: "student",
                        invite_code: `invite_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
                    });
                }
            }
            
            setStep(3);
        } catch (error) {
            console.error("Error sending invites:", error);
        }
    };

    const addStudent = () => {
        setInvites(prev => ({
            ...prev,
            students: [...prev.students, { first_name: "", last_name: "", email: "", high_school_class: "" }]
        }));
    };

    const removeStudent = (index) => {
        setInvites(prev => ({
            ...prev,
            students: prev.students.filter((_, i) => i !== index)
        }));
    };

    const updateStudent = (index, field, value) => {
        setInvites(prev => ({
            ...prev,
            students: prev.students.map((student, i) => 
                i === index ? { ...student, [field]: value } : student
            )
        }));
    };

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to The Village! 🏘️</h1>
                <p className="text-gray-600">Let's set up your family profile to connect with our community</p>
            </div>

            {/* Progress Bar */}
            <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-medium text-gray-700">Setup Progress</span>
                        <span className="text-sm font-bold text-blue-600">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-3" />
                    <div className="flex justify-between mt-2 text-xs text-gray-500">
                        <span>Parent Profile</span>
                        <span>Family Invites</span>
                        <span>Complete</span>
                    </div>
                </CardContent>
            </Card>

            <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                    >
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <UserPlus className="w-5 h-5" />
                                    Step 1: Complete Your Parent Profile
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Basic Info */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>First Name *</Label>
                                        <Input
                                            value={parentProfile.first_name}
                                            onChange={(e) => setParentProfile(prev => ({...prev, first_name: e.target.value}))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Last Name *</Label>
                                        <Input
                                            value={parentProfile.last_name}
                                            onChange={(e) => setParentProfile(prev => ({...prev, last_name: e.target.value}))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email *</Label>
                                        <Input
                                            type="email"
                                            value={parentProfile.email}
                                            onChange={(e) => setParentProfile(prev => ({...prev, email: e.target.value}))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Phone</Label>
                                        <Input
                                            value={parentProfile.phone}
                                            onChange={(e) => setParentProfile(prev => ({...prev, phone: e.target.value}))}
                                        />
                                    </div>
                                </div>

                                {/* Professional Info */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Employer</Label>
                                        <Input
                                            value={parentProfile.employer}
                                            onChange={(e) => setParentProfile(prev => ({...prev, employer: e.target.value}))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Job Title</Label>
                                        <Input
                                            value={parentProfile.job_title}
                                            onChange={(e) => setParentProfile(prev => ({...prev, job_title: e.target.value}))}
                                        />
                                    </div>
                                </div>

                                {/* Education */}
                                <div className="space-y-4">
                                    <div>
                                        <Label>Undergraduate Colleges</Label>
                                        <div className="flex gap-2 mt-2">
                                            <Input
                                                value={newCollege}
                                                onChange={(e) => setNewCollege(e.target.value)}
                                                placeholder="Add a college"
                                                onKeyPress={(e) => e.key === 'Enter' && addCollege()}
                                            />
                                            <Button onClick={addCollege} type="button">Add</Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {parentProfile.undergraduate_colleges.map((college, index) => (
                                                <Badge 
                                                    key={index} 
                                                    variant="secondary" 
                                                    className="cursor-pointer"
                                                    onClick={() => removeCollege(index)}
                                                >
                                                    {college} ✕
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <Label>Graduate Schools</Label>
                                        <div className="flex gap-2 mt-2">
                                            <Input
                                                value={newGradSchool}
                                                onChange={(e) => setNewGradSchool(e.target.value)}
                                                placeholder="Add graduate school"
                                                onKeyPress={(e) => e.key === 'Enter' && addGradSchool()}
                                            />
                                            <Button onClick={addGradSchool} type="button">Add</Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {parentProfile.graduate_schools.map((school, index) => (
                                                <Badge 
                                                    key={index} 
                                                    variant="secondary"
                                                    className="cursor-pointer"
                                                    onClick={() => removeGradSchool(index)}
                                                >
                                                    {school} ✕
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Professional Organizations */}
                                <div className="space-y-4">
                                    <Label>Professional Organizations</Label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {PROFESSIONAL_ORGANIZATIONS.map((org) => (
                                            <div key={org} className="flex items-center space-x-2">
                                                <Checkbox
                                                    checked={parentProfile.professional_organizations.includes(org)}
                                                    onCheckedChange={() => toggleOrganization(org)}
                                                />
                                                <Label className="text-sm">{org}</Label>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <Input
                                            value={customOrg}
                                            onChange={(e) => setCustomOrg(e.target.value)}
                                            placeholder="Add custom organization"
                                            onKeyPress={(e) => e.key === 'Enter' && addCustomOrganization()}
                                        />
                                        <Button onClick={addCustomOrganization} type="button">Add</Button>
                                    </div>
                                </div>

                                {/* LinkedIn */}
                                <div className="space-y-2">
                                    <Label>LinkedIn URL</Label>
                                    <Input
                                        value={parentProfile.linkedin_url}
                                        onChange={(e) => setParentProfile(prev => ({...prev, linkedin_url: e.target.value}))}
                                        placeholder="https://linkedin.com/in/your-profile"
                                    />
                                </div>

                                {/* Strategic Insights Contribution */}
                                <div className="space-y-2">
                                    <Label>Strategic Insights Contribution</Label>
                                    <Textarea
                                        value={parentProfile.strategic_insights_contribution}
                                        onChange={(e) => setParentProfile(prev => ({...prev, strategic_insights_contribution: e.target.value}))}
                                        placeholder="What insights/resources can you share with The Village? e.g., 'I can help with essay writing or finding internships in finance.'"
                                        rows={3}
                                    />
                                </div>

                                {/* Contact Preferences */}
                                <div className="space-y-4">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            checked={parentProfile.willing_to_be_contacted}
                                            onCheckedChange={(checked) => setParentProfile(prev => ({...prev, willing_to_be_contacted: checked}))}
                                        />
                                        <Label>I'm willing to be contacted by other Village members</Label>
                                    </div>
                                    
                                    {parentProfile.willing_to_be_contacted && (
                                        <div>
                                            <Label>Preferred Contact Methods</Label>
                                            <div className="grid grid-cols-2 gap-2 mt-2">
                                                {[
                                                    { value: "phone", label: "Phone" },
                                                    { value: "text", label: "Text" },
                                                    { value: "email", label: "Email" },
                                                    { value: "app_chat", label: "App Chat" }
                                                ].map((method) => (
                                                    <div key={method.value} className="flex items-center space-x-2">
                                                        <Checkbox
                                                            checked={parentProfile.preferred_contact_methods.includes(method.value)}
                                                            onCheckedChange={() => toggleContactMethod(method.value)}
                                                        />
                                                        <Label className="text-sm">{method.label}</Label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-end">
                                    <Button 
                                        onClick={handleParentProfileSave}
                                        disabled={!parentProfile.first_name || !parentProfile.last_name || !parentProfile.email}
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        Next: Family Invites
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                    >
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Mail className="w-5 h-5" />
                                    Step 2: Invite Your Family (Optional)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Parent 2 Invite */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold">Invite Spouse/Partner</h3>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Email</Label>
                                            <Input
                                                type="email"
                                                value={invites.parent_2.email}
                                                onChange={(e) => setInvites(prev => ({
                                                    ...prev,
                                                    parent_2: { ...prev.parent_2, email: e.target.value }
                                                }))}
                                                placeholder="partner@email.com"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Phone (Optional)</Label>
                                            <Input
                                                value={invites.parent_2.phone}
                                                onChange={(e) => setInvites(prev => ({
                                                    ...prev,
                                                    parent_2: { ...prev.parent_2, phone: e.target.value }
                                                }))}
                                                placeholder="(555) 123-4567"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Students */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-semibold">Invite Students</h3>
                                        <Button onClick={addStudent} variant="outline" size="sm">
                                            <UserPlus className="w-4 h-4 mr-2" />
                                            Add Student
                                        </Button>
                                    </div>
                                    
                                    {invites.students.map((student, index) => (
                                        <div key={index} className="p-4 border rounded-lg space-y-4">
                                            <div className="flex justify-between items-center">
                                                <h4 className="font-medium">Student {index + 1}</h4>
                                                {invites.students.length > 1 && (
                                                    <Button 
                                                        onClick={() => removeStudent(index)}
                                                        variant="outline" 
                                                        size="sm"
                                                    >
                                                        Remove
                                                    </Button>
                                                )}
                                            </div>
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>First Name</Label>
                                                    <Input
                                                        value={student.first_name}
                                                        onChange={(e) => updateStudent(index, 'first_name', e.target.value)}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Last Name</Label>
                                                    <Input
                                                        value={student.last_name}
                                                        onChange={(e) => updateStudent(index, 'last_name', e.target.value)}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Email</Label>
                                                    <Input
                                                        type="email"
                                                        value={student.email}
                                                        onChange={(e) => updateStudent(index, 'email', e.target.value)}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>High School Class</Label>
                                                    <Select 
                                                        value={student.high_school_class}
                                                        onValueChange={(value) => updateStudent(index, 'high_school_class', value)}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select class year" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="2025">Class of 2025</SelectItem>
                                                            <SelectItem value="2026">Class of 2026</SelectItem>
                                                            <SelectItem value="2027">Class of 2027</SelectItem>
                                                            <SelectItem value="2028">Class of 2028</SelectItem>
                                                            <SelectItem value="2029">Class of 2029</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-between">
                                    <Button 
                                        onClick={() => setStep(1)} 
                                        variant="outline"
                                    >
                                        Back
                                    </Button>
                                    <Button 
                                        onClick={sendInvites}
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        Send Invites & Continue
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div
                        key="step3"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-blue-50">
                            <CardContent className="p-8 text-center">
                                <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Check className="w-10 h-10 text-white" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                    Welcome to The Village! 🎉
                                </h2>
                                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                                    Your family profile is complete! You can now connect with other families, 
                                    share insights, and support each other on the college journey.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button className="bg-blue-600 hover:bg-blue-700" asChild>
                                        <a href="/TheVillage">
                                            <Users className="w-4 h-4 mr-2" />
                                            Explore The Village
                                        </a>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <a href="/Dashboard">
                                            Go to Dashboard
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
