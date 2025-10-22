import React, { useState, useEffect } from 'react';
import { Opportunity } from '@/api/entities';
import { ApplicationTracker } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Briefcase, FileText, MessageSquare, Trophy, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const JOB_SEARCH_CHECKLIST = [
    {
        id: 'resume',
        title: 'Finalize Resume & LinkedIn',
        description: 'Updated with latest experience and optimized for ATS',
        icon: FileText
    },
    {
        id: 'applications',
        title: 'Submit Job Applications',
        description: 'Apply to 5-10 target companies in your field',
        icon: Briefcase
    },
    {
        id: 'interviews',
        title: 'Interview Preparation',
        description: 'Practice behavioral and technical questions',
        icon: MessageSquare
    },
    {
        id: 'offers',
        title: 'Evaluate & Accept Offer',
        description: 'Negotiate salary and benefits package',
        icon: Trophy
    }
];

export default function JobSearchPath({ student, launchPlan, careerProfile, applications, onUpdate }) {
    const [checklist, setChecklist] = useState({});
    const [seniorOpportunities, setSeniorOpportunities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadJobSearchData();
    }, []);

    const loadJobSearchData = async () => {
        try {
            // Load senior-level opportunities
            const opportunities = await Opportunity.filter({
                level: 'sr'
            }, '-updated_date', 10);
            setSeniorOpportunities(opportunities);
        } catch (error) {
            console.error("Error loading job search data:", error);
        }
        setIsLoading(false);
    };

    const handleChecklistToggle = (itemId) => {
        setChecklist(prev => ({
            ...prev,
            [itemId]: !prev[itemId]
        }));
    };

    const calculateProgress = () => {
        const completedItems = Object.values(checklist).filter(Boolean).length;
        return (completedItems / JOB_SEARCH_CHECKLIST.length) * 100;
    };

    const getApplicationsByStatus = (status) => {
        return applications.filter(app => app.status === status);
    };

    return (
        <div className="space-y-6">
            {/* Progress Overview */}
            <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Briefcase className="w-5 h-5" />
                        Job Search Progress
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-4 gap-4 mb-6">
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">{getApplicationsByStatus('applied').length}</div>
                            <div className="text-sm text-gray-600">Applied</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-yellow-600">{getApplicationsByStatus('interview').length}</div>
                            <div className="text-sm text-gray-600">Interviews</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-green-600">{getApplicationsByStatus('offer').length}</div>
                            <div className="text-sm text-gray-600">Offers</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-purple-600">{Math.round(calculateProgress())}%</div>
                            <div className="text-sm text-gray-600">Complete</div>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Job Search Readiness</span>
                            <span>{Math.round(calculateProgress())}%</span>
                        </div>
                        <Progress value={calculateProgress()} className="h-2" />
                    </div>
                </CardContent>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Job Search Checklist */}
                <Card>
                    <CardHeader>
                        <CardTitle>4-Step Job Search Plan</CardTitle>
                        <p className="text-gray-600">Complete these key milestones for a successful job search</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {JOB_SEARCH_CHECKLIST.map((item, index) => {
                            const Icon = item.icon;
                            const isCompleted = checklist[item.id];
                            
                            return (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`p-4 rounded-lg border transition-all ${
                                        isCompleted 
                                            ? 'bg-green-50 border-green-200' 
                                            : 'bg-white border-gray-200 hover:border-blue-300'
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            checked={isCompleted}
                                            onCheckedChange={() => handleChecklistToggle(item.id)}
                                            className="mt-1"
                                        />
                                        <Icon className={`w-5 h-5 mt-0.5 ${isCompleted ? 'text-green-600' : 'text-blue-600'}`} />
                                        <div className="flex-1">
                                            <h4 className={`font-semibold ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                                {item.title}
                                            </h4>
                                            <p className={`text-sm mt-1 ${isCompleted ? 'text-gray-400' : 'text-gray-600'}`}>
                                                {item.description}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </CardContent>
                </Card>

                {/* Senior-Level Opportunities */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recommended Opportunities</CardTitle>
                        <p className="text-gray-600">Senior-level positions matching your profile</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {seniorOpportunities.slice(0, 5).map(opportunity => (
                            <div key={opportunity.id} className="p-4 border rounded-lg hover:border-blue-300 transition-colors">
                                <div className="flex items-start justify-between mb-2">
                                    <div>
                                        <h4 className="font-semibold text-gray-900">{opportunity.title}</h4>
                                        <p className="text-sm text-gray-600">{opportunity.company}</p>
                                    </div>
                                    <Badge 
                                        className={`${
                                            opportunity.compensation_type === 'paid' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-gray-100 text-gray-800'
                                        }`}
                                    >
                                        {opportunity.compensation_type}
                                    </Badge>
                                </div>
                                
                                <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                                    <span>{opportunity.location}</span>
                                    {opportunity.remote_ok && <span>• Remote OK</span>}
                                    {opportunity.deadline && (
                                        <span>• Due: {new Date(opportunity.deadline).toLocaleDateString()}</span>
                                    )}
                                </div>

                                {opportunity.tags && (
                                    <div className="flex flex-wrap gap-1 mb-3">
                                        {opportunity.tags.slice(0, 3).map(tag => (
                                            <Badge key={tag} variant="outline" className="text-xs">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                )}

                                <div className="flex gap-2">
                                    <Button size="sm" asChild>
                                        <a href={opportunity.apply_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="w-3 h-3 mr-1" />
                                            Apply
                                        </a>
                                    </Button>
                                    <Button size="sm" variant="outline">
                                        Save & Track
                                    </Button>
                                </div>
                            </div>
                        ))}

                        <Button variant="outline" className="w-full">
                            View All Senior Opportunities
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}