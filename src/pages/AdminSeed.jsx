
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
    Loader2, 
    CheckCircle2, 
    Users, 
    Sparkles,
    ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { seedCreateQAStudents } from '@/api/functions';

export default function AdminSeed() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await User.me();
                if (currentUser.role !== 'admin') {
                    window.location.href = '/';
                    return;
                }
                setUser(currentUser);
            } catch (error) {
                console.error('Error loading user:', error);
                window.location.href = '/';
            }
            setIsLoading(false);
        };
        loadUser();
    }, []);

    const handleCreateStudents = async () => {
        setIsCreating(true);
        setError(null);
        setResult(null);

        try {
            const response = await seedCreateQAStudents();
            
            if (response.data.success) {
                setResult(response.data);
            } else if (response.data.error) {
                setError(response.data.error);
            } else {
                setError('Failed to create QA students');
            }
        } catch (err) {
            console.error('Error creating QA students:', err);
            setError(err.message || 'An unexpected error occurred');
        }

        setIsCreating(false);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">QA Student Seeding</h1>
                <p className="text-gray-600">Create test students for roadmap generation and QA testing</p>
            </div>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Create QA Students
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="prose prose-sm max-w-none">
                        <p>This will create three diverse student profiles for testing:</p>
                        <ul>
                            <li><strong>Aiden Rivera</strong> - 10th Grade, Computer Science, GPA 3.7, PSAT 1120</li>
                            <li><strong>Maya Patel</strong> - 11th Grade, Pre-Med, GPA 3.9, SAT 1450, ACT 33</li>
                            <li><strong>Zoe Martinez</strong> - 12th Grade, Visual Arts, GPA 3.5, SAT 1280</li>
                        </ul>
                        <p className="text-sm text-gray-600">
                            These students will be linked to your family and your account will be upgraded to Premium (if not already).
                        </p>
                    </div>

                    <Button 
                        onClick={handleCreateStudents}
                        disabled={isCreating}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                    >
                        {isCreating ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Creating Students...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Create QA Students
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {error && (
                <Alert variant="destructive" className="mb-6">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {result && (
                <Card className="border-green-200 bg-green-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-green-900">
                            <CheckCircle2 className="w-5 h-5" />
                            Students Created Successfully
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-gray-600 mb-2">Family ID: <code className="bg-white px-2 py-1 rounded">{result.family_id}</code></p>
                        </div>

                        <div className="space-y-3">
                            <h3 className="font-semibold text-gray-900">Created Students:</h3>
                            {result.students.map((student) => (
                                <div key={student.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                                    <div>
                                        <p className="font-medium text-gray-900">{student.name}</p>
                                        <p className="text-sm text-gray-600">Class of {student.class_year}</p>
                                        <p className="text-xs text-gray-500 mt-1">ID: {student.id}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link to={`${createPageUrl('RoadmapAgent')}?student_id=${student.id}`}>
                                            <Button size="sm" variant="outline">
                                                <Sparkles className="w-3 h-3 mr-1" />
                                                Generate Roadmap
                                            </Button>
                                        </Link>
                                        <Link to={`${createPageUrl('RoadmapQA')}?student_id=${student.id}`}>
                                            <Button size="sm" variant="outline">
                                                Run QA
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t">
                            <h3 className="font-semibold text-gray-900 mb-2">Next Steps:</h3>
                            <div className="space-y-2">
                                <Link to={createPageUrl('Dashboard')}>
                                    <Button variant="outline" className="w-full justify-start">
                                        <ExternalLink className="w-4 h-4 mr-2" />
                                        View Dashboard
                                    </Button>
                                </Link>
                                <Link to={createPageUrl('RoadmapAgent')}>
                                    <Button variant="outline" className="w-full justify-start">
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Generate Roadmaps
                                    </Button>
                                </Link>
                                <Link to={createPageUrl('RoadmapQA')}>
                                    <Button variant="outline" className="w-full justify-start">
                                        <CheckCircle2 className="w-4 h-4 mr-2" />
                                        Run QA Checks
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
