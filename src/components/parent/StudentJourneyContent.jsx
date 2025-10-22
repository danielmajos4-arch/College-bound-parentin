import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
    Map as MapIcon, 
    Target, 
    Calendar, 
    CheckCircle2, 
    Circle,
    ChevronRight,
    AlertTriangle,
    Clock,
    User,
    Users as UsersIcon,
    Filter
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO, isValid } from 'date-fns';

// ============================================================================
// DEFENSIVE HELPERS
// ============================================================================

const asArr = v => (Array.isArray(v) ? v : []);

// Updated stage configuration matching new schema
const JOURNEY_STAGES = {
    middle: {
        title: 'Middle School Foundation',
        icon: Target,
        color: 'from-purple-500 to-pink-500',
        sections: [
            { key: 'passions', title: 'Explore Passions', icon: '🎯' },
            { key: 'skills', title: 'Build Skills', icon: '💪' }
        ]
    },
    hs: {
        title: 'High School Excellence',
        icon: Target,
        color: 'from-blue-500 to-cyan-500',
        sections: [
            { key: 'courses', title: 'Course Selection & Rigor', icon: '📖' },
            { key: 'testing', title: 'Standardized Testing', icon: '✍️' },
            { key: 'activities', title: 'Extracurriculars & Leadership', icon: '🏆' },
            { key: 'summer', title: 'Summer Experiences', icon: '☀️' }
        ]
    },
    ug_admissions: {
        title: 'College Admissions',
        icon: Target,
        color: 'from-green-500 to-emerald-500',
        sections: [
            { key: 'college_list', title: 'College List Building', icon: '🎓' },
            { key: 'essays', title: 'Essay Writing', icon: '✏️' },
            { key: 'applications', title: 'Application Submission', icon: '📤' },
            { key: 'financial_aid', title: 'Financial Aid', icon: '💰' }
        ]
    },
    ug_success: {
        title: 'Undergraduate Success',
        icon: Target,
        color: 'from-indigo-500 to-purple-500',
        sections: [
            { key: 'transition', title: 'College Transition', icon: '🚀' },
            { key: 'study_skills', title: 'Study Skills & Academics', icon: '📚' },
            { key: 'engagement', title: 'Campus Engagement', icon: '🤝' },
            { key: 'financial_health', title: 'Financial Health', icon: '💵' },
            { key: 'internships', title: 'Internships & Career Prep', icon: '💼' }
        ]
    },
    grad_admissions: {
        title: 'Graduate School Admissions',
        icon: Target,
        color: 'from-orange-500 to-red-500',
        sections: [
            { key: 'prereqs', title: 'Prerequisites & GPA', icon: '📋' },
            { key: 'testing', title: 'Graduate Testing (GRE/GMAT/MCAT/LSAT)', icon: '🧪' },
            { key: 'experiences', title: 'Research & Professional Experience', icon: '🔬' },
            { key: 'statements', title: 'Personal Statements', icon: '📝' },
            { key: 'applications', title: 'Applications', icon: '📬' },
            { key: 'funding', title: 'Funding & Scholarships', icon: '🎖️' }
        ]
    },
    grad_success: {
        title: 'Graduate School Success',
        icon: Target,
        color: 'from-teal-500 to-cyan-500',
        sections: [
            { key: 'transition', title: 'Transition to Grad School', icon: '🎯' },
            { key: 'research', title: 'Research & Thesis', icon: '🔍' },
            { key: 'professional_development', title: 'Professional Development', icon: '📈' },
            { key: 'financial_health', title: 'Financial Management', icon: '💳' }
        ]
    },
    career: {
        title: 'Career Achievement',
        icon: Target,
        color: 'from-yellow-500 to-amber-500',
        sections: [
            { key: 'accomplished', title: 'Career Success', icon: '🏆' }
        ]
    }
};

// Helper function to group tasks by month
const groupTasksByMonth = (tasks) => {
    const grouped = new Map();
    
    (tasks ?? []).forEach(task => {
        if (task.due_date) {
            try {
                const date = parseISO(task.due_date);
                if (isValid(date)) {
                    const monthKey = format(date, 'yyyy-MM');
                    const monthLabel = format(date, 'MMMM yyyy');
                    
                    if (!grouped.has(monthKey)) {
                        grouped.set(monthKey, {
                            label: monthLabel,
                            tasks: []
                        });
                    }
                    grouped.get(monthKey).tasks.push(task);
                }
            } catch (error) {
                console.error('Error parsing date:', task.due_date, error);
            }
        }
    });
    
    // Sort by month key
    return Array.from(grouped.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => value);
};

