
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Pillar2InformedTask } from "@/api/entities";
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
    Film, Clock, Plus, Download, ChevronDown, ChevronRight, Calendar, AlertTriangle, Info, FolderOpen, CalendarDays, FileText, DollarSign, Users, RefreshCw, ExternalLink, Search, ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, isBefore, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";
import PremiumGuard from '../components/auth/PremiumGuard'; // Added import for PremiumGuard

const CATEGORY_ICONS = {
    "Replays": Film,
    "Begin": CalendarDays,
    "Requirements": FileText,
    "Timeline": Clock,
    "Primary": FolderOpen,
    "Secondary": Users,
    "Tertiary": RefreshCw,
    "Habits": RefreshCw,
};

const SEED_TASKS = [
    // Replays
    { category: "Replays", title: "Watch: Begin with End in Mind", description: "Watch the foundational replay on defining your goals.", deep_link_url: createPageUrl("StrategicInsights"), reference_slug: "insight-begin" },
    { category: "Replays", title: "Watch: College Requirements & Tracking", description: "Learn how to track academic progress against college requirements.", deep_link_url: createPageUrl("StrategicInsights"), reference_slug: "insight-reqs" },
    { category: "Replays", title: "Watch: College Admissions Timeline", description: "Understand the year-by-year timeline for college admissions.", deep_link_url: createPageUrl("StrategicInsights"), reference_slug: "insight-timeline" },
    { category: "Replays", title: "Watch: Primary Factors in Admissions", description: "Discover the most important factors in college admissions.", deep_link_url: createPageUrl("StrategicInsights"), reference_slug: "insight-primary" },
    { category: "Replays", title: "Watch: Secondary Factors in Admissions", description: "Learn about the secondary factors that can make a difference.", deep_link_url: createPageUrl("StrategicInsights"), reference_slug: "insight-secondary" },
    { category: "Replays", title: "Watch: Tertiary Factors in Admissions", description: "Understand the role of tertiary factors in a holistic review.", deep_link_url: createPageUrl("StrategicInsights"), reference_slug: "insight-tertiary" },

    // Begin with End in Mind
    { category: "Begin", title: "Define 3–5 desired outcomes together", description: "Discuss and list potential majors, types of schools (e.g., large vs. small, urban vs. rural), and desired lifestyle goals for the college experience." },
    { category: "Begin", title: "Create a simple College Vision Board", description: "Use a tool like Google Slides, Canva, or a physical board to visually represent college goals and aspirations." },
    { category: "Begin", title: "Identify 2–3 role models; discuss their paths", description: "Research professionals or alumni in fields of interest and talk about the educational paths they took." },

    // College Requirements & Tracking
    { category: "Requirements", title: "Meet school counselor", description: "Schedule a meeting to confirm high school graduation requirements and what courses are needed for college-readiness." },
    { category: "Requirements", title: "Build/Update a High School Course Tracker", description: "Create a spreadsheet to track completed and planned courses, credits earned, GPA, and academic rigor." },
    { category: "Requirements", title: "Gather admission requirements for 3 target colleges", description: "Visit the admissions websites of three colleges of interest and document their required GPA, test scores, and coursework." },

    // Admissions Timeline
    { category: "Timeline", title: "Download a Year-by-Year Admissions Timeline", description: "Find a timeline template relevant to your child's graduation year and save it to your shared digital folder." },
    { category: "Timeline", title: "Add major milestones to family calendar", description: "Add key dates like standardized tests (SAT/ACT), application deadlines, FAFSA opening, and scholarship deadlines to your shared calendar." },
    { category: "Timeline", title: "Confirm target graduation year and align plan", description: "Double-check your child's expected graduation year and ensure your timeline matches." },

    // Primary Factors
    { category: "Primary", title: "Set up weekly/bi-weekly grade check-ins", description: "Establish a routine to review grades and academic progress together." },
    { category: "Primary", title: "Evaluate options for rigorous coursework", description: "Explore opportunities for AP, IB, Honors, or Dual Enrollment courses available at the school." },
    { category: "Primary", title: "Start an Academic Brag Sheet", description: "Create a document to log all academic awards, honors, and significant achievements." },

    // Secondary Factors
    { category: "Secondary", title: "Choose 1–2 extracurriculars to pursue deeply", description: "Focus on depth over breadth. Encourage commitment to a few meaningful activities." },
    { category: "Secondary", title: "Start a Service/Volunteer log", description: "Track hours, organizations, responsibilities, and impact for community service activities." },
    { category: "Secondary", title: "Identify one potential leadership role to pursue", description: "Look for opportunities to take on more responsibility in a club, team, or project." },

    // Tertiary Factors
    { category: "Tertiary", title: "List personal interests/hobbies outside academics", description: "Document passions and interests that showcase personality and character." },
    { category: "Tertiary", title: "Document experiences", description: "Keep a record of internships, summer programs, jobs, and significant travel experiences." },
    { category: "Tertiary", title: "Collect family/community stories for future essays", description: "Jot down meaningful anecdotes and stories that could be used in application essays." },

    // Weekly/Monthly Habits
    { category: "Habits", title: "Schedule a monthly review of the Course/Requirements tracker", description: "Set a recurring calendar event to ensure the academic tracker stays up to date." },
    { category: "Habits", title: "Hold a post-replay debrief (15 min)", description: "After watching a Strategic Insights video, spend 15 minutes discussing key takeaways." },
    { category: "Habits", title: "Encourage the student to journal reflections monthly", description: "Promote self-reflection on their progress, challenges, and goals in the college prep journey." }
];

