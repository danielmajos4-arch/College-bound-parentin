
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { Family } from '@/api/entities';
import { Sparkles, Users, UserPlus, GraduationCap, AlertCircle, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils'; // Assuming 'cn' utility is available here, commonly used with shadcn/ui

export default function WelcomeCard({ user, onStudentChange }) {
    const [students, setStudents] = useState([]);
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [familyName, setFamilyName] = useState('');
    const [error, setError] = useState(null);

    const loadStudents = useCallback(async () => {
        if (!user) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);
        
        try {
            // Try to load family name if family_id exists
            if (user.family_id) {
                try {
                    const family = await Family.get(user.family_id);
                    setFamilyName(family?.family_name || '');
                } catch (familyError) {
                    // Silently handle family not found - don't log or throw
                    const is404 = familyError.response?.status === 404 || 
                                  familyError.message?.includes('not found') ||
                                  familyError.message?.includes('Entity Family with ID');
                    
                    if (is404) {
                        // Clear invalid family_id silently
                        try {
                            await User.update(user.id, { family_id: null });
                        } catch (updateError) {
                            // Silently fail - not critical
                        }
                    }
                    // Continue without family name
                }

                // Try to load students
                try {
                    const familyStudents = await Student.filter({ family_id: user.family_id });
                    setStudents(familyStudents || []);
                    
                    if (familyStudents && familyStudents.length > 0 && !selectedStudentId) {
                        const firstStudentId = familyStudents[0].id;
                        setSelectedStudentId(firstStudentId);
                        if (onStudentChange) {
                            onStudentChange(familyStudents[0]);
                        }
                    }
                } catch (studentError) {
                    // Silently handle - just use empty array
                    setStudents([]);
                }
            }
        } catch (error) {
            // Only set error for unexpected issues
            console.error('Unexpected error in loadStudents:', error);
            setError('Unable to load family information. Please try refreshing the page.');
        }
        
        setIsLoading(false);
    }, [user?.id, user?.family_id, selectedStudentId, onStudentChange]);

    useEffect(() => {
        loadStudents();
    }, [loadStudents]);

    const handleStudentChange = (studentId) => {
        setSelectedStudentId(studentId);
        const student = students.find(s => s.id === studentId);
        if (onStudentChange && student) {
            onStudentChange(student);
        }
    };

    const selectedStudent = students.find(s => s.id === selectedStudentId);

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    const getDisplayName = () => {
        if (familyName) {
            return familyName;
        }
        if (user?.first_name) {
            return user.first_name;
        }
        return 'there';
    };

    const getGradeLevel = (classYear) => {
        if (!classYear) return null;
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        const academicYear = currentMonth >= 6 ? currentYear + 1 : currentYear;
        const grade = 12 - (classYear - academicYear);
        
        if (grade <= 8) return 'Middle School';
        if (grade === 9) return '9th Grade';
        if (grade === 10) return '10th Grade';
        if (grade === 11) return '11th Grade';
        if (grade === 12) return '12th Grade';
        if (grade > 12) return 'College';
        return null;
    };

    const getStudentInitial = (student) => {
        if (!student) return 'S';
        
        const firstName = student.first_name;
        
        if (firstName && typeof firstName === 'string' && firstName.length > 0) {
            return firstName[0].toUpperCase();
        }
        
        return 'S';
    };

    const isParent = user?.user_role === 'Parent';
    const hasStudents = students.length > 0;
    const isPremium = user?.membership_level === 'premium' || user?.role === 'admin';

    if (error) {
        return (
            <Card className="bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-xl border-0 rounded-brand-lg overflow-hidden">
                <CardContent className="p-8">
                    <Alert className="bg-white/20 border-white/30">
                        <AlertCircle className="h-4 w-4 text-white" />
                        <AlertDescription className="text-white">
                            {error}
                        </AlertDescription>
                    </Alert>
                    <div className="mt-4">
                        <Button 
                            onClick={() => window.location.reload()} 
                            variant="secondary"
                            className="bg-white text-blue-600 hover:bg-blue-50"
                        >
                            Refresh Page
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className={cn(
            "text-white shadow-xl border-0 rounded-brand-lg overflow-hidden",
            isPremium 
                ? "bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" 
                : "bg-gradient-to-r from-blue-600 to-teal-500"
        )}>
            <CardContent className="p-8">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                {isPremium ? (
                                    <Crown className="w-6 h-6 animate-pulse" />
                                ) : (
                                    <Sparkles className="w-6 h-6" />
                                )}
                                <h1 className="text-3xl font-bold">
                                    {getGreeting()}, {getDisplayName()}!
                                </h1>
                                {isPremium && (
                                    <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                                        <Crown className="w-4 h-4" />
                                        <span className="text-sm font-bold">Premium Member</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div className="flex-1">
                            {isParent && hasStudents && selectedStudent && (
                                <div className="space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                        <span className="text-blue-100 font-medium">Viewing roadmap for:</span>
                                        <div className="flex items-center gap-2">
                                            <Select value={selectedStudentId} onValueChange={handleStudentChange}>
                                                <SelectTrigger className="w-auto min-w-[200px] bg-white/20 border-white/30 text-white hover:bg-white/30 transition-colors">
                                                    <SelectValue>
                                                        <div className="flex items-center gap-2">
                                                            <Users className="w-4 h-4" />
                                                            <span className="font-semibold">
                                                                {selectedStudent.first_name} {selectedStudent.last_name}
                                                            </span>
                                                        </div>
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {students.map((student) => (
                                                        <SelectItem key={student.id} value={student.id}>
                                                            <div className="flex items-center gap-3 py-1">
                                                                {student.photo_url ? (
                                                                    <img 
                                                                        src={student.photo_url} 
                                                                        alt={student.first_name || 'Student'}
                                                                        className="w-6 h-6 rounded-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                                                                        <span className="text-blue-600 text-xs font-bold">
                                                                            {getStudentInitial(student)}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                                <div>
                                                                    <span className="font-medium">
                                                                        {student.first_name} {student.last_name}
                                                                    </span>
                                                                    {student.high_school_class_year && (
                                                                        <span className="text-xs text-gray-500 ml-2">
                                                                            ({getGradeLevel(student.high_school_class_year)})
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            
                                            {students.length > 0 && (
                                                <Button
                                                    asChild
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-white hover:bg-white/20"
                                                >
                                                    <Link to={createPageUrl('StudentIntakeForm')}>
                                                        <UserPlus className="w-4 h-4 mr-2" />
                                                        Add Another
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {selectedStudent.high_school_class_year && (
                                        <div className="flex items-center gap-2 text-sm text-blue-100">
                                            <GraduationCap className="w-4 h-4" />
                                            <span>
                                                {getGradeLevel(selectedStudent.high_school_class_year)} • Class of {selectedStudent.high_school_class_year}
                                            </span>
                                        </div>
                                    )}

                                    {selectedStudent.intended_majors && selectedStudent.intended_majors.length > 0 && (
                                        <div className="text-sm text-blue-100">
                                            <strong>Intended Major(s):</strong> {selectedStudent.intended_majors.join(', ')}
                                        </div>
                                    )}
                                </div>
                            )}

                            {isParent && !hasStudents && !isLoading && (
                                <div>
                                    <p className="text-blue-100 mb-3 text-lg">
                                        Get started by creating a student profile to generate a personalized college prep roadmap.
                                    </p>
                                    <Button 
                                        asChild
                                        variant="secondary"
                                        className="bg-white text-blue-600 hover:bg-blue-50 font-semibold"
                                    >
                                        <Link to={createPageUrl('StudentIntakeForm')}>
                                            <UserPlus className="w-4 h-4 mr-2" />
                                            Add Student Profile
                                        </Link>
                                    </Button>
                                </div>
                            )}

                            {!isParent && (
                                <p className="text-lg text-blue-100 mt-2">
                                    Your personalized college prep journey continues
                                </p>
                            )}
                        </div>

                        <Link to={createPageUrl('AskAnything')} className="flex-shrink-0 group">
                            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-all cursor-pointer group-hover:scale-105">
                                {selectedStudent?.photo_url ? (
                                    <img 
                                        src={selectedStudent.photo_url} 
                                        alt={`${selectedStudent.first_name || ''} ${selectedStudent.last_name || ''}`.trim() || 'Student'}
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center">
                                        <Sparkles className="w-10 h-10 text-white mb-1" />
                                        <span className="text-[10px] text-white font-semibold">Ask AI</span>
                                    </div>
                                )}
                            </div>
                        </Link>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