const getPriorityColor = (priority) => {
    const p = String(priority || 'Med');
    const colors = {
        High: "bg-red-100 text-red-800 border-red-200",
        Med: "bg-yellow-100 text-yellow-800 border-yellow-200",
        Low: "bg-green-100 text-green-800 border-green-200"
    };
    return colors[p] || colors.Med;
};

const getPriorityIcon = (priority) => {
    const p = String(priority || 'Med');
    const icons = {
        High: AlertTriangle,
        Med: Clock,
        Low: CheckCircle2
    };
    const IconComponent = icons[p] || Clock;
    return <IconComponent className="w-3 h-3" />;
};

const getAssigneeIcon = (assignee) => {
    const a = String(assignee || 'both').toLowerCase();
    if (a === 'parent') return <User className="w-3 h-3" />;
    if (a === 'student') return <User className="w-3 h-3" />;
    return <UsersIcon className="w-3 h-3" />;
};

const getAssigneeLabel = (assignee) => {
    const a = String(assignee || 'both').toLowerCase();
    if (a === 'parent') return 'Parent';
    if (a === 'student') return 'Student';
    return 'Both';
};

const getAssigneeColor = (assignee) => {
    const a = String(assignee || 'both').toLowerCase();
    if (a === 'parent') return 'bg-purple-100 text-purple-800 border-purple-200';
    if (a === 'student') return 'bg-blue-100 text-blue-800 border-blue-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
};

