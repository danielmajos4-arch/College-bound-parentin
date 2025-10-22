
import React, { useState, useEffect, useCallback } from "react";
import { Pillar3Task } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
    CheckSquare,
    Clock,
    Plus,
    Download,
    ChevronDown,
    ChevronRight,
    Calendar,
    AlertTriangle,
    Info,
    FolderOpen,
    CalendarDays,
    FileText,
    DollarSign,
    Users,
    RefreshCw,
    ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, isBefore } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import PremiumGuard from '../components/auth/PremiumGuard';

const CATEGORY_ICONS = {
    "Digital": FolderOpen,
    "Timeline": CalendarDays,
    "Tracking": FileText,
    "Financial": DollarSign,
    "Relationships": Users,
    "Weekly": RefreshCw
};

const SEED_TASKS = {
    "Digital": [
        {
            title: "Create dedicated college admissions email",
            description: "Set up a professional email address specifically for college admissions that both parent and student can access (e.g., johnsmith2028college@gmail.com)",
            order: 1
        },
        {
            title: "Set up shared digital folder system",
            description: "Create organized folders for Transcripts, Test Scores, Essays, Recommendations, Scholarships, and Financial Aid documents",
            order: 2
        },
        {
            title: "Store key identity documents",
            description: "Scan and securely store birth certificate, Social Security card, and passport in your digital system",
            order: 3
        },
        {
            title: "Centralize college logins",
            description: "Use a password manager or shared document to store all college portal logins, Common App credentials, and testing site accounts",
            order: 4
        }
    ],
    "Timeline": [
        {
            title: "Create College Prep Calendar",
            description: "Set up a shared calendar including SAT/ACT dates, AP/IB exam dates, FAFSA opening date, and major scholarship deadlines",
            order: 1
        },
        {
            title: "Build Master Deadlines Sheet",
            description: "Create a spreadsheet tracking College/Scholarship name, Deadline, Requirements, Submission Status, and Notes",
            order: 2
        }
    ],
    "Tracking": [
        {
            title: "Start College List Tracker",
            description: "Create a list of at least 5 schools with location, size, majors offered, estimated cost, and application deadlines",
            order: 1
        },
        {
            title: "Create Scholarship Tracker",
            description: "Build a system to track scholarship name, website, eligibility requirements, deadline, and application status",
            order: 2
        }
    ],
    "Financial": [
        {
            title: "Collect tax and financial documents",
            description: "Gather W-2s, tax returns, bank statements, and business/investment forms needed for financial aid applications",
            order: 1
        },
        {
            title: "Organize financial documents folder",
            description: "Create a dedicated 'College Costs' folder for all documents needed for FAFSA and CSS Profile",
            order: 2
        },
        {
            title: "Run Net Price Calculators",
            description: "Use Net Price Calculators for 2-3 target colleges and save the results for comparison",
            order: 3
        }
    ],
    "Relationships": [
        {
            title: "Draft Recommender List",
            description: "Create a list of potential recommenders (teachers, coaches, mentors) with their email addresses and notes about your student's relationship with them",
            order: 1
        },
        {
            title: "Start Counselor Notes document",
            description: "Create a document to log advice, recommendations, and key information from school counselor meetings",
            order: 2
        }
    ],
    "Weekly": [
        {
            title: "Schedule Weekly College Check-In",
            description: "Block 15-30 minutes each week for a focused college prep discussion with your child",
            order: 1
        },
        {
            title: "Divide responsibilities clearly",
            description: "Establish clear roles: Parent manages organizational systems, student tracks and completes upcoming tasks",
            order: 2
        }
    ]
};

