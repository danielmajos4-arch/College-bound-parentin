import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Pillar6MentorshipTask as Task } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ExternalLink, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SEED_TASKS = {
    Identify: [
        { title: "Write down 3 academic/career goals that a mentor could help with.", description: "Clarifying your goals helps you find the right mentor and makes your first meeting more productive." },
        { title: "List 2–3 skills or gaps you want to develop with mentor guidance.", description: "Knowing what you want to learn focuses your mentorship relationship on tangible outcomes." },
    ],
    Search: [
        { title: "Explore school-based mentoring programs (HS or college).", description: "Your school is often the easiest and safest place to find structured mentorship opportunities." },
        { title: "Join a professional/student organization with mentoring opportunities.", description: "Organizations in your field of interest are great for networking and finding experienced guides." },
        { title: "Research local or college alumni associations for mentorship programs.", description: "Alumni are often eager to give back and can provide highly relevant advice." },
        { title: "Visit LinkedIn to search alumni and professionals", description: "Use LinkedIn's powerful search to find people in roles and companies you're interested in.", deep_link_url: "https://www.linkedin.com" },
    ],
    Outreach: [
        { title: "Draft a mentor introduction email template.", description: "A well-crafted template saves time and ensures you make a professional first impression." },
        { title: "Practice a 30-second introduction pitch.", description: "Be ready to confidently explain who you are, what you're doing, and what you're looking for." },
        { title: "Do a parent-student roleplay 'mentor coffee chat'.", description: "Practicing the conversation builds confidence and helps you prepare key questions." },
    ],
    Engagement: [
        { title: "Schedule a monthly check-in with mentors.", description: "Regular check-ins maintain the relationship and provide consistent opportunities for guidance." },
        { title: "Start a mentorship journal (record key lessons).", description: "Documenting advice helps you remember and act on the insights you gain." },
        { title: "Send a thank-you email after each mentor meeting.", description: "A simple thank-you note shows professionalism and appreciation, strengthening the relationship." },
    ],
    Growth: [
        { title: "Ask mentors for recommended books, projects, or connections.", description: "Leverage your mentor's experience to get curated recommendations that accelerate your growth." },
        { title: "Track all mentors in your Mentorship Tracker.", description: "Keep your network organized to manage relationships effectively." },
        { title: "Write an appreciation/update note at year-end.", description: "Keep your network warm by sharing your progress and expressing gratitude." },
    ]
};

const CATEGORIES = ["Identify", "Search", "Outreach", "Engagement", "Growth"];

export default function Checklist() {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const seedDefaultTasks = useCallback(async (userId) => {
        const tasksToCreate = [];
        CATEGORIES.forEach(category => {
            SEED_TASKS[category].forEach(task => {
                tasksToCreate.push({
                    user_id: userId,
                    category,
                    title: task.title,
                    description: task.description,
                    status: "Not Started",
                    ...(task.deep_link_url && { deep_link_url: task.deep_link_url })
                });
            });
        });
        await Task.bulkCreate(tasksToCreate);
    }, []);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);
            const existingTasks = await Task.filter({ user_id: userData.id });
            
            if (existingTasks.length === 0) {
                await seedDefaultTasks(userData.id);
                const seededTasks = await Task.filter({ user_id: userData.id });
                setTasks(seededTasks);
            } else {
                setTasks(existingTasks);
            }
        } catch (error) {
            console.error("Error loading checklist data:", error);
        }
        setIsLoading(false);
    }, [seedDefaultTasks]);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const updateTaskStatus = async (taskId, newStatus) => {
        const currentTask = tasks.find(t => t.id === taskId);
        if (!currentTask) return;
        
        await Task.update(taskId, { status: newStatus });
        setTasks(prev => prev.map(task => 
            task.id === taskId ? { ...task, status: newStatus } : task
        ));
        
        if (window.analytics) {
            window.analytics.track('pillar6_task_toggled', { task_id: taskId, status: newStatus });
        }
    };
    
    const markPillarComplete = () => {
        // Here you would log the completion event.
        // In a real app, you might also update a central progress entity.
        if (window.analytics) {
            window.analytics.track('pillar6_pillar_completed', { user_id: user.id });
        }
        alert("Pillar 6 completion has been logged!");
    };

    const getTasksByCategory = (category) => tasks.filter(task => task.category === category);
    
    const totalProgress = tasks.length > 0 ? Math.round(tasks.filter(t => t.status === 'Completed').length / tasks.length * 100) : 0;

    if (isLoading) return <p>Loading checklist...</p>;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Pillar 6 Checklist</CardTitle>
                        <CardDescription>Follow these steps to build a strong mentorship network.</CardDescription>
                    </div>
                    <Button onClick={markPillarComplete} disabled={totalProgress < 100}>
                        <CheckSquare className="w-4 h-4 mr-2" />
                        Mark Pillar Complete
                    </Button>
                </div>
                <div className="pt-4">
                    <Progress value={totalProgress} />
                    <p className="text-sm text-gray-600 mt-2">{totalProgress}% Complete</p>
                </div>
            </CardHeader>
            <CardContent>
                <Accordion type="multiple" defaultValue={CATEGORIES} className="w-full">
                    <AnimatePresence>
                        {CATEGORIES.map(category => (
                            <AccordionItem value={category} key={category}>
                                <AccordionTrigger className="text-lg font-semibold">{category}</AccordionTrigger>
                                <AccordionContent>
                                    <div className="space-y-3">
                                        {getTasksByCategory(category).map((task, index) => (
                                            <motion.div
                                                key={task.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                className="flex items-center justify-between p-3 rounded-md border bg-gray-50/50"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Checkbox
                                                        id={`task-${task.id}`}
                                                        checked={task.status === 'Completed'}
                                                        onCheckedChange={checked => updateTaskStatus(task.id, checked ? 'Completed' : 'Not Started')}
                                                    />
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <label htmlFor={`task-${task.id}`} className="cursor-pointer text-sm font-medium hover:underline">{task.title}</label>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p className="max-w-sm">{task.description}</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                </div>
                                                {task.deep_link_url && (
                                                    <Button variant="outline" size="sm" asChild>
                                                        <a href={task.deep_link_url} target="_blank" rel="noopener noreferrer">
                                                            Open Resource <ExternalLink className="w-3 h-3 ml-2" />
                                                        </a>
                                                    </Button>
                                                )}
                                            </motion.div>
                                        ))}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </AnimatePresence>
                </Accordion>
            </CardContent>
        </Card>
    );
}