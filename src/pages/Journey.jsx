import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Milestone, BookOpen, School, GraduationCap, Flag } from 'lucide-react';

const journeyStages = [
    { title: 'Middle School', description: 'Exploring passions and building foundational skills.', icon: <BookOpen className="w-8 h-8" />, url: createPageUrl('JourneyMiddleSchoolPassions'), bgColor: 'bg-blue-500' },
    { title: 'High School', description: 'Building your profile, from courses to college lists.', icon: <School className="w-8 h-8" />, url: createPageUrl('JourneyHighSchoolCourses'), bgColor: 'bg-green-500' },
    { title: 'Admissions', description: 'Applying to colleges and navigating decisions.', icon: <GraduationCap className="w-8 h-8" />, url: createPageUrl('JourneyAdmissionsApply'), bgColor: 'bg-purple-500' },
    { title: 'College Success', description: 'Preparing to graduate from college with little to no debt and start a career path that leads to financial independence.', icon: <Flag className="w-8 h-8" />, url: createPageUrl('JourneyTransitionToCollege'), bgColor: 'bg-orange-500' },
];

export default function Journey() {
    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
            <div className="text-center mb-12">
                <Milestone className="w-16 h-16 mx-auto text-primary mb-4" />
                <h1 className="text-4xl font-bold text-gray-900">Your Student Journey</h1>
                <p className="text-lg text-gray-600 mt-2">A step-by-step roadmap from middle school to college launch.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {journeyStages.map((stage, index) => (
                    <Card key={stage.title} className="text-center shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                        <CardHeader>
                            <div className={`w-20 h-20 rounded-full ${stage.bgColor} text-white flex items-center justify-center mx-auto mb-4`}>
                                {stage.icon}
                            </div>
                            <CardTitle>{stage.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-600 mb-6 min-h-[40px]">{stage.description}</p>
                            <Link to={stage.url}>
                                <Button className="w-full">
                                    Go to Stage
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}