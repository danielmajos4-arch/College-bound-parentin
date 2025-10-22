import React, { useState, useEffect } from 'react';
import { TimelineTask } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar, ChevronRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format, isAfter, isBefore, addDays } from 'date-fns';

export default function TimelineWidget({ student }) {
    const [upcomingTasks, setUpcomingTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (student) {
            loadUpcomingTasks(student.user_id);
        }
    }, [student]);

    const loadUpcomingTasks = async (userId) => {
        setIsLoading(true);
        try {
            const allTasks = await TimelineTask.filter({ user_id: userId }, '-due_date');
            
            // Get tasks due in the next 30 days that aren't completed
            const now = new Date();
            const thirtyDaysFromNow = addDays(now, 30);
            
            const upcoming = allTasks.filter(task => {
                if (task.status === 'Completed') return false;
                const dueDate = new Date(task.due_date);
                return isAfter(dueDate, now) && isBefore(dueDate, thirtyDaysFromNow);
            }).slice(0, 5); // Show top 5 upcoming tasks
            
            setUpcomingTasks(upcoming);
        } catch (error) {
            console.error("Error loading timeline tasks:", error);
        }
        setIsLoading(false);
    };

    const handleToggleTask = async (taskId, currentStatus) => {
        try {
            const newStatus = currentStatus === 'Completed' ? 'Not Started' : 'Completed';
            await TimelineTask.update(taskId, { status: newStatus });
            
            // Reload tasks
            if (student) {
                loadUpcomingTasks(student.user_id);
            }
        } catch (error) {
            console.error("Error updating task:", error);
        }
    };

    if (!student) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-600" />
                        Upcoming Timeline
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center py-8 text-gray-500">
                    <p>Select a student to view their timeline tasks</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Upcoming Timeline for {student.first_name}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="animate-pulse">
                                <div className="h-16 bg-gray-200 rounded-brand"></div>
                            </div>
                        ))}
                    </div>
                ) : upcomingTasks.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500 mb-4">No upcoming tasks in the next 30 days</p>
                        <Button asChild variant="outline">
                            <Link to={createPageUrl('Timeline')}>
                                View Full Timeline
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="space-y-3">
                            {upcomingTasks.map(task => (
                                <div key={task.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-brand hover:bg-gray-50 transition-colors">
                                    <Checkbox
                                        checked={task.status === 'Completed'}
                                        onCheckedChange={() => handleToggleTask(task.id, task.status)}
                                        className="mt-1"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-900">{task.title}</h4>
                                        <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                                            <Clock className="w-3 h-3" />
                                            <span>Due {format(new Date(task.due_date), 'MMM d, yyyy')}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t">
                            <Button asChild variant="ghost" className="w-full">
                                <Link to={createPageUrl('Timeline')} className="flex items-center justify-center gap-2">
                                    View Full Timeline
                                    <ChevronRight className="w-4 h-4" />
                                </Link>
                            </Button>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}