const TaskItem = ({ task, onUpdate, isOverdue }) => {
    const [notes, setNotes] = useState(task.notes || "");
    const [isCompleted, setIsCompleted] = useState(task.status === "Completed");

    const handleCheckboxChange = (checked) => {
        const newStatus = checked ? "Completed" : "Not Started";
        setIsCompleted(checked);
        onUpdate({ ...task, status: newStatus });
        console.log('ANALYTICS: pillar2_informed_task_toggled', { taskId: task.id, newStatus });
    };

    const handleNotesChange = (e) => {
        setNotes(e.target.value);
    };

    const handleNotesBlur = () => {
        if (notes !== task.notes) {
            onUpdate({ ...task, notes });
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-lg border transition-all duration-300 ${isCompleted ? 'bg-green-50 border-green-200' : 'bg-white'}`}
        >
            <div className="flex items-start gap-4">
                <Checkbox
                    id={`task-${task.id}`}
                    checked={isCompleted}
                    onCheckedChange={handleCheckboxChange}
                    className="mt-1 flex-shrink-0"
                />
                <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                        <label
                            htmlFor={`task-${task.id}`}
                            className={`font-medium cursor-pointer ${isCompleted ? 'line-through text-gray-500' : 'text-gray-800'}`}
                        >
                            {task.title}
                        </label>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                            {isOverdue && <Badge variant="destructive">Overdue</Badge>}
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Info className="w-4 h-4 text-gray-400 cursor-pointer" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="max-w-xs">{task.description}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                            {task.deep_link_url && (
                                <Button asChild variant="outline" size="sm">
                                    <Link to={task.deep_link_url} target="_blank">
                                        <ExternalLink className="w-3 h-3 mr-1" /> Open
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>
                    <Textarea
                        placeholder="Add notes..."
                        value={notes}
                        onChange={handleNotesChange}
                        onBlur={handleNotesBlur}
                        className="text-sm bg-gray-50"
                    />
                </div>
            </div>
        </motion.div>
    );
};

function Pillar2InformedContent() { // Renamed the main component to Pillar2InformedContent
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [openSections, setOpenSections] = useState({});
    const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
    const [newTask, setNewTask] = useState({
        category: "Habits",
        title: "",
        description: "",
        due_date: ""
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    const seedDefaultTasks = async (userId) => {
        const tasksToCreate = SEED_TASKS.map(task => ({
            ...task,
            user_id: userId,
            status: "Not Started",
            is_custom: false,
        }));

        try {
            await Pillar2InformedTask.bulkCreate(tasksToCreate);
        } catch (error) {
            console.error("Error bulk-creating tasks. Trying one by one.", error);
            // Fallback to individual creation if bulk fails
            for (const task of tasksToCreate) {
                try {
                    const existing = await Pillar2InformedTask.filter({user_id: userId, title: task.title});
                    if(existing.length === 0) {
                        await Pillar2InformedTask.create(task);
                    }
                } catch (e) {
                     console.error("Error creating individual task:", task.title, e);
                }
            }
        }
    };

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            let userTasks = await Pillar2InformedTask.filter({ user_id: userData.id });

            if (userTasks.length === 0) {
                await seedDefaultTasks(userData.id);
                userTasks = await Pillar2InformedTask.filter({ user_id: userData.id });
            }

            // Auto-completion from replay
            const watchedSlug = localStorage.getItem('last_watched_replay_slug');
            if (watchedSlug) {
                const taskToComplete = userTasks.find(t => t.reference_slug === watchedSlug && t.status !== 'Completed');
                if (taskToComplete) {
                    await Pillar2InformedTask.update(taskToComplete.id, { status: "Completed" });
                    userTasks = userTasks.map(t => t.id === taskToComplete.id ? { ...t, status: 'Completed' } : t);
                    console.log('ANALYTICS: pillar2_informed_task_autocomplete', { reference_slug: watchedSlug });
                }
                localStorage.removeItem('last_watched_replay_slug');
            }

            setTasks(userTasks);

            const sections = {};
            Object.keys(CATEGORY_ICONS).forEach(category => { sections[category] = true; });
            setOpenSections(sections);

        } catch (error) {
            console.error("Error loading data:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleTaskUpdate = async (updatedTask) => {
        try {
            await Pillar2InformedTask.update(updatedTask.id, {
                status: updatedTask.status,
                notes: updatedTask.notes,
                due_date: updatedTask.due_date,
            });
            setTasks(currentTasks =>
                currentTasks.map(t => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t))
            );
        } catch (error) {
            console.error("Error updating task:", error);
        }
    };
    
    const handleAddTask = async (e) => {
        e.preventDefault();
        if (!newTask.title || !newTask.category) return;
        try {
            const createdTask = await Pillar2InformedTask.create({
                ...newTask,
                user_id: user.id,
                is_custom: true,
                status: "Not Started"
            });
            setTasks([...tasks, createdTask]);
            setIsAddTaskOpen(false);
            setNewTask({ category: "Habits", title: "", description: "", due_date: "" });
            console.log('ANALYTICS: pillar2_informed_custom_task_added');
        } catch (error) {
            console.error("Error adding custom task:", error);
        }
    };
    
    const handleExport = () => {
        console.log('ANALYTICS: pillar2_informed_export_pdf');
        window.print();
    };

    const groupedTasks = useMemo(() => {
        const grouped = {};
        Object.keys(CATEGORY_ICONS).forEach(cat => grouped[cat] = []);

        tasks.forEach(task => {
            if (grouped[task.category]) {
                grouped[task.category].push(task);
            }
        });

        return grouped;
    }, [tasks]);
    
    const filteredGroupedTasks = useMemo(() => {
        if (!searchTerm && filterStatus === 'All') return groupedTasks;

        const filtered = {};
        for (const category in groupedTasks) {
            filtered[category] = groupedTasks[category].filter(task => {
                const statusMatch = filterStatus === 'All' || task.status === filterStatus;
                const searchMatch = searchTerm === '' || 
                                    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    task.description.toLowerCase().includes(searchTerm.toLowerCase());
                return statusMatch && searchMatch;
            });
        }
        return filtered;
    }, [groupedTasks, searchTerm, filterStatus]);

    const totalTasks = tasks.length;
    const completedTasksCount = tasks.filter(t => t.status === "Completed").length;
    const progress = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

    const toggleSection = (category) => {
        setOpenSections(prev => ({ ...prev, [category]: !prev[category] }));
    };

    if (isLoading) {
        return <div className="p-8"><Skeleton className="h-64" /></div>;
    }

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
            <Link to={createPageUrl("Pillars")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4 no-print">
                <ArrowLeft className="w-4 h-4" />
                Back to 9 Pillars
            </Link>
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .printable-area, .printable-area * { visibility: visible; }
                    .printable-area { position: absolute; left: 0; top: 0; width: 100%; }
                    .no-print { display: none !important; }
                    .print-break-inside-avoid { page-break-inside: avoid; }
                }
            `}</style>

            <div className="printable-area">
                <Card className="shadow-lg border-0">
                    <CardHeader className="flex flex-row items-center justify-between no-print">
                        <div>
                             <h1 className="text-2xl font-bold text-gray-900">Pillar 2: Get Informed Checklist</h1>
                             <p className="text-gray-600">Convert learning into action and track your progress.</p>
                        </div>
                         <Button onClick={handleExport} variant="outline" className="ml-4">
                            <Download className="w-4 h-4 mr-2" />
                            Export to PDF
                        </Button>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="mb-6 space-y-2">
                            <div className="flex justify-between items-center">
                                <Label>Overall Progress</Label>
                                <span className="font-bold text-lg text-blue-600">{progress}%</span>
                            </div>
                            <Progress value={progress} />
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-4 mb-6 no-print">
                            <div className="relative flex-grow">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input 
                                    placeholder="Search tasks..." 
                                    className="pl-10"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger className="w-full sm:w-[180px]">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="All">All Statuses</SelectItem>
                                    <SelectItem value="Not Started">Not Started</SelectItem>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="Completed">Completed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-4">
                            {Object.entries(filteredGroupedTasks).map(([category, categoryTasks]) => {
                                if (categoryTasks.length === 0 && (searchTerm || filterStatus !== 'All')) return null;

                                const CategoryIcon = CATEGORY_ICONS[category] || FolderOpen;
                                const totalInCategory = groupedTasks[category].length;
                                const completedInCategory = groupedTasks[category].filter(t => t.status === "Completed").length;
                                const isCategoryComplete = totalInCategory > 0 && totalInCategory === completedInCategory;
                                
                                return (
                                    <Collapsible
                                        key={category}
                                        open={openSections[category]}
                                        onOpenChange={() => toggleSection(category)}
                                        className="border rounded-lg print-break-inside-avoid"
                                    >
                                        <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-gray-50 rounded-t-lg">
                                            <div className="flex items-center gap-3">
                                                <CategoryIcon className="w-5 h-5 text-blue-600" />
                                                <h3 className="text-lg font-semibold">{category}</h3>
                                                <Badge variant="secondary">{completedInCategory}/{totalInCategory}</Badge>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {isCategoryComplete && <Badge className="bg-green-100 text-green-800">Complete</Badge>}
                                                {openSections[category] ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                                            </div>
                                        </CollapsibleTrigger>
                                        <CollapsibleContent className="p-4 pt-0">
                                            {categoryTasks.length > 0 ? (
                                                <div className="space-y-3">
                                                    <AnimatePresence>
                                                        {categoryTasks.map(task => {
                                                            const isOverdue = task.due_date && task.status !== 'Completed' && isBefore(parseISO(task.due_date), new Date());
                                                            return <TaskItem key={task.id} task={task} onUpdate={handleTaskUpdate} isOverdue={isOverdue} />;
                                                        })}
                                                    </AnimatePresence>
                                                </div>
                                            ) : <p className="text-sm text-gray-500 text-center py-4">No tasks match your current filters.</p>}
                                        </CollapsibleContent>
                                    </Collapsible>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen} >
                <DialogTrigger asChild>
                     <Button className="fixed bottom-8 right-8 shadow-lg rounded-full h-14 w-14 no-print">
                        <Plus className="w-6 h-6" />
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Custom Task</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddTask} className="space-y-4">
                        <div>
                            <Label htmlFor="task-title">Task Title</Label>
                            <Input id="task-title" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} required />
                        </div>
                        <div>
                            <Label htmlFor="task-desc">Description</Label>
                            <Textarea id="task-desc" value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} />
                        </div>
                        <div>
                            <Label htmlFor="task-category">Category</Label>
                            <Select value={newTask.category} onValueChange={cat => setNewTask({...newTask, category: cat})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(CATEGORY_ICONS).map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="task-due-date">Due Date</Label>
                            <Input id="task-due-date" type="date" value={newTask.due_date} onChange={e => setNewTask({...newTask, due_date: e.target.value})} />
                        </div>
                        <div className="flex justify-end gap-2">
                             <Button type="button" variant="outline" onClick={() => setIsAddTaskOpen(false)}>Cancel</Button>
                             <Button type="submit">Add Task</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default function Pillar2Informed() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Pillar 2: Get Informed">
            <Pillar2InformedContent />
        </PremiumGuard>
    );
}
