
import React, { useState, useEffect, useCallback } from "react";
import { Pillar4Task } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Lightbulb,
    Info,
    ExternalLink,
    UserCheck,
    CheckCircle2
} from "lucide-react";
import PremiumGuard from '../components/auth/PremiumGuard';

const SEED_TASKS = [
    {
        title: "Watch CBP AI SAT/ACT/PSAT Prep Replays",
        description: "Access our expert-led sessions on test preparation strategies and timelines.",
        deep_link_url: createPageUrl("StrategicInsights")
    },
    {
        title: "Research 2 national SAT/ACT prep providers",
        description: "Compare costs, formats (online vs. in-person), and reviews for at least two major providers."
    },
    {
        title: "Identify one local tutoring company or independent tutor",
        description: "Look for local experts who can provide personalized, in-person support."
    },
    {
        title: "Bookmark 1–2 academic enrichment programs",
        description: "Find summer camps or after-school programs in areas of interest like STEM, writing, or coding."
    },
    {
        title: "Visit CBP AI Find a Coach page",
        description: "Explore our network of vetted test prep and academic coaches.",
        deep_link_url: createPageUrl("FindCoach")
    },
    {
        title: "Schedule an initial consultation",
        description: "Reach out to a national provider or a CBP AI coach to discuss your student's needs."
    }
];

const PROVIDERS = [
    { name: "The Princeton Review", url: "https://www.princetonreview.com" },
    { name: "Kaplan Test Prep", url: "https://www.kaptest.com" },
    { name: "Revolution Prep", url: "https://www.revolutionprep.com" },
    { name: "PrepScholar", url: "https://www.prepscholar.com" },
    { name: "Varsity Tutors", url: "https://www.varsitytutors.com" },
];

function Pillar4EnrichmentContent() {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const seedDefaultTasks = async (userId) => {
        const tasksToCreate = SEED_TASKS.map(task => ({
            user_id: userId,
            ...task
        }));
        await Pillar4Task.bulkCreate(tasksToCreate);
    };

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);
            
            const existingTasks = await Pillar4Task.filter({ user_id: userData.id });
            
            if (existingTasks.length === 0) {
                await seedDefaultTasks(userData.id);
                const seededTasks = await Pillar4Task.filter({ user_id: userData.id });
                setTasks(seededTasks);
            } else {
                setTasks(existingTasks);
            }
        } catch (error) {
            console.error("Error loading data:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const updateTaskStatus = async (taskId, newStatus) => {
        try {
            await Pillar4Task.update(taskId, { status: newStatus });
            setTasks(prev => prev.map(task => 
                task.id === taskId ? { ...task, status: newStatus } : task
            ));
            
            if (typeof window !== 'undefined' && window.analytics) {
                window.analytics.track('pillar4_task_toggled', {
                    task_id: taskId,
                    status: newStatus
                });
            }
        } catch (error) {
            console.error("Error updating task:", error);
        }
    };
    
    const handleMarkPillarComplete = () => {
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar4_pillar_completed', {
                user_id: user?.id
            });
        }
        // In a real scenario, this would write to a progress table.
        // For now, it's a client-side event.
        alert("Congratulations on completing your Pillar 4 awareness checklist!");
    };

    const totalProgress = tasks.length > 0
        ? Math.round((tasks.filter(t => t.status === 'Completed').length / tasks.length) * 100)
        : 0;

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                    <div className="space-y-4">
                        {Array(6).fill(0).map((_, i) => (
                            <div key={i} className="h-12 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
            <Link to={createPageUrl("Pillars")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700">
                <ArrowLeft className="w-4 h-4" />
                Back to 9 Pillars
            </Link>

            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900">Pillar 4: Get Academic Enrichment</h1>
                <p className="text-gray-600 text-lg">
                    A proactive approach to test prep, tutoring, and academic enrichment is key to strengthening your student's college application. This pillar helps you explore your options.
                </p>
            </div>

            <Card className="bg-gradient-to-r from-blue-50 to-teal-50 border-0 shadow-lg">
                <CardContent className="p-6">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">Awareness Checklist Progress</h3>
                            <span className="text-xl font-bold text-blue-600">{totalProgress}%</span>
                        </div>
                        <Progress value={totalProgress} className="h-3" />
                    </div>
                </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Checklist Section */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Discovery Checklist</h2>
                    <Card>
                        <CardContent className="p-6 space-y-4">
                            {tasks.map(task => (
                                <motion.div
                                    key={task.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <Checkbox
                                        id={`task-${task.id}`}
                                        checked={task.status === 'Completed'}
                                        onCheckedChange={(checked) => 
                                            updateTaskStatus(task.id, checked ? 'Completed' : 'Not Started')
                                        }
                                    />
                                    <label htmlFor={`task-${task.id}`} className={`flex-1 text-sm font-medium ${task.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                                        {task.title}
                                    </label>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Info className="w-4 h-4 text-gray-400 cursor-help" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p className="max-w-xs">{task.description}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                    {task.deep_link_url && (
                                        <Link to={task.deep_link_url} target="_blank">
                                            <Button size="sm" variant="outline" className="h-7 px-2">
                                                <ExternalLink className="w-3 h-3" />
                                            </Button>
                                        </Link>
                                    )}
                                </motion.div>
                            ))}
                        </CardContent>
                    </Card>
                    {totalProgress === 100 && (
                        <Button onClick={handleMarkPillarComplete} className="w-full bg-green-600 hover:bg-green-700">
                             <CheckCircle2 className="w-4 h-4 mr-2" />
                            Mark Pillar 4 Complete
                        </Button>
                    )}
                </div>

                {/* Resources Section */}
                <div className="space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold mb-4">National Test Prep Providers</h2>
                        <Card>
                            <CardContent className="p-4">
                                <ul className="space-y-2">
                                    {PROVIDERS.map(provider => (
                                        <li key={provider.name}>
                                            <a href={provider.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 transition-colors">
                                                <span className="font-medium text-sm text-gray-800">{provider.name}</span>
                                                <ExternalLink className="w-4 h-4 text-gray-500" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg">
                        <CardHeader>
                            <CardTitle>Ready for Personalized Help?</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="mb-4">Explore our network of vetted, expert coaches for one-on-one test prep and academic tutoring.</p>
                            <Link to={createPageUrl("FindCoach")}>
                                <Button 
                                    variant="secondary" 
                                    className="w-full bg-white text-purple-600 hover:bg-gray-100"
                                    onClick={() => {
                                        if (typeof window !== 'undefined' && window.analytics) {
                                            window.analytics.track('pillar4_coach_link_clicked', { user_id: user?.id });
                                        }
                                    }}
                                >
                                    <UserCheck className="w-4 h-4 mr-2" />
                                    Find a Coach Now
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default function Pillar4Enrichment() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Pillar 4: Enrichment">
            <Pillar4EnrichmentContent />
        </PremiumGuard>
    );
}
