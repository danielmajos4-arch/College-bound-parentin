import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { base44 } from '@/api/base44Client';
import { FolderKanban, CheckCircle, Mail, Calendar, FileText, Users, Sparkles } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const organizationTasks = [
    {
        slug: 'dedicated-email',
        title: 'Create Dedicated College Email',
        description: 'Set up a professional email address specifically for college communications (e.g., firstname.lastname@gmail.com)',
        category: 'Digital',
        icon: Mail,
        color: 'from-blue-500 to-cyan-500'
    },
    {
        slug: 'calendar-system',
        title: 'Set Up Calendar System',
        description: 'Create a digital calendar for tracking deadlines, test dates, college visits, and application due dates',
        category: 'Digital',
        icon: Calendar,
        color: 'from-purple-500 to-pink-500'
    },
    {
        slug: 'document-folder',
        title: 'Create Document Organization Folder',
        description: 'Set up folders for transcripts, test scores, essays, recommendation letters, and financial aid documents',
        category: 'Digital',
        icon: FileText,
        color: 'from-green-500 to-emerald-500'
    },
    {
        slug: 'college-tracker',
        title: 'Start College Application Tracker',
        description: 'Create a spreadsheet or use a tool to track colleges of interest, deadlines, requirements, and application status',
        category: 'Timeline',
        icon: Calendar,
        color: 'from-amber-500 to-orange-500'
    },
    {
        slug: 'recommendation-list',
        title: 'Build Recommendation Letter List',
        description: 'Identify 3-4 potential recommenders (teachers, counselors, mentors) and note their contact information',
        category: 'Relationships',
        icon: Users,
        color: 'from-indigo-500 to-purple-500'
    }
];

export default function GetOrganized() {
    const [user, setUser] = useState(null);
    const [taskStatuses, setTaskStatuses] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const userData = await base44.auth.me();
            setUser(userData);

            // Load task statuses
            const tasks = await base44.entities.OrganizationTask.filter({ user_id: userData.id });
            const statusMap = {};
            tasks.forEach(task => {
                statusMap[task.task_slug] = task.status === 'Completed';
            });
            setTaskStatuses(statusMap);
        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Failed to load tasks');
        }
        setIsLoading(false);
    };

    const handleToggleTask = async (taskSlug) => {
        const newStatus = !taskStatuses[taskSlug];
        
        try {
            // Update local state immediately
            setTaskStatuses(prev => ({ ...prev, [taskSlug]: newStatus }));

            // Find existing task
            const existingTasks = await base44.entities.OrganizationTask.filter({
                user_id: user.id,
                task_slug: taskSlug
            });

            if (existingTasks.length > 0) {
                // Update existing
                await base44.entities.OrganizationTask.update(existingTasks[0].id, {
                    status: newStatus ? 'Completed' : 'Not Started'
                });
            } else {
                // Create new
                await base44.entities.OrganizationTask.create({
                    user_id: user.id,
                    task_slug: taskSlug,
                    status: newStatus ? 'Completed' : 'Not Started'
                });
            }

            toast.success(newStatus ? 'Task completed!' : 'Task marked as not started');
        } catch (error) {
            console.error('Error toggling task:', error);
            // Revert local state on error
            setTaskStatuses(prev => ({ ...prev, [taskSlug]: !newStatus }));
            toast.error('Failed to update task');
        }
    };

    const completedCount = Object.values(taskStatuses).filter(Boolean).length;
    const totalCount = organizationTasks.length;
    const progressPercent = Math.round((completedCount / totalCount) * 100);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center">
                    <FolderKanban className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Get Organized</h1>
                    <p className="text-gray-600">Set up systems to stay on top of your college prep journey</p>
                </div>
            </div>

            {/* Progress Card */}
            <Card className="shadow-brand border-0 rounded-brand-lg bg-gradient-to-r from-teal-50 to-cyan-50">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="font-semibold text-gray-900 text-lg">Your Progress</h3>
                            <p className="text-sm text-gray-600">{completedCount} of {totalCount} tasks completed</p>
                        </div>
                        <div className="text-3xl font-bold text-teal-600">{progressPercent}%</div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                            className="bg-gradient-to-r from-teal-500 to-cyan-500 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                </CardContent>
            </Card>

            {/* Tasks */}
            <div className="grid gap-4">
                {organizationTasks.map((task) => {
                    const Icon = task.icon;
                    const isCompleted = taskStatuses[task.slug] || false;

                    return (
                        <Card 
                            key={task.slug} 
                            className={cn(
                                "shadow-brand border-0 rounded-brand-lg transition-all duration-200 hover:shadow-xl",
                                isCompleted && "bg-green-50 border-2 border-green-200"
                            )}
                        >
                            <CardContent className="p-6">
                                <div className="flex items-start gap-4">
                                    <Checkbox
                                        checked={isCompleted}
                                        onCheckedChange={() => handleToggleTask(task.slug)}
                                        className="mt-1"
                                    />
                                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${task.color} flex items-center justify-center flex-shrink-0`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className={cn(
                                            "font-semibold text-gray-900 mb-1",
                                            isCompleted && "line-through text-gray-500"
                                        )}>
                                            {task.title}
                                        </h3>
                                        <p className="text-sm text-gray-600">{task.description}</p>
                                        <div className="mt-2">
                                            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                                {task.category}
                                            </span>
                                        </div>
                                    </div>
                                    {isCompleted && (
                                        <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Tips Card */}
            <Card className="shadow-brand border-0 rounded-brand-lg bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-blue-600" />
                        Pro Tips for Staying Organized
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>Set up email filters to automatically organize college communications</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>Use color coding in your calendar for different types of deadlines</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>Back up all important documents to cloud storage for easy access</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>Review and update your systems weekly to stay on track</span>
                        </li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}