export default function StudentJourneyContent({ 
    student, 
    roadmapPlan, 
    timelineTasks, 
    journeyProgress, 
    onToggleTask 
}) {
    const [expandedStages, setExpandedStages] = useState(new Set(['hs']));
    const [expandedSections, setExpandedSections] = useState(new Set());
    const [assigneeFilter, setAssigneeFilter] = useState('All');
    const [showCompleted, setShowCompleted] = useState(false);

    const toggleStage = (stageKey) => {
        setExpandedStages(prev => {
            const newSet = new Set(prev);
            if (newSet.has(stageKey)) {
                newSet.delete(stageKey);
            } else {
                newSet.add(stageKey);
            }
            return newSet;
        });
    };

    const toggleSection = (sectionKey) => {
        setExpandedSections(prev => {
            const newSet = new Set(prev);
            if (newSet.has(sectionKey)) {
                newSet.delete(sectionKey);
            } else {
                newSet.add(sectionKey);
            }
            return newSet;
        });
    };

    // Group tasks by stage and section - DEFENSIVE
    const groupedTasks = useCallback(() => {
        const result = {};
        
        Object.keys(JOURNEY_STAGES).forEach(stageKey => {
            result[stageKey] = {};
            (JOURNEY_STAGES[stageKey].sections ?? []).forEach(section => {
                result[stageKey][section.key] = [];
            });
        });

        (timelineTasks ?? []).forEach(task => {
            if (task.stage_key) {
                const [stageKey, sectionKey] = task.stage_key.split('.');
                if (result[stageKey] && result[stageKey][sectionKey]) {
                    const isDone = (journeyProgress ?? {})[task.task_id]?.done || false;
                    result[stageKey][sectionKey].push({ ...task, done: isDone });
                }
            }
        });

        return result;
    }, [timelineTasks, journeyProgress]);

    const grouped = groupedTasks();

    // Filter tasks by assignee - DEFENSIVE
    const filterByAssignee = (tasks) => {
        if (assigneeFilter === 'All') return tasks ?? [];
        
        return (tasks ?? []).filter(t => {
            const assignee = String(t.assignee || 'both').toLowerCase();
            const filter = assigneeFilter.toLowerCase();
            
            if (filter === 'parent') return assignee === 'parent' || assignee === 'both';
            if (filter === 'student') return assignee === 'student' || assignee === 'both';
            return true;
        });
    };

    // Filter by completion - DEFENSIVE
    const filterByCompletion = (tasks) => {
        if (showCompleted) return tasks ?? [];
        return (tasks ?? []).filter(t => !t.done);
    };

    // Calculate stage progress - DEFENSIVE
    const getStageProgress = (stageKey) => {
        let total = 0;
        let completed = 0;

        Object.values(grouped[stageKey] || {}).forEach(sectionTasks => {
            (sectionTasks ?? []).forEach(task => {
                total++;
                if (task.done) completed++;
            });
        });

        return total > 0 ? Math.round((completed / total) * 100) : 0;
    };

    // Calculate section progress - DEFENSIVE
    const getSectionProgress = (stageKey, sectionKey) => {
        const tasks = grouped[stageKey]?.[sectionKey] ?? [];
        if (tasks.length === 0) return 0;
        
        const completed = tasks.filter(t => t.done).length;
        return Math.round((completed / tasks.length) * 100);
    };

    if (!student) {
        return (
            <Alert>
                <AlertDescription>
                    Please select a student to view their personalized journey and roadmap.
                </AlertDescription>
            </Alert>
        );
    }

    if (!roadmapPlan) {
        return (
            <Card>
                <CardContent className="text-center py-12">
                    <MapIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-semibold mb-2">No Roadmap Generated Yet</h3>
                    <p className="text-gray-600 mb-6">
                        Generate a personalized college prep roadmap for {student.first_name} to see their journey and monthly timeline.
                    </p>
                    <Button asChild>
                        <Link to={createPageUrl('RoadmapAgent')}>
                            <Target className="w-4 h-4 mr-2" />
                            Generate Roadmap
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {/* Roadmap Summary */}
            <Card className="bg-gradient-to-r from-blue-50 to-teal-50 border-0">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MapIcon className="w-5 h-5 text-blue-600" />
                        {student.first_name}'s Personalized College Prep Roadmap
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {roadmapPlan.summary && (
                        <p className="text-gray-700 mb-4">{roadmapPlan.summary}</p>
                    )}
                    <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                        {student.high_school_class_year && (
                            <Badge variant="secondary">Class of {student.high_school_class_year}</Badge>
                        )}
                        {(student.intended_majors ?? []).length > 0 && (
                            <Badge variant="secondary">
                                {(student.intended_majors ?? []).join(', ')}
                            </Badge>
                        )}
                        <Badge variant="secondary">
                            {(timelineTasks ?? []).length} Total Tasks
                        </Badge>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                            {(timelineTasks ?? []).filter(t => (journeyProgress ?? {})[t.task_id]?.done).length} Completed
                        </Badge>
                    </div>
                </CardContent>
            </Card>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap gap-4 items-center">
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium">Filters:</span>
                        </div>
                        
                        <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Assignee" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="All">All Tasks</SelectItem>
                                <SelectItem value="Parent">Parent Tasks</SelectItem>
                                <SelectItem value="Student">Student Tasks</SelectItem>
                            </SelectContent>
                        </Select>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="showCompleted"
                                checked={showCompleted}
                                onChange={(e) => setShowCompleted(e.target.checked)}
                                className="rounded"
                            />
                            <label htmlFor="showCompleted" className="text-sm">Show completed tasks</label>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Journey Stages */}
            <div className="space-y-4">
                {Object.entries(JOURNEY_STAGES).map(([stageKey, stage]) => {
                    const isExpanded = expandedStages.has(stageKey);
                    const stageProgress = getStageProgress(stageKey);
                    const hasAnyStageTasks = Object.values(grouped[stageKey] || {}).some(tasks => (tasks ?? []).length > 0);

                    if (!hasAnyStageTasks) return null;

                    return (
                        <Card key={stageKey} className="overflow-hidden">
                            <CardHeader 
                                className={`cursor-pointer bg-gradient-to-r ${stage.color} text-white hover:opacity-90 transition-opacity`}
                                onClick={() => toggleStage(stageKey)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <stage.icon className="w-6 h-6" />
                                        <div>
                                            <CardTitle className="text-white">{stage.title}</CardTitle>
                                            <p className="text-white/90 text-sm mt-1">
                                                {stageProgress}% Complete
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight 
                                        className={`w-6 h-6 transition-transform ${isExpanded ? 'rotate-90' : ''}`} 
                                    />
                                </div>
                                <Progress value={stageProgress} className="h-2 mt-3 bg-white/30" />
                            </CardHeader>

                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <CardContent className="p-6 space-y-4">
                                            {(stage.sections ?? []).map(section => {
                                                let sectionTasks = grouped[stageKey]?.[section.key] ?? [];
                                                sectionTasks = filterByAssignee(sectionTasks);
                                                sectionTasks = filterByCompletion(sectionTasks);

                                                if (sectionTasks.length === 0) return null;

                                                const sectionProgress = getSectionProgress(stageKey, section.key);
                                                const isSectionExpanded = expandedSections.has(`${stageKey}.${section.key}`);
                                                
                                                // Group section tasks by month - DEFENSIVE
                                                const monthlyGroups = groupTasksByMonth(sectionTasks);

                                                return (
                                                    <div key={section.key} className="border rounded-lg overflow-hidden">
                                                        <div 
                                                            className="bg-gray-50 p-4 cursor-pointer hover:bg-gray-100 transition-colors"
                                                            onClick={() => toggleSection(`${stageKey}.${section.key}`)}
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-2xl">{section.icon}</span>
                                                                    <div>
                                                                        <h4 className="font-semibold text-gray-900">{section.title}</h4>
                                                                        <p className="text-sm text-gray-600">
                                                                            {sectionTasks.filter(t => t.done).length} / {sectionTasks.length} tasks completed
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <ChevronRight 
                                                                    className={`w-5 h-5 text-gray-500 transition-transform ${isSectionExpanded ? 'rotate-90' : ''}`} 
                                                                />
                                                            </div>
                                                            <Progress value={sectionProgress} className="h-2 mt-3" />
                                                        </div>

                                                        <AnimatePresence>
                                                            {isSectionExpanded && (
                                                                <motion.div
                                                                    initial={{ height: 0, opacity: 0 }}
                                                                    animate={{ height: 'auto', opacity: 1 }}
                                                                    exit={{ height: 0, opacity: 0 }}
                                                                    transition={{ duration: 0.2 }}
                                                                    className="p-4 space-y-6 bg-white"
                                                                >
                                                                    {monthlyGroups.length === 0 ? (
                                                                        <div className="text-center py-4 text-gray-500 text-sm">
                                                                            No tasks with due dates in this section.
                                                                        </div>
                                                                    ) : (
                                                                        (monthlyGroups ?? []).map((monthGroup, idx) => (
                                                                            <div key={idx} className="space-y-3">
                                                                                <div className="flex items-center gap-2 pb-2 border-b">
                                                                                    <Calendar className="w-4 h-4 text-blue-600" />
                                                                                    <h5 className="font-semibold text-blue-600">
                                                                                        {monthGroup.label}
                                                                                    </h5>
                                                                                    <Badge variant="outline" className="ml-auto">
                                                                                        {(monthGroup.tasks ?? []).length} {(monthGroup.tasks ?? []).length === 1 ? 'task' : 'tasks'}
                                                                                    </Badge>
                                                                                </div>
                                                                                
                                                                                <div className="space-y-3">
                                                                                    {(monthGroup.tasks ?? []).map((task) => {
                                                                                        const isCompleted = task.done;
                                                                                        
                                                                                        return (
                                                                                            <div
                                                                                                key={task.id}
                                                                                                className={`p-4 rounded-lg border transition-all ${
                                                                                                    isCompleted 
                                                                                                        ? 'bg-green-50 border-green-200 opacity-75' 
                                                                                                        : 'bg-white border-gray-200 hover:shadow-md'
                                                                                                }`}
                                                                                            >
                                                                                                <div className="flex items-start gap-3">
                                                                                                    <Checkbox
                                                                                                        checked={isCompleted}
                                                                                                        onCheckedChange={() => onToggleTask && onToggleTask(task)}
                                                                                                        className="mt-1"
                                                                                                    />
                                                                                                    <div className="flex-1 space-y-2">
                                                                                                        <div className="flex items-start justify-between gap-3">
                                                                                                            <h4 className={`font-semibold ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                                                                                                {task.title || 'Untitled Task'}
                                                                                                            </h4>
                                                                                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                                                                                <Badge variant="outline" className={getAssigneeColor(task.assignee)}>
                                                                                                                    {getAssigneeIcon(task.assignee)}
                                                                                                                    {getAssigneeLabel(task.assignee)}
                                                                                                                </Badge>
                                                                                                                <Badge variant="outline" className={getPriorityColor(task.priority)}>
                                                                                                                    {getPriorityIcon(task.priority)}
                                                                                                                    {task.priority || 'Med'}
                                                                                                                </Badge>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        
                                                                                                        {task.description && (
                                                                                                            <p className="text-sm text-gray-600">
                                                                                                                {task.description}
                                                                                                            </p>
                                                                                                        )}
                                                                                                        
                                                                                                        {task.due_date && (
                                                                                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                                                                <Clock className="w-3 h-3" />
                                                                                                                <span>Due: {format(parseISO(task.due_date), 'MMM dd, yyyy')}</span>
                                                                                                            </div>
                                                                                                        )}
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        );
                                                                                    })}
                                                                                </div>
                                                                            </div>
                                                                        ))
                                                                    )}
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                );
                                            })}
                                        </CardContent>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}