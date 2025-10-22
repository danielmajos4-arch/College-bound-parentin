
import React, { useState } from 'react';
import { CareerLaunchPlan } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Briefcase, GraduationCap, Globe, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

const GOAL_OPTIONS = [
    {
        id: 'job',
        title: 'Job Search',
        icon: Briefcase,
        description: 'Focus on landing your first full-time role after graduation',
        color: 'from-blue-500 to-blue-600'
    },
    {
        id: 'grad_school',
        title: 'Graduate School',
        icon: GraduationCap,
        description: 'Apply to masters, doctoral, or professional programs',
        color: 'from-purple-500 to-purple-600'
    },
    {
        id: 'gap_year',
        title: 'Gap Year',
        icon: Globe,
        description: 'Take time to travel, volunteer, or explore before next steps',
        color: 'from-green-500 to-green-600'
    },
    {
        id: 'entrepreneurship',
        title: 'Entrepreneurship',
        icon: Lightbulb,
        description: 'Start your own business or join an early-stage startup',
        color: 'from-orange-500 to-orange-600'
    }
];

export default function LaunchPlanSetup({ student, careerProfile, onPlanCreated }) {
    const [selectedGoal, setSelectedGoal] = useState('');
    const [priorities, setPriorities] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedGoal) return;

        setIsSubmitting(true);
        try {
            // Generate initial milestones based on goal
            let milestones = [];
            
            if (selectedGoal === 'job') {
                milestones = [
                    'Finalize resume and LinkedIn profile',
                    'Apply to 5-10 target companies',
                    'Prepare for technical/behavioral interviews',
                    'Negotiate and accept job offer'
                ];
            } else if (selectedGoal === 'grad_school') {
                milestones = [
                    'Research and shortlist target programs',
                    'Prepare for standardized tests (GRE/GMAT/MCAT)',
                    'Request recommendation letters',
                    'Complete applications and essays',
                    'Interview preparation and school visits'
                ];
            } else if (selectedGoal === 'gap_year') {
                milestones = [
                    'Define gap year goals and activities',
                    'Research programs or opportunities',
                    'Secure funding or work arrangements',
                    'Plan timeline and logistics'
                ];
            } else if (selectedGoal === 'entrepreneurship') {
                milestones = [
                    'Validate business idea and market research',
                    'Develop minimum viable product (MVP)',
                    'Build founding team and advisors',
                    'Secure initial funding or customers'
                ];
            }

            const planData = {
                student_id: student.id,
                goal: selectedGoal,
                priority_rank: priorities,
                milestones,
                status: 'active'
            };

            try {
                const newPlan = await CareerLaunchPlan.create(planData);
                onPlanCreated(newPlan);
            } catch (error) {
                console.error("Network error creating launch plan:", error);
                // Show user-friendly error message
                alert("There was a network issue creating your plan. Please check your internet connection and try again.");
            }
        } catch (error) {
            console.error("Error creating launch plan:", error);
            alert("There was an error creating your launch plan. Please try again.");
        }
        setIsSubmitting(false);
    };

    return (
        <div className="space-y-6">
            <Card className="border-0 shadow-lg">
                <CardHeader>
                    <CardTitle>Let's Create Your Launch Plan</CardTitle>
                    <p className="text-gray-600">
                        What's your primary goal for after graduation? We'll customize your roadmap based on your choice.
                    </p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <Label className="text-base font-semibold">What's your main focus?</Label>
                            <RadioGroup value={selectedGoal} onValueChange={setSelectedGoal}>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {GOAL_OPTIONS.map((option) => {
                                        const Icon = option.icon;
                                        return (
                                            <motion.div
                                                key={option.id}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                            >
                                                <Label
                                                    htmlFor={option.id}
                                                    className={`cursor-pointer block p-4 rounded-xl border-2 transition-all ${
                                                        selectedGoal === option.id
                                                            ? 'border-purple-500 bg-purple-50'
                                                            : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <RadioGroupItem 
                                                            value={option.id} 
                                                            id={option.id}
                                                            className="mt-1"
                                                        />
                                                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${option.color} flex items-center justify-center`}>
                                                            <Icon className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <h3 className="font-semibold text-gray-900">{option.title}</h3>
                                                            <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                                                        </div>
                                                    </div>
                                                </Label>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </RadioGroup>
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="priorities">What are your priorities? (Optional)</Label>
                            <Textarea
                                id="priorities"
                                value={priorities}
                                onChange={(e) => setPriorities(e.target.value)}
                                placeholder="e.g., Work-life balance, salary considerations, location preferences, career growth..."
                                className="h-24"
                            />
                        </div>

                        {careerProfile && (
                            <div className="p-4 bg-blue-50 rounded-lg">
                                <h4 className="font-medium text-blue-900 mb-2">We'll use your Career Profile:</h4>
                                <div className="flex flex-wrap gap-2">
                                    {careerProfile.target_roles?.slice(0, 3).map(role => (
                                        <Badge key={role} variant="outline" className="text-blue-700">
                                            {role}
                                        </Badge>
                                    ))}
                                    {careerProfile.target_industries?.slice(0, 2).map(industry => (
                                        <Badge key={industry} variant="secondary" className="text-blue-700">
                                            {industry}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end">
                            <Button 
                                type="submit" 
                                disabled={!selectedGoal || isSubmitting}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-8"
                            >
                                {isSubmitting ? 'Creating Plan...' : 'Create My Launch Plan'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
