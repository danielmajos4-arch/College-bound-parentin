
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Parent } from '@/api/entities';
import { Family } from '@/api/entities';
import { Student } from '@/api/entities';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Search,
    Users,
    UserPlus,
    GraduationCap,
    Shield,
    CheckCircle2,
    AlertTriangle,
    Loader2,
    RefreshCw,
    Sparkles,
    Edit,
    Trash2,
    Eye,
} from 'lucide-react';
import { toast } from 'sonner';

// System prompts for roadmap generation
const SYSTEM_PROMPT = `You are a senior college admissions strategist and curriculum designer. Your job is to produce a *personalized, accurate, actionable* college‑prep roadmap for a single student, returned as **valid JSON only**.

Non‑negotiables:
1) Output **JSON only** that validates against the provided schema.
2) Do not invent specific facts (e.g., GPA, scores, costs) not present in the input. If unknown, omit or set to null.
3) Be specific and actionable, but **source‑agnostic**: offer tactics ("register for a spring SAT sitting") rather than unverifiable claims.
4) Optimize for the student's **grade level, intended majors, goals, and timeline**.
5) Use concise parent‑ and student‑friendly language.
6) Every task needs a stable \`task_id\` (UUIDv4), a \`stage_key\`, and, when appropriate, an ISO \`due_date\`.
7) Never include explanations, Markdown, or prose outside the JSON object.`;

const RESPONSE_SCHEMA = {
    type: "object",
    required: ["summary", "stages", "tasks"],
    properties: {
        summary: { type: "string" },
        stages: {
            type: "object",
            required: ["middle", "hs", "ug_admissions", "ug_success", "grad_admissions", "grad_success", "career"],
            properties: {
                middle: { type: "object", properties: { passions_parent: { type: "string" }, passions_student: { type: "string" } } },
                hs: { type: "object", properties: { courses_parent: { type: "string" }, courses_student: { type: "string" } } },
                ug_admissions: { type: "object", properties: { college_list_parent: { type: "string" }, essays_parent: { type: "string" } } },
                ug_success: { type: "object", properties: { transition_parent: { type: "string" } } },
                grad_admissions: { type: "object", properties: { prereqs_parent: { type: "string" } } },
                grad_success: { type: "object", properties: { transition_parent: { type: "string" } } },
                career: { type: "object", properties: { accomplished: { type: "string" } } }
            }
        },
        tasks: {
            type: "array",
            items: {
                type: "object",
                required: ["task_id", "title", "stage_key", "assignee"],
                properties: {
                    task_id: { type: "string" },
                    title: { type: "string" },
                    stage_key: { type: "string" },
                    assignee: { type: "string", enum: ["parent", "student", "both"] },
                    description: { type: "string" },
                    due_date: { type: "string", format: "date" },
                    priority: { type: "string", enum: ["Low", "Med", "High"] },
                    tags: { type: "array", items: { type: "string" } },
                    timeline: { type: "object", properties: { granularity: { type: "string" }, label: { type: "string" } } }
                }
            }
        },
        metadata: { type: "object" }
    }
};

