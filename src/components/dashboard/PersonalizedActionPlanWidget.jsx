import React, { useState, useEffect, useCallback } from 'react';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { StudentJourneyProgress } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Target, ArrowRight } from 'lucide-react';

export default function PersonalizedActionPlanWidget({ student }) {
    const [activePlan, setActivePlan] = useState(null);
    const [progressStats, setProgressStats] = useState(null);
    const [nextTask, setNextTask] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadPlanAndProgress = useCallback(async () => {
        if (!student?.id) {
            setIsLoading(false);
            return;
        }
        
        setIsLoading(true);
        try {
            // Get active plan
            const plans = await RoadmapPlan.filter({ 
                student_id: student.id, 
                status: 'Active' 
            }, '-generated_at', 1);

            if (plans.length === 0) {
                setActivePlan(null);
                setProgressStats(null);
                setNextTask(null);
                setIsLoading(false);
                return;
            }

            const plan = plans[0];
            setActivePlan(plan);

            // Get all tasks for this plan
            const allTasks = await TimelineTask.filter({ 
                roadmap_plan_id: plan.id 
            }, 'due_date');

            // Get completed progress
            const taskIds = allTasks.map(t => t.task_id);
            const allProgress = await StudentJourneyProgress.filter({ 
                student_id: student.id 
            });
            
            const completedTaskIds = allProgress
                .filter(p => p.done)
                .map(p => p.task_id);

            const total = allTasks.length;
            const completed = completedTaskIds.length;
            const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

            setProgressStats({ total, completed, percent });

            // Find next incomplete task
            const incompleteTasks = allTasks.filter(t => !completedTaskIds.includes(t.task_id));
            if (incompleteTasks.length > 0) {
                setNextTask(incompleteTasks[0]);
            }
        } catch (error) {
            console.error('Error loading action plan:', error);
        }
        setIsLoading(false);
    }, [student?.id]);

    useEffect(() => {
        loadPlanAndProgress();
    }, [loadPlanAndProgress]);

    // If loading, don't show anything to avoid flicker
    if (isLoading) {
        return null;
    }

    // If no active plan exists, hide the widget entirely
    if (!activePlan || !progressStats) {
        return null;
    }

    // Only show the widget if there's an active plan with progress
    return (
        <Card className="shadow-brand border-0 rounded-brand-lg bg-gradient-to-br from-purple-50 to-blue-50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-purple-600" />
                    Your Personalized Action Plan
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Progress Overview */}
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 font-medium">Overall Progress</span>
                        <span className="font-semibold text-purple-600">
                            {progressStats.completed} / {progressStats.total} tasks
                        </span>
                    </div>
                    <Progress value={progressStats.percent} className="h-3" />
                    <div className="text-xs text-gray-500 text-right">
                        {progressStats.percent}% Complete
                    </div>
                </div>

                {/* Next Task */}
                {nextTask && (
                    <div className="p-4 bg-white rounded-brand border-2 border-purple-200">
                        <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-gray-900 text-sm">Next Up:</h4>
                            {nextTask.priority && (
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                    nextTask.priority === 'High' ? 'bg-red-100 text-red-700' :
                                    nextTask.priority === 'Med' ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-blue-100 text-blue-700'
                                }`}>
                                    {nextTask.priority} Priority
                                </span>
                            )}
                        </div>
                        <p className="text-gray-700 text-sm mb-3">{nextTask.title}</p>
                        <Button asChild size="sm" className="w-full bg-purple-600 hover:bg-purple-700">
                            <Link to={createPageUrl('Journey')} className="flex items-center justify-center gap-2">
                                Continue to: {nextTask.stage_key.replace('.', ' → ')}
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </Button>
                    </div>
                )}

                {/* Summary */}
                {activePlan.summary && (
                    <div className="text-sm text-gray-600 bg-white p-3 rounded-brand">
                        <p className="line-clamp-2">{activePlan.summary}</p>
                    </div>
                )}

                {/* View Full Roadmap Link */}
                <div className="pt-2">
                    <Link to={createPageUrl('Journey')}>
                        <Button variant="outline" size="sm" className="w-full">
                            View Full Roadmap
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}