function Pillar3ChecklistContent() {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [openSections, setOpenSections] = useState({});
    const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
    const [newTask, setNewTask] = useState({
        category: "",
        title: "",
        description: "",
        due_date: ""
    });

    const seedDefaultTasks = async (userId) => {
        const tasksToCreate = [];
        
        Object.entries(SEED_TASKS).forEach(([category, categoryTasks]) => {
            categoryTasks.forEach(task => {
                tasksToCreate.push({
                    user_id: userId,
                    category,
                    title: task.title,
                    description: task.description,
                    status: "Not Started",
                    is_custom: false,
                    order: task.order
                });
            });
        });
        
        await Promise.all(tasksToCreate.map(task => Pillar3Task.create(task)));
    };

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);
            
            const existingTasks = await Pillar3Task.filter({ user_id: userData.id });
            
            if (existingTasks.length === 0) {
                await seedDefaultTasks(userData.id);
                const seededTasks = await Pillar3Task.filter({ user_id: userData.id });
                setTasks(seededTasks);
            } else {
                setTasks(existingTasks);
            }
            
            const sections = {};
            Object.keys(CATEGORY_ICONS).forEach(category => {
                sections[category] = true;
            });
            setOpenSections(sections);
            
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
            await Pillar3Task.update(taskId, { status: newStatus });
            setTasks(prev => prev.map(task => 
                task.id === taskId ? { ...task, status: newStatus } : task
            ));
            
            if (typeof window !== 'undefined' && window.analytics) {
                window.analytics.track('pillar3_task_checked', {
                    task_id: taskId,
                    new_status: newStatus
                });
                
                if (newStatus === 'Completed') {
                    window.analytics.track('pillar3_task_completed', {
                        task_id: taskId
                    });
                }
            }
        } catch (error) {
            console.error("Error updating task:", error);
        }
    };

    const updateTaskNotes = async (taskId, notes) => {
        try {
            await Pillar3Task.update(taskId, { notes });
            setTasks(prev => prev.map(task => 
                task.id === taskId ? { ...task, notes } : task
            ));
        } catch (error) {
            console.error("Error updating task notes:", error);
        }
    };

    const addCustomTask = async () => {
        if (!newTask.category || !newTask.title || !newTask.description) return;
        
        try {
            const taskData = {
                user_id: user.id,
                category: newTask.category,
                title: newTask.title,
                description: newTask.description,
                status: "Not Started",
                is_custom: true,
                order: 999,
                ...(newTask.due_date && { due_date: newTask.due_date })
            };
            
            const createdTask = await Pillar3Task.create(taskData);
            setTasks(prev => [...prev, createdTask]);
            
            setNewTask({ category: "", title: "", description: "", due_date: "" });
            setIsAddTaskOpen(false);
            
            if (typeof window !== 'undefined' && window.analytics) {
                window.analytics.track('pillar3_custom_task_added', {
                    category: newTask.category,
                    title: newTask.title
                });
            }
        } catch (error) {
            console.error("Error adding custom task:", error);
        }
    };

    const markCategoryComplete = async (category) => {
        const categoryTasks = tasks.filter(task => task.category === category);
        
        try {
            await Promise.all(
                categoryTasks
                    .filter(task => task.status !== 'Completed')
                    .map(task => Pillar3Task.update(task.id, { status: 'Completed' }))
            );
            
            setTasks(prev => prev.map(task => 
                task.category === category ? { ...task, status: 'Completed' } : task
            ));
        } catch (error) {
            console.error("Error marking category complete:", error);
        }
    };

    const exportToPDF = () => {
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar3_export_pdf', {
                user_id: user?.id,
                total_tasks: tasks.length,
                completed_tasks: tasks.filter(t => t.status === 'Completed').length
            });
        }
        
        window.print();
    };

    const toggleSection = (category) => {
        setOpenSections(prev => ({
            ...prev,
            [category]: !prev[category]
        }));
    };

    const getTasksByCategory = (category) => {
        return tasks
            .filter(task => task.category === category)
            .sort((a, b) => a.order - b.order);
    };

    const getTotalProgress = () => {
        if (tasks.length === 0) return 0;
        const completed = tasks.filter(task => task.status === 'Completed').length;
        return Math.round((completed / tasks.length) * 100);
    };

    const getCategoryProgress = (category) => {
        const categoryTasks = getTasksByCategory(category);
        if (categoryTasks.length === 0) return 0;
        const completed = categoryTasks.filter(task => task.status === 'Completed').length;
        return Math.round((completed / categoryTasks.length) * 100);
    };

    const isOverdue = (dueDate) => {
        if (!dueDate) return false;
        return isBefore(new Date(dueDate), new Date());
    };

    const allTasksCompleted = tasks.length > 0 && tasks.every(task => task.status === 'Completed');

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="space-y-4">
                        {Array(6).fill(0).map((_, i) => (
                            <div key={i} className="h-20 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
                <Link to={createPageUrl("Pillars")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700">
                    <ArrowLeft className="w-4 h-4" />
                    Back to 9 Pillars
                </Link>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Pillar 3: Get Organized</h1>
                        <p className="text-gray-600">Your comprehensive checklist for college prep organization</p>
                    </div>
                    <div className="flex gap-3">
                        <Button onClick={exportToPDF} variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Export PDF
                        </Button>
                        <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Custom Task
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add Custom Task</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="category">Category</Label>
                                        <Select value={newTask.category} onValueChange={(value) => setNewTask({...newTask, category: value})}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.keys(CATEGORY_ICONS).map(cat => (
                                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label htmlFor="title">Task Title</Label>
                                        <Input
                                            id="title"
                                            value={newTask.title}
                                            onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                                            placeholder="Enter task title"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea
                                            id="description"
                                            value={newTask.description}
                                            onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                                            placeholder="Describe the task"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="due_date">Due Date (Optional)</Label>
                                        <Input
                                            id="due_date"
                                            type="date"
                                            value={newTask.due_date}
                                            onChange={(e) => setNewTask({...newTask, due_date: e.target.value})}
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="outline" onClick={() => setIsAddTaskOpen(false)}>
                                            Cancel
                                        </Button>
                                        <Button onClick={addCustomTask}>
                                            Add Task
                                        </Button>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <Card className="bg-gradient-to-r from-blue-50 to-teal-50 border-0 shadow-lg">
                    <CardContent className="p-6">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Overall Progress</h3>
                                <Badge variant={allTasksCompleted ? "default" : "secondary"} 
                                       className={allTasksCompleted ? "bg-green-600" : ""}>
                                    {getTotalProgress()}% Complete
                                </Badge>
                            </div>
                            <Progress value={getTotalProgress()} className="h-4" />
                            <p className="text-gray-600">
                                {allTasksCompleted ? 
                                    "🎉 Congratulations! You've completed all organization tasks!" :
                                    `${tasks.filter(t => t.status === 'Completed').length} of ${tasks.length} tasks completed`
                                }
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                {Object.keys(CATEGORY_ICONS).map(category => {
                    const categoryTasks = getTasksByCategory(category);
                    const categoryProgress = getCategoryProgress(category);
                    const CategoryIcon = CATEGORY_ICONS[category];
                    const isOpen = openSections[category];
                    const allCategoryComplete = categoryTasks.every(task => task.status === 'Completed');

                    return (
                        <Card key={category} className="border-0 shadow-lg">
                            <Collapsible open={isOpen} onOpenChange={() => toggleSection(category)}>
                                <CollapsibleTrigger asChild>
                                    <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <CategoryIcon className="w-6 h-6 text-blue-600" />
                                                <div>
                                                    <CardTitle className="text-xl">{category}</CardTitle>
                                                    <p className="text-sm text-gray-600">
                                                        {categoryTasks.filter(t => t.status === 'Completed').length} of {categoryTasks.length} completed
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                        <div 
                                                            className="h-full bg-blue-600 transition-all duration-300"
                                                            style={{ width: `${categoryProgress}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm font-medium">{categoryProgress}%</span>
                                                </div>
                                                {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                                            </div>
                                        </div>
                                    </CardHeader>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    <CardContent className="pt-0">
                                        <div className="space-y-4">
                                            {!allCategoryComplete && (
                                                <Button 
                                                    onClick={() => markCategoryComplete(category)}
                                                    variant="outline"
                                                    size="sm"
                                                    className="mb-4"
                                                >
                                                    <CheckSquare className="w-4 h-4 mr-2" />
                                                    Mark All Complete
                                                </Button>
                                            )}
                                            
                                            <AnimatePresence>
                                                {categoryTasks.map((task) => (
                                                    <motion.div
                                                        key={task.id}
                                                        initial={{ opacity: 0, y: 20 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className={`p-4 rounded-lg border transition-all duration-200 ${
                                                            task.status === 'Completed' 
                                                                ? 'border-green-200 bg-green-50' 
                                                                : 'border-gray-200 bg-white hover:shadow-md'
                                                        }`}
                                                    >
                                                        <div className="space-y-3">
                                                            <div className="flex items-start gap-4">
                                                                <Checkbox
                                                                    checked={task.status === 'Completed'}
                                                                    onCheckedChange={(checked) => 
                                                                        updateTaskStatus(task.id, checked ? 'Completed' : 'Not Started')
                                                                    }
                                                                    className="mt-1"
                                                                />
                                                                <div className="flex-1 space-y-2">
                                                                    <div className="flex items-start justify-between">
                                                                        <div className="flex-1">
                                                                            <h4 className={`font-semibold ${
                                                                                task.status === 'Completed' 
                                                                                    ? 'line-through text-gray-500' 
                                                                                    : 'text-gray-900'
                                                                            }`}>
                                                                                {task.title}
                                                                                {task.is_custom && (
                                                                                    <Badge variant="secondary" className="ml-2 text-xs">
                                                                                        Custom
                                                                                    </Badge>
                                                                                )}
                                                                            </h4>
                                                                            <TooltipProvider>
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <p className="text-gray-600 text-sm cursor-help">
                                                                                            {task.description.length > 100 
                                                                                                ? `${task.description.substring(0, 100)}...` 
                                                                                                : task.description
                                                                                            }
                                                                                        </p>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent>
                                                                                        <p className="max-w-xs">{task.description}</p>
                                                                                    </TooltipContent>
                                                                                </Tooltip>
                                                                            </TooltipProvider>
                                                                        </div>
                                                                        
                                                                        <div className="flex items-center gap-2 ml-4">
                                                                            {task.due_date && (
                                                                                <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
                                                                                    isOverdue(task.due_date) 
                                                                                        ? 'bg-red-100 text-red-800' 
                                                                                        : 'bg-gray-100 text-gray-600'
                                                                                }`}>
                                                                                    {isOverdue(task.due_date) && <AlertTriangle className="w-3 h-3" />}
                                                                                    <Calendar className="w-3 h-3" />
                                                                                    {format(new Date(task.due_date), 'MMM d')}
                                                                                </div>
                                                                            )}
                                                                            
                                                                            <Select 
                                                                                value={task.status} 
                                                                                onValueChange={(value) => updateTaskStatus(task.id, value)}
                                                                            >
                                                                                <SelectTrigger className="w-32 h-8">
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value="Not Started">Not Started</SelectItem>
                                                                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                                                                    <SelectItem value="Completed">Completed</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                    </div>
                                                                    
                                                                    <div>
                                                                        <Textarea
                                                                            placeholder="Add notes..."
                                                                            value={task.notes || ""}
                                                                            onChange={(e) => updateTaskNotes(task.id, e.target.value)}
                                                                            className="h-20 text-sm"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    </CardContent>
                                </CollapsibleContent>
                            </Collapsible>
                        </Card>
                    );
                })}
            </div>

            {allTasksCompleted && (
                <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-6 text-center">
                        <CheckSquare className="w-12 h-12 text-green-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-green-900 mb-2">
                            🎉 Pillar 3 Complete!
                        </h3>
                        <p className="text-green-700 mb-4">
                            Excellent work! You've organized all the essential systems for college preparation.
                        </p>
                        <Link to={createPageUrl("Pillar4")}>
                            <Button className="bg-green-600 hover:bg-green-700">
                                Continue to Pillar 4
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default function Pillar3Checklist() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Pillar 3: Get Organized">
            <Pillar3ChecklistContent />
        </PremiumGuard>
    );
}
