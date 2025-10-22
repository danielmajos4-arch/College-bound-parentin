import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { PlanDiagnostics } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
    Loader2, 
    CheckCircle2, 
    AlertTriangle, 
    TestTube,
    Play,
    Database,
    FileCheck
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function RoadmapQA() {
    const [user, setUser] = useState(null);
    const [students, setStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [testResults, setTestResults] = useState(null);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await User.me();
                
                if (currentUser.role !== 'admin') {
                    window.location.href = '/';
                    return;
                }
                
                setUser(currentUser);

                if (currentUser.family_id) {
                    const familyStudents = await Student.filter({ family_id: currentUser.family_id });
                    setStudents(familyStudents || []);
                }
            } catch (error) {
                console.error('Error loading user:', error);
                window.location.href = '/';
            }
            setIsLoading(false);
        };
        loadUser();
    }, []);

    const runQATests = async () => {
        setIsRunning(true);
        setTestResults(null);

        const results = {
            seed: { status: 'pending', data: null, error: null },
            generate: { status: 'pending', data: null, error: null },
            validation: { status: 'pending', checks: [], error: null }
        };

        try {
            // Test 1: Seed QA Students
            results.seed.status = 'running';
            setTestResults({ ...results });

            try {
                const seedResponse = await base44.functions.invoke('seedCreateQAStudents');
                results.seed.status = 'success';
                results.seed.data = seedResponse.data;
                setTestResults({ ...results });
            } catch (seedError) {
                results.seed.status = 'error';
                results.seed.error = seedError.message;
                setTestResults({ ...results });
                setIsRunning(false);
                return;
            }

            // Test 2: Generate Roadmap for first student
            if (results.seed.data?.student_ids?.length > 0) {
                results.generate.status = 'running';
                setTestResults({ ...results });

                const testStudentId = results.seed.data.student_ids[0];

                try {
                    const generateResponse = await base44.functions.invoke('generateRoadmapV2', {
                        student_id: testStudentId
                    });

                    results.generate.status = 'success';
                    results.generate.data = generateResponse.data;
                    setTestResults({ ...results });

                    // Test 3: Validation checks
                    results.validation.status = 'running';
                    setTestResults({ ...results });

                    const plan = generateResponse.data.plan;
                    const checks = [];

                    // Check 1: Format version
                    checks.push({
                        name: 'Format version is v2',
                        passed: plan.format_version === 'v2',
                        details: `Got: ${plan.format_version}`
                    });

                    // Check 2: Weekly actions count
                    const weeklyCount = (plan.weekly_actions ?? []).length;
                    checks.push({
                        name: 'Weekly actions ≥ 6',
                        passed: weeklyCount >= 6,
                        details: `Count: ${weeklyCount}`
                    });

                    // Check 3: Milestones count
                    const milestonesCount = (plan.milestones ?? []).length;
                    checks.push({
                        name: 'Milestones ≥ 4',
                        passed: milestonesCount >= 4,
                        details: `Count: ${milestonesCount}`
                    });

                    // Check 4: Scholarship plan
                    checks.push({
                        name: 'Scholarship plan has weekly_target',
                        passed: plan.scholarship_plan?.weekly_target > 0,
                        details: `Target: ${plan.scholarship_plan?.weekly_target || 'none'}`
                    });

                    // Check 5: No code fences in raw response
                    const rawContent = JSON.stringify(plan);
                    checks.push({
                        name: 'No markdown code fences',
                        passed: !rawContent.includes('```'),
                        details: rawContent.includes('```') ? 'Found code fences' : 'Clean JSON'
                    });

                    // Check 6: Student data present
                    checks.push({
                        name: 'Student data populated',
                        passed: !!plan.student?.first_name,
                        details: `Name: ${plan.student?.first_name || 'missing'}`
                    });

                    // Check 7: Testing plan present
                    checks.push({
                        name: 'Testing plan exists',
                        passed: !!plan.testing_plan?.sat_act,
                        details: plan.testing_plan?.sat_act ? 'Present' : 'Missing'
                    });

                    // Check 8: Diagnostic record created
                    try {
                        if (generateResponse.data.diag_id) {
                            const diagRecords = await PlanDiagnostics.filter({
                                diag_id: generateResponse.data.diag_id
                            });
                            checks.push({
                                name: 'Diagnostic record created',
                                passed: diagRecords.length > 0,
                                details: `Found ${diagRecords.length} record(s)`
                            });

                            if (diagRecords.length > 0) {
                                const diag = diagRecords[0];
                                checks.push({
                                    name: 'Diagnostic has task count',
                                    passed: diag.tasks_count > 0,
                                    details: `Tasks: ${diag.tasks_count}`
                                });
                            }
                        }
                    } catch (diagError) {
                        checks.push({
                            name: 'Diagnostic record created',
                            passed: false,
                            details: `Error: ${diagError.message}`
                        });
                    }

                    results.validation.status = 'success';
                    results.validation.checks = checks;

                } catch (generateError) {
                    results.generate.status = 'error';
                    results.generate.error = generateError.message;
                }
            }

        } catch (error) {
            console.error('QA test error:', error);
        }

        setTestResults(results);
        setIsRunning(false);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <TestTube className="w-8 h-8 text-blue-600" />
                    <h1 className="text-3xl font-bold text-gray-900">Roadmap v2 QA Suite</h1>
                </div>
                <p className="text-gray-600">
                    Pre-flight smoke tests for Roadmap generation system
                </p>
            </div>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Run Complete Test Suite</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600">
                        This will:
                    </p>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                        <li>Seed 3 QA students with diverse profiles</li>
                        <li>Generate a v2 roadmap for one student</li>
                        <li>Validate the response format and content</li>
                        <li>Check diagnostic logging</li>
                    </ol>

                    <Button
                        onClick={runQATests}
                        disabled={isRunning}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                        size="lg"
                    >
                        {isRunning ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Running Tests...
                            </>
                        ) : (
                            <>
                                <Play className="w-5 h-5 mr-2" />
                                Run QA Tests
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {testResults && (
                <div className="space-y-4">
                    {/* Seed Test Result */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Database className="w-5 h-5" />
                                Test 1: Seed QA Students
                                {testResults.seed.status === 'success' && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                                {testResults.seed.status === 'error' && <AlertTriangle className="w-5 h-5 text-red-600" />}
                                {testResults.seed.status === 'running' && <Loader2 className="w-5 h-5 animate-spin text-blue-600" />}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {testResults.seed.status === 'success' && testResults.seed.data && (
                                <div className="space-y-2">
                                    <Alert className="border-green-200 bg-green-50">
                                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                                        <AlertDescription className="text-green-800">
                                            Successfully seeded {testResults.seed.data.students?.length || 0} students
                                        </AlertDescription>
                                    </Alert>
                                    <div className="space-y-2">
                                        {(testResults.seed.data.students ?? []).map((student, idx) => (
                                            <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                                                <p className="font-medium">{student.name}</p>
                                                <p className="text-sm text-gray-600">Class of {student.class_year}</p>
                                                <p className="text-xs text-gray-500">ID: {student.id}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {testResults.seed.status === 'error' && (
                                <Alert variant="destructive">
                                    <AlertTriangle className="w-4 h-4" />
                                    <AlertDescription>{testResults.seed.error}</AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                    </Card>

                    {/* Generate Test Result */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileCheck className="w-5 h-5" />
                                Test 2: Generate Roadmap v2
                                {testResults.generate.status === 'success' && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                                {testResults.generate.status === 'error' && <AlertTriangle className="w-5 h-5 text-red-600" />}
                                {testResults.generate.status === 'running' && <Loader2 className="w-5 h-5 animate-spin text-blue-600" />}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {testResults.generate.status === 'success' && testResults.generate.data && (
                                <div className="space-y-2">
                                    <Alert className="border-green-200 bg-green-50">
                                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                                        <AlertDescription className="text-green-800">
                                            Roadmap generated successfully
                                        </AlertDescription>
                                    </Alert>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-600">Diagnostic ID:</span>
                                            <p className="font-mono text-xs">{testResults.generate.data.diag_id}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Format:</span>
                                            <p className="font-semibold">{testResults.generate.data.plan?.format_version}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Weekly Actions:</span>
                                            <p className="font-semibold">{(testResults.generate.data.plan?.weekly_actions ?? []).length}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Milestones:</span>
                                            <p className="font-semibold">{(testResults.generate.data.plan?.milestones ?? []).length}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {testResults.generate.status === 'error' && (
                                <Alert variant="destructive">
                                    <AlertTriangle className="w-4 h-4" />
                                    <AlertDescription>{testResults.generate.error}</AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                    </Card>

                    {/* Validation Results */}
                    {testResults.validation.checks && testResults.validation.checks.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileCheck className="w-5 h-5" />
                                    Test 3: Validation Checks
                                    {testResults.validation.checks.every(c => c.passed) && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                                    {testResults.validation.checks.some(c => !c.passed) && <AlertTriangle className="w-5 h-5 text-yellow-600" />}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {testResults.validation.checks.map((check, idx) => (
                                        <div 
                                            key={idx}
                                            className={`p-3 rounded-lg border ${check.passed ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    {check.passed ? (
                                                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                    ) : (
                                                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                                                    )}
                                                    <span className="font-medium">{check.name}</span>
                                                </div>
                                                <Badge variant={check.passed ? "default" : "secondary"}>
                                                    {check.passed ? 'PASS' : 'FAIL'}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-gray-600 ml-7 mt-1">{check.details}</p>
                                        </div>
                                    ))}
                                </div>

                                {testResults.validation.checks.every(c => c.passed) && (
                                    <Alert className="border-green-200 bg-green-50 mt-4">
                                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                                        <AlertDescription className="text-green-800">
                                            ✅ All validation checks passed! System is ready for production.
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}