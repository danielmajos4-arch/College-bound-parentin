import React, { useState, useEffect, useCallback } from 'react';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { StudentJourneyProgress } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Map, Calendar, Clock, ArrowRight } from 'lucide-react';
import { format, isAfter, isBefore } from 'date-fns';

export default function RoadmapWidget({ student }) {
    const [roadmapPlan, setRoadmapPlan] = useState(null);
    const [progressStats, setProgressStats] = useState(null);
    const [upcomingTasks, setUpcomingTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadRoadmapProgress = useCallback(async () => {
        if (!student?.id) {
            setIsLoading(false);
            return;
        }
        
        setIsLoading(true);
        try {
            // Get active plan for this student
            const plans = await RoadmapPlan.filter({ 
                student_id: student.id, 
                status: 'Active' 
            }, '-generated_at', 1);

            if (plans.length === 0) {
                setRoadmapPlan(null);
                setProgressStats(null);
                setUpcomingTasks([]);
                setIsLoading(false);
                return;
            }

            const plan = plans[0];
            setRoadmapPlan(plan);

            // Get all tasks for this plan
            const tasks = await TimelineTask.filter({ 
                roadmap_plan_id: plan.id 
            }, 'due_date');

            // Get completed progress for these tasks
            const taskIds = tasks.map(t => t.task_id);
            const allProgress = await StudentJourneyProgress.filter({ 
                student_id: student.id 
            });
            
            const progressMap = {};
            allProgress.forEach(p => {
                if (taskIds.includes(p.task_id)) {
                    progressMap[p.task_id] = p;
                }
            });

            const completedTasks = allProgress.filter(p => 
                taskIds.includes(p.task_id) && p.done
            );

            const total = tasks.length;
            const completed = completedTasks.length;
            const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

            setProgressStats({ total, completed, percent });

            // Get upcoming tasks (not completed, due in the future or soon)
            const now = new Date();
            const upcoming = tasks
                .filter(task => {
                    const progress = progressMap[task.task_id];
                    const isCompleted = progress?.done || false;
                    const dueDate = task.due_date ? new Date(task.due_date) : null;
                    return !isCompleted && dueDate && isAfter(dueDate, now);
                })
                .slice(0, 3); // Show top 3 upcoming tasks

            setUpcomingTasks(upcoming);
        } catch (error) {
            console.error('Error loading roadmap progress:', error);
            setRoadmapPlan(null);
            setProgressStats(null);
            setUpcomingTasks([]);
        }
        setIsLoading(false);
    }, [student?.id]);

    useEffect(() => {
        if (student) {
            loadRoadmapProgress();
        } else {
            setRoadmapPlan(null);
            setProgressStats(null);
            setUpcomingTasks([]);
            setIsLoading(false);
        }
    }, [student, loadRoadmapProgress]);

    const handleToggleTask = async (task) => {
        try {
            // Check if progress record exists
            const existingProgress = await StudentJourneyProgress.filter({
                student_id: student.id,
                task_id: task.task_id
            });

            if (existingProgress.length > 0) {
                // Update existing progress
                await StudentJourneyProgress.update(existingProgress[0].id, {
                    done: !existingProgress[0].done,
                    done_at: !existingProgress[0].done ? new Date().toISOString() : null,
                    last_updated_by: student.user_id || student.id,
                    last_updated_at: new Date().toISOString()
                });
            } else {
                // Create new progress record
                await StudentJourneyProgress.create({
                    student_id: student.id,
                    task_id: task.task_id,
                    done: true,
                    done_at: new Date().toISOString(),
                    source_plan_id: roadmapPlan.id,
                    last_updated_by: student.user_id || student.id,
                    last_updated_at: new Date().toISOString()
                });
            }

            // Reload data
            loadRoadmapProgress();
        } catch (error) {
            console.error('Error toggling task:', error);
        }
    };

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Map className="w-5 h-5 text-blue-600" />
                        Roadmap Progress
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!roadmapPlan) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Map className="w-5 h-5 text-blue-600" />
                        AI Roadmap
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center py-8">
                    <p className="text-gray-600 mb-4">
                        {student ? `Generate a personalized roadmap for ${student.first_name}` : 'Select a student to view their roadmap'}
                    </p>
                    {student && (
                        <Button asChild>
                            <Link to={createPageUrl('RoadmapAgent')}>
                                <Map className="w-4 h-4 mr-2" />
                                Generate Roadmap
                            </Link>
                        </Button>
                    )}
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-blue-600" />
                    {student?.first_name}'s Roadmap Progress
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Progress Overview */}
                {progressStats && (
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Overall Progress</span>
                            <span className="font-semibold text-blue-600">
                                {progressStats.completed} / {progressStats.total} tasks
                            </span>
                        </div>
                        <Progress value={progressStats.percent} className="h-2" />
                        <div className="text-xs text-gray-500 text-right">
                            {progressStats.percent}% Complete
                        </div>
                    </div>
                )}

                {/* Summary */}
                {roadmapPlan.summary && (
                    <div className="p-3 bg-blue-50 rounded-brand">
                        <p className="text-sm text-gray-700 line-clamp-3">
                            {roadmapPlan.summary}
                        </p>
                    </div>
                )}

                {/* Upcoming Tasks */}
                {upcomingTasks.length > 0 && (
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Upcoming Tasks
                        </h4>
                        {upcomingTasks.map(task => (
                            <div key={task.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-brand hover:bg-gray-50 transition-colors">
                                <Checkbox
                                    checked={false}
                                    onCheckedChange={() => handleToggleTask(task)}
                                    className="mt-1"
                                />
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-gray-900 text-sm">{task.title}</h4>
                                    {task.due_date && (
                                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                            <Calendar className="w-3 h-3" />
                                            <span>Due {format(new Date(task.due_date), 'MMM d, yyyy')}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {upcomingTasks.length === 0 && progressStats && progressStats.completed < progressStats.total && (
                    <div className="text-center py-4 text-gray-500 text-sm">
                        <p>No upcoming tasks with due dates. Check the full timeline for all tasks.</p>
                    </div>
                )}

                {progressStats && progressStats.completed === progressStats.total && (
                    <div className="text-center py-4 text-green-600 text-sm font-semibold">
                        🎉 All tasks completed! Great work!
                    </div>
                )}

                {/* Action Buttons */}
                <div className="pt-4 space-y-2 border-t">
                    <Button asChild variant="outline" className="w-full">
                        <Link to={createPageUrl('Timeline')}>
                            <Calendar className="w-4 h-4 mr-2" />
                            View Full Timeline
                        </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                        <Link to={createPageUrl('ParentDashboard') + '?tab=journey'}>
                            <Map className="w-4 h-4 mr-2" />
                            View Journey & Plan
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}