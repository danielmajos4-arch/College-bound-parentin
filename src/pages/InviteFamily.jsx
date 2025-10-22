
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Family } from "@/api/entities";
import { FamilyInvite } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, Users, Mail, Phone, Copy, Check } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function InviteFamily() {
    const [user, setUser] = useState(null);
    const [family, setFamily] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("spouse");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [copiedCode, setCopiedCode] = useState("");
    
    const [spouseForm, setSpouseForm] = useState({
        email: "",
        phone: "",
        message: "Hi! I'd love for you to join our family account on College Bound Parenting to help plan our child's college journey together."
    });
    
    const [studentForm, setStudentForm] = useState({
        email: "",
        phone: "",
        message: "Hi! I've set up a College Bound Parenting account to help with your college planning. Please join so we can work together!"
    });

    const navigate = useNavigate();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);
            
            if (userData.family_id) {
                const familyData = await Family.get(userData.family_id);
                setFamily(familyData);
            }
        } catch (error) {
            console.error("Error loading data:", error);
            setErrorMessage("Failed to load family information.");
        }
        setIsLoading(false);
    };

    const generateInviteCode = () => {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    };

    const handleInviteSubmit = async (role) => {
        const formData = role === "parent_2" ? spouseForm : studentForm;
        
        if (!formData.email) {
            setErrorMessage("Email address is required.");
            return;
        }

        setIsSubmitting(true);
        setErrorMessage("");
        
        try {
            const inviteCode = generateInviteCode();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

            await FamilyInvite.create({
                family_id: user.family_id,
                inviter_user_id: user.id,
                invite_email: formData.email,
                invite_phone: formData.phone,
                invite_role: role,
                invite_code: inviteCode,
                expires_at: expiresAt.toISOString()
            });

            setSuccessMessage(`Invitation sent successfully! Share the invite code: ${inviteCode}`);
            setCopiedCode(inviteCode);
            
            // Reset form
            if (role === "parent_2") {
                setSpouseForm({ email: "", phone: "", message: spouseForm.message });
            } else {
                setStudentForm({ email: "", phone: "", message: studentForm.message });
            }
            
        } catch (error) {
            console.error("Error sending invite:", error);
            setErrorMessage("Failed to send invitation. Please try again.");
        }
        
        setIsSubmitting(false);
    };

    const copyInviteCode = (code) => {
        navigator.clipboard.writeText(code);
        // Could add a toast notification here
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-xl flex items-center justify-center">
                    <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Invite Family Members</h1>
                    <p className="text-gray-600">Add your spouse and students to collaborate on college planning</p>
                </div>
            </div>

            {successMessage && (
                <Alert className="bg-green-50 border-green-200">
                    <Check className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                        {successMessage}
                        {copiedCode && (
                            <div className="mt-2 flex items-center gap-2">
                                <code className="bg-green-100 px-2 py-1 rounded text-sm">{copiedCode}</code>
                                <Button size="sm" variant="ghost" onClick={() => copyInviteCode(copiedCode)}>
                                    <Copy className="w-3 h-3" />
                                </Button>
                            </div>
                        )}
                    </AlertDescription>
                </Alert>
            )}

            {errorMessage && (
                <Alert variant="destructive">
                    <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
            )}

            <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="spouse" className="flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                <span>Invite Spouse/Partner</span>
                            </TabsTrigger>
                            <TabsTrigger value="student" className="flex items-center gap-2">
                                <UserPlus className="w-4 h-4" />
                                <span>Invite Student</span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="spouse" className="space-y-6 mt-6">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Invite Your Spouse or Partner</h3>
                                <p className="text-gray-600 text-sm mb-4">
                                    Add your spouse or partner so you can work together on your child's college planning.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="spouse-email">Email Address *</Label>
                                    <Input
                                        id="spouse-email"
                                        type="email"
                                        value={spouseForm.email}
                                        onChange={(e) => setSpouseForm({...spouseForm, email: e.target.value})}
                                        placeholder="spouse@example.com"
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="spouse-phone">Phone Number (Optional)</Label>
                                    <Input
                                        id="spouse-phone"
                                        type="tel"
                                        value={spouseForm.phone}
                                        onChange={(e) => setSpouseForm({...spouseForm, phone: e.target.value})}
                                        placeholder="(555) 123-4567"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="spouse-message">Personal Message</Label>
                                    <Textarea
                                        id="spouse-message"
                                        value={spouseForm.message}
                                        onChange={(e) => setSpouseForm({...spouseForm, message: e.target.value})}
                                        placeholder="Add a personal message to your invitation..."
                                        rows={3}
                                    />
                                </div>

                                <Button 
                                    onClick={() => handleInviteSubmit("parent_2")}
                                    disabled={isSubmitting || !spouseForm.email}
                                    className="w-full bg-purple-600 hover:bg-purple-700"
                                >
                                    {isSubmitting ? "Sending Invitation..." : "Send Invitation"}
                                </Button>
                            </div>
                        </TabsContent>

                        <TabsContent value="student" className="space-y-6 mt-6">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Invite Your Student</h3>
                                <p className="text-gray-600 text-sm mb-4">
                                    Add your child to the account so they can participate in their college planning.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="student-email">Student Email Address *</Label>
                                    <Input
                                        id="student-email"
                                        type="email"
                                        value={studentForm.email}
                                        onChange={(e) => setStudentForm({...studentForm, email: e.target.value})}
                                        placeholder="student@example.com"
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="student-phone">Student Phone Number (Optional)</Label>
                                    <Input
                                        id="student-phone"
                                        type="tel"
                                        value={studentForm.phone}
                                        onChange={(e) => setStudentForm({...studentForm, phone: e.target.value})}
                                        placeholder="(555) 123-4567"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="student-message">Personal Message</Label>
                                    <Textarea
                                        id="student-message"
                                        value={studentForm.message}
                                        onChange={(e) => setStudentForm({...studentForm, message: e.target.value})}
                                        placeholder="Add a personal message to your invitation..."
                                        rows={3}
                                    />
                                </div>

                                <Button 
                                    onClick={() => handleInviteSubmit("student")}
                                    disabled={isSubmitting || !studentForm.email}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                                >
                                    {isSubmitting ? "Sending Invitation..." : "Send Invitation"}
                                </Button>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <div className="text-center">
                <Button variant="outline" onClick={() => navigate(createPageUrl("Dashboard"))}>
                    Back to Dashboard
                </Button>
            </div>
        </div>
    );
}
