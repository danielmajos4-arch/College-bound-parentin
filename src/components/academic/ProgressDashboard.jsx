import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus, GraduationCap } from 'lucide-react';

export default function ProgressDashboard({ records, student, onAddSemester }) {
    if (records.length === 0) {
        return (
            <Card className="text-center py-12">
                <CardContent>
                    <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Track Your Academic Journey</h3>
                    <p className="text-gray-600 mb-4">Log your first semester to see your progress and get personalized study strategies.</p>
                    <button onClick={onAddSemester} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                        Log First Semester
                    </button>
                </CardContent>
            </Card>
        );
    }

    const latestRecord = records[0];
    const totalCredits = records.reduce((sum, r) => sum + r.credits_completed, 0);
    const graduationProgress = Math.min((totalCredits / 120) * 100, 100);

    const getGPATrend = () => {
        if (records.length < 2) return null;
        const current = latestRecord.gpa_term;
        const previous = records[1].gpa_term;
        if (!current || !previous) return null;
        
        if (current > previous) return 'up';
        if (current < previous) return 'down';
        return 'stable';
    };

    const gpaTrend = getGPATrend();

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">Current GPA</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <span className="text-3xl font-bold">
                            {latestRecord.gpa_cumulative || latestRecord.gpa_term || 'N/A'}
                        </span>
                        {gpaTrend && (
                            <div className="flex items-center">
                                {gpaTrend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
                                {gpaTrend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
                                {gpaTrend === 'stable' && <Minus className="w-4 h-4 text-gray-500" />}
                            </div>
                        )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                        Last term: {latestRecord.gpa_term || 'Not reported'}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">Credits Earned</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold">{totalCredits}</div>
                    <Progress value={graduationProgress} className="mt-2" />
                    <p className="text-sm text-gray-600 mt-1">
                        {graduationProgress.toFixed(0)}% to graduation
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">Current Term</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-xl font-bold">{latestRecord.term}</div>
                    <div className="text-sm text-gray-600 mt-1">
                        {latestRecord.credits_completed}/{latestRecord.credits_attempted} credits
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">Major Status</CardTitle>
                </CardHeader>
                <CardContent>
                    <Badge variant={latestRecord.major_declared ? "default" : "secondary"}>
                        {latestRecord.major_declared ? "Declared" : "Exploring"}
                    </Badge>
                    <div className="text-sm text-gray-600 mt-2">
                        {student.intended_majors?.[0] || "Undecided"}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}