export default function ManualUserManagement() {
    const [currentAdmin, setCurrentAdmin] = useState(null);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    // User Search
    const [searchEmail, setSearchEmail] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    // Family & Parent
    const [family, setFamily] = useState(null);
    const [primaryParent, setPrimaryParent] = useState(null);
    const [isCreatingFamily, setIsCreatingFamily] = useState(false);

    // Students
    const [students, setStudents] = useState([]);
    const [isStudentDialogOpen, setIsStudentDialogOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [studentForm, setStudentForm] = useState({
        first_name: '',
        last_name: '',
        high_school_class_year: new Date().getFullYear() + 4,
        gpa: '',
        gpa_weighted: '',
        intended_majors: '',
        career_goal: '',
        zip_code: '',
        sat: '',
        act: '',
        psat: ''
    });

    // Roadmap
    const [selectedStudentForRoadmap, setSelectedStudentForRoadmap] = useState(null);
    const [activeRoadmap, setActiveRoadmap] = useState(null);
    const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
    const [roadmapProgress, setRoadmapProgress] = useState('');

    // Consistency
    const [consistencyReport, setConsistencyReport] = useState(null);

    const runConsistencyCheck = useCallback(() => {
        const checks = [];

        // Check 1: User has valid role
        if (selectedUser) {
            checks.push({
                label: 'User has valid role',
                passed: selectedUser.user_role === 'Parent' || selectedUser.user_role === 'Admin',
                value: selectedUser.user_role || 'None'
            });

            // Check 2: User has family_id
            checks.push({
                label: 'User has family_id',
                passed: !!selectedUser.family_id,
                value: selectedUser.family_id || 'None'
            });
        }

        // Check 3: Family has primary contact
        if (family) {
            checks.push({
                label: 'Family has primary contact',
                passed: !!family.primary_contact_parent_id,
                value: family.primary_contact_parent_id || 'None'
            });

            // Check 4: Students match
            const familyStudentIds = family.student_ids || [];
            const actualStudentIds = students.map(s => s.id);
            const match = familyStudentIds.length === actualStudentIds.length &&
                familyStudentIds.every(id => actualStudentIds.includes(id));

            checks.push({
                label: 'Family student_ids matches actual students',
                passed: match,
                value: `Family: ${familyStudentIds.length}, Actual: ${actualStudentIds.length}`
            });
        }

        setConsistencyReport(checks);
    }, [selectedUser, family, students]);

    const loadUserData = useCallback(async () => {
        if (!selectedUser) return;
        
        try {
            // Load family if exists
            if (selectedUser.family_id) {
                const familyData = await Family.get(selectedUser.family_id);
                setFamily(familyData);

                // Load primary parent
                if (familyData.primary_contact_parent_id) {
                    const parentData = await Parent.get(familyData.primary_contact_parent_id);
                    setPrimaryParent(parentData);
                }

                // Load students
                const studentsData = await Student.filter({ family_id: selectedUser.family_id });
                setStudents(studentsData || []);
            } else {
                setFamily(null);
                setPrimaryParent(null);
                setStudents([]);
            }

            // Run consistency check
            runConsistencyCheck();
        } catch (error) {
            console.error('Error loading user data:', error);
            toast.error('Failed to load user data');
        }
    }, [selectedUser, runConsistencyCheck, setFamily, setPrimaryParent, setStudents]);

    const loadActiveRoadmap = useCallback(async () => {
        if (!selectedStudentForRoadmap) return;

        try {
            const plans = await RoadmapPlan.filter({
                student_id: selectedStudentForRoadmap,
                status: 'Active'
            }, '-generated_at', 1);

            setActiveRoadmap(plans.length > 0 ? plans[0] : null);
        } catch (error) {
            console.error('Error loading active roadmap:', error);
        }
    }, [selectedStudentForRoadmap, setActiveRoadmap]);

    useEffect(() => {
        checkAdminAuth();
    }, []);

    useEffect(() => {
        if (selectedUser) {
            loadUserData();
        }
    }, [selectedUser, loadUserData]);

    useEffect(() => {
        if (selectedStudentForRoadmap) {
            loadActiveRoadmap();
        }
    }, [selectedStudentForRoadmap, loadActiveRoadmap]);

    const checkAdminAuth = async () => {
        setIsLoadingAuth(true);
        try {
            const admin = await User.me();
            if (admin.role !== 'admin') {
                toast.error('Unauthorized: Admin access required');
                window.location.href = '/Dashboard';
                return;
            }
            setCurrentAdmin(admin);
        } catch (error) {
            console.error('Auth error:', error);
            toast.error('Authentication failed');
            window.location.href = '/Dashboard';
        }
        setIsLoadingAuth(false);
    };

    const searchUser = async () => {
        if (!searchEmail.trim()) {
            toast.error('Please enter an email address');
            return;
        }

        setIsSearching(true);
        try {
            const users = await User.filter({ email: searchEmail.trim() });
            if (users.length > 0) {
                setSelectedUser(users[0]);
                toast.success('User found');
            } else {
                toast.error('User not found');
                setSelectedUser(null);
            }
        } catch (error) {
            console.error('Error searching user:', error);
            toast.error('Search failed');
        }
        setIsSearching(false);
    };

    const createUser = async () => {
        if (!searchEmail.trim()) {
            toast.error('Please enter an email address');
            return;
        }

        setIsSearching(true);
        try {
            // Note: In a real implementation, you'd need a proper user creation flow
            // For now, we'll show a message
            toast.error('User creation requires proper authentication flow. Please ask the user to sign up first.');
        } catch (error) {
            console.error('Error creating user:', error);
            toast.error('User creation failed');
        }
        setIsSearching(false);
    };

    const createFamily = async () => {
        if (!selectedUser) return;

        setIsCreatingFamily(true);
        try {
            // Create or get parent record
            let parent;
            const existingParents = await Parent.filter({ user_id: selectedUser.id });
            if (existingParents.length > 0) {
                parent = existingParents[0];
            } else {
                // Extract first and last name from full_name
                const nameParts = (selectedUser.full_name || '').split(' ');
                const firstName = nameParts[0] || '';
                const lastName = nameParts.slice(1).join(' ') || '';

                parent = await Parent.create({
                    user_id: selectedUser.id,
                    first_name: firstName,
                    last_name: lastName,
                    email: selectedUser.email,
                    phone: selectedUser.phone || '',
                });
            }

            // Create family
            const newFamily = await Family.create({
                family_name: `${parent.last_name || 'Family'} Family`,
                primary_contact_parent_id: parent.id,
                student_ids: [],
                setup_percentage: 30,
                onboarding_completed: false
            });

            // Update user
            await User.update(selectedUser.id, {
                family_id: newFamily.id,
                user_role: 'Parent'
            });

            // Reload user data
            const updatedUser = await User.get(selectedUser.id);
            setSelectedUser(updatedUser);
            
            toast.success('Family created successfully');
            await loadUserData();
        } catch (error) {
            console.error('Error creating family:', error);
            toast.error('Failed to create family');
        }
        setIsCreatingFamily(false);
    };

    const openStudentDialog = (student = null) => {
        if (student) {
            setEditingStudent(student);
            setStudentForm({
                first_name: student.first_name || '',
                last_name: student.last_name || '',
                high_school_class_year: student.high_school_class_year || new Date().getFullYear() + 4,
                gpa: student.gpa || '',
                gpa_weighted: student.gpa_weighted || '',
                intended_majors: Array.isArray(student.intended_majors) ? student.intended_majors.join(', ') : '',
                career_goal: student.career_goal || '',
                zip_code: student.zip_code || '',
                sat: student.sat || '',
                act: student.act || '',
                psat: student.psat || ''
            });
        } else {
            setEditingStudent(null);
            setStudentForm({
                first_name: '',
                last_name: '',
                high_school_class_year: new Date().getFullYear() + 4,
                gpa: '',
                gpa_weighted: '',
                intended_majors: '',
                career_goal: '',
                zip_code: '',
                sat: '',
                act: '',
                psat: ''
            });
        }
        setIsStudentDialogOpen(true);
    };

    const saveStudent = async () => {
        if (!family) {
            toast.error('No family found. Please create a family first.');
            return;
        }

        if (!studentForm.first_name.trim() || !studentForm.last_name.trim()) {
            toast.error('First and last name are required');
            return;
        }

        try {
            const studentData = {
                family_id: family.id,
                first_name: studentForm.first_name.trim(),
                last_name: studentForm.last_name.trim(),
                high_school_class_year: parseInt(studentForm.high_school_class_year),
                gpa: studentForm.gpa ? parseFloat(studentForm.gpa) : null,
                gpa_weighted: studentForm.gpa_weighted ? parseFloat(studentForm.gpa_weighted) : null,
                intended_majors: studentForm.intended_majors 
                    ? studentForm.intended_majors.split(',').map(m => m.trim()).filter(Boolean)
                    : [],
                career_goal: studentForm.career_goal.trim() || '',
                zip_code: studentForm.zip_code.trim() || '',
                sat: studentForm.sat ? parseInt(studentForm.sat) : null,
                act: studentForm.act ? parseInt(studentForm.act) : null,
                psat: studentForm.psat ? parseInt(studentForm.psat) : null,
                status: 'Pre-College'
            };

            let savedStudent;
            if (editingStudent) {
                savedStudent = await Student.update(editingStudent.id, studentData);
                toast.success('Student updated successfully');
            } else {
                savedStudent = await Student.create(studentData);
                
                // Update family's student_ids
                const currentStudentIds = family.student_ids || [];
                if (!currentStudentIds.includes(savedStudent.id)) {
                    await Family.update(family.id, {
                        student_ids: [...currentStudentIds, savedStudent.id]
                    });
                }
                
                toast.success('Student created successfully');
            }

            setIsStudentDialogOpen(false);
            await loadUserData();
        } catch (error) {
            console.error('Error saving student:', error);
            toast.error('Failed to save student');
        }
    };

    const generateRoadmap = async () => {
        if (!selectedStudentForRoadmap) {
            toast.error('Please select a student');
            return;
        }

        const student = students.find(s => s.id === selectedStudentForRoadmap);
        if (!student) return;

        setIsGeneratingRoadmap(true);
        setRoadmapProgress('Analyzing student profile...');

        try {
            // Build prompt
            const careerGoal = student.career_goal || 'unspecified';
            const requiresGradSchool = /doctor|physician|lawyer|attorney|professor|scientist|phd|researcher/i.test(careerGoal);

            const userPrompt = `Build a complete college‑prep roadmap for the following student. Follow the schema and rules provided earlier. Return JSON only.

Student Profile:
- Name: ${student.first_name} ${student.last_name}
- Class Year: ${student.high_school_class_year}
- GPA: ${student.gpa || 'unknown'}
- SAT: ${student.sat || 'unknown'} | ACT: ${student.act || 'unknown'}
- Intended Majors: ${Array.isArray(student.intended_majors) ? student.intended_majors.join(', ') : 'unspecified'}
- Career Goal: ${careerGoal}
- Zip Code: ${student.zip_code || 'n/a'}

Output Requirements:
- Provide paired guidance for each stage.
- Produce ${requiresGradSchool ? '65-90' : '50-70'} tasks with timeline buckets.
- Keep language specific and supportive.`;

            setRoadmapProgress('Generating comprehensive roadmap...');

            const response = await InvokeLLM({
                prompt: `${SYSTEM_PROMPT}\n\n${userPrompt}`,
                response_json_schema: RESPONSE_SCHEMA
            });

            setRoadmapProgress('Saving roadmap...');

            // Archive old plans
            const oldPlans = await RoadmapPlan.filter({
                student_id: selectedStudentForRoadmap,
                status: 'Active'
            });

            for (const oldPlan of oldPlans) {
                await RoadmapPlan.update(oldPlan.id, { status: 'Archived' });
            }

            // Create new plan
            const newPlan = await RoadmapPlan.create({
                student_id: selectedStudentForRoadmap,
                status: 'Active',
                generated_at: new Date().toISOString(),
                summary: response.summary,
                plan_json: JSON.stringify(response),
                class_year: student.high_school_class_year,
                zip_code: student.zip_code || '',
                major_interests: Array.isArray(student.intended_majors) ? student.intended_majors : []
            });

            setRoadmapProgress('Creating timeline tasks...');

            // Create timeline tasks
            let tasksCreated = 0;
            if (Array.isArray(response.tasks)) {
                for (const task of response.tasks) {
                    try {
                        await TimelineTask.create({
                            roadmap_plan_id: newPlan.id,
                            student_id: selectedStudentForRoadmap,
                            task_id: task.task_id,
                            title: task.title,
                            stage_key: task.stage_key,
                            assignee: task.assignee,
                            description: task.description || '',
                            due_date: task.due_date || null,
                            priority: task.priority || 'Med',
                            tags: task.tags || [],
                            timeline: task.timeline?.label || '',
                            timeline_granularity: task.timeline?.granularity || 'none'
                        });
                        tasksCreated++;
                    } catch (error) {
                        console.error('Error creating task:', task.task_id, error);
                    }
                }
            }

            setActiveRoadmap(newPlan);
            toast.success(`Roadmap generated! ${tasksCreated} tasks created.`);
            setRoadmapProgress('');

            // Log analytics
            console.log('admin_roadmap_generated', {
                student_id: selectedStudentForRoadmap,
                plan_id: newPlan.id,
                tasks_created: tasksCreated,
                admin_id: currentAdmin.id
            });

        } catch (error) {
            console.error('Error generating roadmap:', error);
            toast.error('Failed to generate roadmap: ' + (error.message || 'Unknown error'));
            setRoadmapProgress('');
        }

        setIsGeneratingRoadmap(false);
    };

    const fixLinks = async () => {
        if (!selectedUser || !family) {
            toast.error('No user or family selected');
            return;
        }

        try {
            // Rebuild student_ids array
            const actualStudents = await Student.filter({ family_id: family.id });
            const actualStudentIds = actualStudents.map(s => s.id);

            await Family.update(family.id, {
                student_ids: actualStudentIds
            });

            toast.success('Links fixed successfully');
            await loadUserData();
        } catch (error) {
            console.error('Error fixing links:', error);
            toast.error('Failed to fix links');
        }
    };

    if (isLoadingAuth) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Manual User Management</h1>
                        <p className="text-gray-600">Admin Console: Create families, add students, generate roadmaps</p>
                    </div>
                </div>
            </div>

            {/* A) User Search */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="w-5 h-5" />
                        Search / Select User
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <Input
                                placeholder="Enter user email..."
                                value={searchEmail}
                                onChange={(e) => setSearchEmail(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && searchUser()}
                            />
                        </div>
                        <Button onClick={searchUser} disabled={isSearching}>
                            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                            Search
                        </Button>
                        <Button variant="outline" onClick={createUser} disabled={isSearching}>
                            <UserPlus className="w-4 h-4 mr-2" />
                            Create User
                        </Button>
                    </div>

                    {selectedUser && (
                        <Alert>
                            <Users className="h-4 w-4" />
                            <AlertTitle>Selected User</AlertTitle>
                            <AlertDescription>
                                <strong>{selectedUser.full_name}</strong> ({selectedUser.email})
                                <br />
                                Role: <Badge variant="outline">{selectedUser.user_role || 'None'}</Badge>
                                {selectedUser.family_id && (
                                    <> | Family ID: <Badge variant="outline">{selectedUser.family_id}</Badge></>
                                )}
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>

            {selectedUser && (
                <>
                    {/* B) Parent & Family Setup */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="w-5 h-5" />
                                Parent & Family Setup
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {!family ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-600 mb-4">This user has no family record.</p>
                                    <Button onClick={createFamily} disabled={isCreatingFamily}>
                                        {isCreatingFamily ? (
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        ) : (
                                            <Users className="w-4 h-4 mr-2" />
                                        )}
                                        Create Family for this Parent
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                                        <div>
                                            <p className="font-semibold text-gray-900">{family.family_name}</p>
                                            <p className="text-sm text-gray-600">
                                                Created: {new Date(family.created_date).toLocaleDateString()}
                                            </p>
                                            {primaryParent && (
                                                <p className="text-sm text-gray-600">
                                                    Primary Contact: {primaryParent.first_name} {primaryParent.last_name}
                                                </p>
                                            )}
                                        </div>
                                        <Badge variant="outline" className="bg-white">
                                            {students.length} {students.length === 1 ? 'Student' : 'Students'}
                                        </Badge>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* C) Student Profiles */}
                    {family && (
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <GraduationCap className="w-5 h-5" />
                                        Student Profiles
                                    </CardTitle>
                                    <Button onClick={() => openStudentDialog()} size="sm">
                                        <UserPlus className="w-4 h-4 mr-2" />
                                        Add Student
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {students.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        No students yet. Click "Add Student" to get started.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {students.map((student) => (
                                            <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                                                <div className="flex-1">
                                                    <p className="font-semibold text-gray-900">
                                                        {student.first_name} {student.last_name}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2 mt-1">
                                                        <Badge variant="outline">Class of {student.high_school_class_year}</Badge>
                                                        {student.gpa && <Badge variant="outline">GPA: {student.gpa}</Badge>}
                                                        {student.intended_majors && student.intended_majors.length > 0 && (
                                                            <Badge variant="outline">{student.intended_majors[0]}</Badge>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openStudentDialog(student)}
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* D) Roadmap AI Generator */}
                    {students.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5" />
                                    Roadmap AI Generator
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label htmlFor="student-select">Select Student</Label>
                                    <Select
                                        value={selectedStudentForRoadmap || ''}
                                        onValueChange={setSelectedStudentForRoadmap}
                                    >
                                        <SelectTrigger id="student-select">
                                            <SelectValue placeholder="Choose a student..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {students.map((student) => (
                                                <SelectItem key={student.id} value={student.id}>
                                                    {student.first_name} {student.last_name} (Class of {student.high_school_class_year})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {activeRoadmap && (
                                    <Alert>
                                        <CheckCircle2 className="h-4 w-4" />
                                        <AlertTitle>Active Roadmap Found</AlertTitle>
                                        <AlertDescription>
                                            Generated: {new Date(activeRoadmap.generated_at).toLocaleDateString()}
                                            <br />
                                            {activeRoadmap.summary}
                                        </AlertDescription>
                                    </Alert>
                                )}

                                <Button
                                    onClick={generateRoadmap}
                                    disabled={!selectedStudentForRoadmap || isGeneratingRoadmap}
                                    className="w-full"
                                    size="lg"
                                >
                                    {isGeneratingRoadmap ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                            {roadmapProgress}
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-5 h-5 mr-2" />
                                            Generate Roadmap
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {/* E) Consistency Checks */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <RefreshCw className="w-5 h-5" />
                                    Consistency Checks
                                </CardTitle>
                                <Button variant="outline" size="sm" onClick={runConsistencyCheck}>
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Refresh
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {consistencyReport && consistencyReport.map((check, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                                    <div className="flex items-center gap-3">
                                        {check.passed ? (
                                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                                        ) : (
                                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                                        )}
                                        <span className="font-medium">{check.label}</span>
                                    </div>
                                    <span className="text-sm text-gray-600">{check.value}</span>
                                </div>
                            ))}

                            {family && (
                                <Button variant="outline" onClick={fixLinks} className="w-full mt-4">
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Fix Links (Rebuild student_ids)
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}

            {/* Student Dialog */}
            <Dialog open={isStudentDialogOpen} onOpenChange={setIsStudentDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingStudent ? 'Edit Student' : 'Add Student'}
                        </DialogTitle>
                        <DialogDescription>
                            Enter student information. All fields marked with * are required.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="first_name">First Name *</Label>
                                <Input
                                    id="first_name"
                                    value={studentForm.first_name}
                                    onChange={(e) => setStudentForm({...studentForm, first_name: e.target.value})}
                                />
                            </div>
                            <div>
                                <Label htmlFor="last_name">Last Name *</Label>
                                <Input
                                    id="last_name"
                                    value={studentForm.last_name}
                                    onChange={(e) => setStudentForm({...studentForm, last_name: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="class_year">High School Class Year *</Label>
                                <Input
                                    id="class_year"
                                    type="number"
                                    value={studentForm.high_school_class_year}
                                    onChange={(e) => setStudentForm({...studentForm, high_school_class_year: e.target.value})}
                                />
                            </div>
                            <div>
                                <Label htmlFor="zip_code">Zip Code</Label>
                                <Input
                                    id="zip_code"
                                    value={studentForm.zip_code}
                                    onChange={(e) => setStudentForm({...studentForm, zip_code: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="gpa">GPA (Unweighted)</Label>
                                <Input
                                    id="gpa"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="4"
                                    value={studentForm.gpa}
                                    onChange={(e) => setStudentForm({...studentForm, gpa: e.target.value})}
                                />
                                <p className="text-xs text-gray-500 mt-1">Typically 4.0 scale</p>
                            </div>
                            <div>
                                <Label htmlFor="gpa_weighted">GPA (Weighted)</Label>
                                <Input
                                    id="gpa_weighted"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="6"
                                    value={studentForm.gpa_weighted}
                                    onChange={(e) => setStudentForm({...studentForm, gpa_weighted: e.target.value})}
                                />
                                <p className="text-xs text-gray-500 mt-1">Can exceed 4.0 with AP/IB/Honors</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="psat">PSAT Score</Label>
                                <Input
                                    id="psat"
                                    type="number"
                                    min="320"
                                    max="1520"
                                    step="10"
                                    value={studentForm.psat}
                                    onChange={(e) => setStudentForm({...studentForm, psat: e.target.value})}
                                />
                                <p className="text-xs text-gray-500 mt-1">320-1520</p>
                            </div>
                            <div>
                                <Label htmlFor="sat">SAT Score</Label>
                                <Input
                                    id="sat"
                                    type="number"
                                    min="400"
                                    max="1600"
                                    value={studentForm.sat}
                                    onChange={(e) => setStudentForm({...studentForm, sat: e.target.value})}
                                />
                                <p className="text-xs text-gray-500 mt-1">400-1600</p>
                            </div>
                            <div>
                                <Label htmlFor="act">ACT Score</Label>
                                <Input
                                    id="act"
                                    type="number"
                                    min="1"
                                    max="36"
                                    value={studentForm.act}
                                    onChange={(e) => setStudentForm({...studentForm, act: e.target.value})}
                                />
                                <p className="text-xs text-gray-500 mt-1">1-36</p>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="majors">Intended Majors (comma-separated)</Label>
                            <Input
                                id="majors"
                                placeholder="e.g., Computer Science, Biology, Business"
                                value={studentForm.intended_majors}
                                onChange={(e) => setStudentForm({...studentForm, intended_majors: e.target.value})}
                            />
                        </div>

                        <div>
                            <Label htmlFor="career_goal">Career Goal or Aspiration</Label>
                            <Textarea
                                id="career_goal"
                                placeholder="What does this student want to be when they grow up?"
                                value={studentForm.career_goal}
                                onChange={(e) => setStudentForm({...studentForm, career_goal: e.target.value})}
                                rows={3}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsStudentDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={saveStudent}>
                            {editingStudent ? 'Update Student' : 'Create Student'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
