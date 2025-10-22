import React from 'react';
import AuthGuard from '../components/auth/AuthGuard';
import { Target, Sparkles, TrendingUp, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Start with End is now available to ALL authenticated users
// Premium Guard REMOVED

function StartWithEndContent() {
    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Start with the End in Mind</h1>
                    <p className="text-gray-600">Define your goals and vision for the college journey</p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <Card className="shadow-brand border-0 rounded-brand-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-blue-600" />
                            Vision Setting
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-gray-600">
                            Begin your college prep journey by clarifying your vision. What does success look like for your family?
                        </p>
                        <ul className="space-y-2 text-sm text-gray-700">
                            <li className="flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span>Define your student's aspirations and career interests</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span>Identify target colleges and programs</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span>Set financial and scholarship goals</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>

                <Card className="shadow-brand border-0 rounded-brand-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-green-600" />
                            Goal Planning
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-gray-600">
                            Create actionable goals that align with your vision and set your family up for success.
                        </p>
                        <ul className="space-y-2 text-sm text-gray-700">
                            <li className="flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span>Break down big goals into manageable milestones</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span>Create timeline for achieving each milestone</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span>Track progress and adjust as needed</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </div>

            <Card className="shadow-brand border-0 rounded-brand-lg bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-blue-600" />
                        Why Start with the End in Mind?
                    </h3>
                    <p className="text-sm text-gray-700 mb-4">
                        Stephen Covey's principle of "beginning with the end in mind" is crucial for college prep success. 
                        When you know where you're headed, every decision becomes clearer and more purposeful.
                    </p>
                    <div className="bg-white rounded-lg p-4 text-sm text-gray-700">
                        <p className="font-semibold mb-2">Key Benefits:</p>
                        <ul className="space-y-1 ml-4 list-disc">
                            <li>Clear direction reduces stress and overwhelm</li>
                            <li>Better decision-making about courses, activities, and opportunities</li>
                            <li>Stronger college applications that tell a coherent story</li>
                            <li>More focused scholarship searches and applications</li>
                            <li>Greater confidence in the college selection process</li>
                        </ul>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function StartWithEnd() {
    return (
        <AuthGuard>
            <StartWithEndContent />
        </AuthGuard>
    );
}