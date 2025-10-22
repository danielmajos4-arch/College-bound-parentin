import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Family } from '@/api/entities';
import { Student } from '@/api/entities';
import { Parent } from '@/api/entities';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Search,
    Users,
    UserPlus,
    GraduationCap,
    Loader2,
    AlertTriangle,
    CheckCircle2,
    RefreshCw,
    Sparkles,
    Edit,
    Trash2,
} from 'lucide-react';
import { toast } from 'sonner';

export default function FamilyStructureTab({ familyIdFromUrl }) {
    const [searchEmail, setSearchEmail] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    const [family, setFamily] = useState(null);
    const [primaryParent, setPrimaryParent] = useState(null);
    const [isCreatingFamily, setIsCreatingFamily] = useState(false);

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

    const [selectedStudentForRoadmap, setSelectedStudentForRoadmap] = useState(null);
    const [activeRoadmap, setActiveRoadmap] = useState(null);
    const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
    const [roadmapProgress, setRoadmapProgress] = useState('');

    const [consistencyReport, setConsistencyReport] = useState(null);

    useEffect(() => {
        if (familyIdFromUrl) {
            loadFamilyById(familyIdFromUrl);
        }
    }, [familyIdFromUrl]);

    useEffect(() => {
        if (selectedUser) {
            loadUserData();
        }
    }, [selectedUser]);

    useEffect(() => {
        if (selectedStudentForRoadmap) {
            loadActiveRoadmap();
        }
    }, [selectedStudentForRoadmap]);

    const loadFamilyById = async (familyId) => {
        try {
            const familyData = await Family.get(familyId);
            setFamily(familyData);

            if (familyData.primary_contact_parent_id) {
                const parentData = await Parent.get(familyData.primary_contact_parent_id);
                setPrimaryParent(parentData);

                if (parentData.user_id) {
                    const userData = await User.get(parentData.user_id);
                    setSelectedUser(userData);
                }
            }

            const studentsData = await Student.filter({ family_id: familyId });
            setStudents(studentsData || []);

            runConsistencyCheck();
        } catch (error) {
            console.error('Error loading family:', error);
            toast.error('Failed to load family data');
        }
    };

    const loadUserData = async () => {
        if (!selectedUser) return;
        
        try {
            if (selectedUser.family_id) {
                try {
                    const familyData = await Family.get(selectedUser.family_id);
                    setFamily(familyData);

                    if (familyData.primary_contact_parent_id) {
                        const parentData = await Parent.get(familyData.primary_contact_parent_id);
                        setPrimaryParent(parentData);
                    }

                    const studentsData = await Student.filter({ family_id: selectedUser.family_id });
                    setStudents(studentsData || []);
                } catch (error) {
                    console.log('Family record not found, clearing family_id');
                    setFamily(null);
                    setPrimaryParent(null);
                    setStudents([]);
                }
            } else {
                setFamily(null);
                setPrimaryParent(null);
                setStudents([]);
            }

            runConsistencyCheck();
        } catch (error) {
            console.error('Error loading user data:', error);
            toast.error('Failed to load user data');
        }
    };

    const loadActiveRoadmap = async () => {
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
    };

    const runConsistencyCheck = () => {
        const checks = [];

        if (selectedUser) {
            checks.push({
                label: 'User has valid role',
                passed: selectedUser.user_role === 'Parent' || selectedUser.user_role === 'Admin',
                value: selectedUser.user_role || 'None'
            });

            checks.push({
                label: 'User has family_id',
                passed: !!selectedUser.family_id,
                value: selectedUser.family_id || 'None'
            });
        }

        if (family) {
            checks.push({
                label: 'Family has primary contact',
                passed: !!family.primary_contact_parent_id,
                value: family.primary_contact_parent_id || 'None'
            });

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

    const createFamily = async () => {
        if (!selectedUser) return;

        setIsCreatingFamily(true);
        try {
            let parent;
            const existingParents = await Parent.filter({ user_id: selectedUser.id });
            if (existingParents.length > 0) {
                parent = existingParents[0];
            } else {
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

            const newFamily = await Family.create({
                family_name: `${parent.last_name || 'Family'} Family`,
                primary_contact_parent_id: parent.id,
                student_ids: [],
                setup_percentage: 30,
                onboarding_completed: false
            });

            await User.update(selectedUser.id, {
                family_id: newFamily.id,
                user_role: 'Parent'
            });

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

        toast.error('Roadmap generation from this page is not yet implemented. Please use the main roadmap interface.');
        return;
    };

    const fixLinks = async () => {
        if (!selectedUser || !family) {
            toast.error('No user or family selected');
            return;
        }

        try {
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

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="w-5 h-5" />
                        Search User or Family
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <Input
                                placeholder="Enter user email or family ID..."
                                value={searchEmail}
                                onChange={(e) => setSearchEmail(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && searchUser()}
                            />
                        </div>
                        <Button onClick={searchUser} disabled={isSearching}>
                            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                            Search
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

                    {family && (
                        <>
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
                        {/* ... keep existing code (student form fields) ... */}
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
                                    value={studentForm.psat}
                                    onChange={(e) => setStudentForm({...studentForm, psat: e.target.value})}
                                />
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