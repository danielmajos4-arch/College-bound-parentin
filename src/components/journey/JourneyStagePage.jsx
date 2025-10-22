
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { StudentJourneyProgress } from '@/api/entities';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import ReactMarkdown from 'react-markdown';
import { Badge } from '@/components/ui/badge'; // Import Badge component

export default function JourneyStagePage({ stageConfig }) {
    const { stageId, pageId, title, icon, defaultIntroText } = stageConfig;
    
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [roadmapPlan, setRoadmapPlan] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [sectionText, setSectionText] = useState(null);
    const [progress, setProgress] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isTogglingTask, setIsTogglingTask] = useState(null); // New state to manage checkbox loading
    const [assigneeFilter, setAssigneeFilter] = useState('All');

    // Construct stage_key from stageId and pageId
    // e.g., stageId="high_school", pageId="courses" -> stage_key="hs.courses"
    const getStageKey = () => {
        const stageMap = {
            'middle_school': 'middle',
            'high_school': 'hs',
            'admissions': 'admissions',
            'undergraduate_success': 'undergraduate_success', // New mapping
            'transition_to_college': 'undergraduate_success', // Updated mapping
            'grad_admissions': 'grad_admissions', // New mapping
            'grad_school': 'grad_school', // New mapping
            'career_goal': 'career_goal' // New mapping
        };
        
        const pageMap = {
            // Middle school
            'passions': 'passions',
            'skills': 'skills',
            'academics': 'skills',
            'values': 'passions',
            
            // High school
            'courses': 'courses',
            'testing': 'testing',
            'extracurriculars': 'activities',
            'summer': 'summer',
            'college_list': 'college_list',
            'essay': 'essays',
            'recommendations': 'applications',
            
            // Admissions
            'apply': 'applications',
            'decision': 'college_list',
            'aid_comparison': 'financial_aid',
            
            // College success / Undergraduate Success
            'transition_to_college': 'transition',
            'campus_resources': 'study_skills',
            'internships': 'engagement',
            'mentors': 'engagement',
            'scholarships': 'financial_health',

            // Grad Admissions (New section)
            'program_research': 'program_research',
            'test_prep': 'test_prep',
            'personal_statement': 'personal_statement',
            'lor': 'recommendations', // Letter of Recommendation

            // Grad School (New section)
            'funding': 'funding',
            'research': 'research',
            'networking': 'networking',
            'career_prep': 'career_prep',

            // Career Goal (New section)
            'celebration': 'celebration',
            'impact': 'impact',
            'growth': 'growth',
            'giving_back': 'giving_back'
        };
        
        const mappedStage = stageMap[stageId] || stageId;
        const mappedPage = pageMap[pageId] || pageId;
        
        return `${mappedStage}.${mappedPage}`;
    };

    const stageKey = getStageKey();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const currentUser = await User.me();
                setUser(currentUser);
            } catch (error) {
                console.error("[JourneyStagePage] Failed to load user:", error);
                toast.error("Could not load user data.");
            }
        };
        fetchUser();
    }, []);

    const loadProgress = useCallback(async (studentId) => {
        try {
            const userProgressRecords = await StudentJourneyProgress.filter({
                student_id: studentId
            });
            
            const progressMap = userProgressRecords.reduce((acc, item) => {
                acc[item.task_id] = {
                    done: item.done || false,
                    recordId: item.id,
                    done_at: item.done_at,
                    notes: item.notes
                };
                return acc;
            }, {});
            setProgress(progressMap);
        } catch (error) {
            console.error("[JourneyStagePage] Failed to load progress:", error);
        }
    }, []);

    const loadRoadmapContent = useCallback(async (userId, familyId) => {
        setIsLoading(true);
        try {
            // Get all students for this family
            const students = await Student.filter({ family_id: familyId });
            
            if (students.length === 0) {
                setIsLoading(false);
                return;
            }

            // Get all active roadmap plans for family students
            const allPlans = await RoadmapPlan.filter({ status: 'Active' }, '-generated_at', 50);
            const studentIds = students.map(s => s.id);
            const familyPlans = allPlans.filter(plan => studentIds.includes(plan.student_id));
            
            if (familyPlans.length === 0) {
                setIsLoading(false);
                return;
            }

            // Use the most recent plan
            const plan = familyPlans[0];
            setRoadmapPlan(plan);
            
            // Find the student this plan belongs to
            const currentStudent = students.find(s => s.id === plan.student_id);
            setStudent(currentStudent);

            if (!currentStudent) {
                setIsLoading(false);
                return;
            }

            // Load progress for this student
            await loadProgress(currentStudent.id);

            // Load TimelineTask records for this stage_key
            const stageTasks = await TimelineTask.filter({
                roadmap_plan_id: plan.id,
                stage_key: stageKey
            }, 'due_date');
            
            setTasks(stageTasks);

            // Parse plan_json to get section text
            try {
                const planData = typeof plan.plan_json === 'string' 
                    ? JSON.parse(plan.plan_json) 
                    : plan.plan_json;
                
                const [root, leaf] = stageKey.split('.');
                const text = planData?.stages?.[root]?.[leaf];
                
                if (text) {
                    setSectionText(text);
                } else {
                    setSectionText(null);
                }

            } catch (parseError) {
                console.error('[JourneyStagePage] Error parsing plan_json:', parseError);
                setSectionText(null);
            }

        } catch (error) {
            console.error("[JourneyStagePage] Failed to load roadmap:", error);
        }
        setIsLoading(false);
    }, [stageKey, loadProgress]);

    useEffect(() => {
        if (user?.id && user?.family_id) {
            loadRoadmapContent(user.id, user.family_id);
        }
    }, [user, loadRoadmapContent]);

    const handleToggleTask = async (task) => {
        // Parents cannot toggle tasks if the assignee is student-only
        if (!student || !user || (user?.user_role === 'Parent' && task.assignee === 'student')) return;

        const currentTaskId = task.task_id;
        setIsTogglingTask(currentTaskId); // Disable checkbox while processing

        const currentProgress = progress[currentTaskId];
        const newDoneState = !currentProgress?.done;
        const now = new Date().toISOString();

        try {
            if (currentProgress?.recordId) {
                // Update existing progress
                await StudentJourneyProgress.update(currentProgress.recordId, {
                    done: newDoneState,
                    done_at: newDoneState ? now : null,
                    last_updated_by: user.id,
                    last_updated_at: now
                });
            } else {
                // Create new progress record
                await StudentJourneyProgress.create({
                    student_id: student.id,
                    task_id: task.task_id,
                    done: newDoneState,
                    done_at: newDoneState ? now : null,
                    source_plan_id: roadmapPlan.id,
                    last_updated_by: user.id,
                    last_updated_at: now
                });
            }
            
            toast.success(newDoneState ? 'Task completed!' : 'Task marked as incomplete');
            await loadProgress(student.id); // Reload progress to update UI
        } catch (error) {
            console.error("Failed to update task:", error);
            toast.error("Failed to update task status.");
        } finally {
            setIsTogglingTask(null); // Re-enable checkbox
        }
    };

    const filterTasksByAssignee = (allTasks) => {
        if (assigneeFilter === 'All') return allTasks;
        // Normalize assignee values to lowercase for comparison
        if (assigneeFilter === 'Parent') return allTasks.filter(t => t.assignee?.toLowerCase() === 'parent' || t.assignee?.toLowerCase() === 'both');
        if (assigneeFilter === 'Student') return allTasks.filter(t => t.assignee?.toLowerCase() === 'student' || t.assignee?.toLowerCase() === 'both');
        return allTasks; // Should not happen with current filter options
    };

    const filteredTasks = filterTasksByAssignee(tasks);
    const completedTasks = filteredTasks.filter(task => progress[task.task_id]?.done).length;
    const totalTasks = filteredTasks.length;
    const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    if (isLoading && !user) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <Skeleton className="h-12 w-1/2 mb-4" />
                <Skeleton className="h-8 w-3/4 mb-8" />
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-4">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                    <div className="space-y-4">
                        <Skeleton className="h-48 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    if (roadmapPlan && tasks.length === 0 && !isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <div className="mb-8">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-teal-500 text-white flex items-center justify-center rounded-2xl shadow-lg">
                            {icon}
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                    </div>
                    <p className="text-lg text-gray-600">{defaultIntroText}</p>
                </div>

                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Content Not Available</AlertTitle>
                    <AlertDescription>
                        This stage's content is not yet available in your roadmap. Try regenerating your roadmap to include all stages.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
            <div className="mb-8">
                <div className="flex items-center gap-4 mb-2">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-teal-500 text-white flex items-center justify-center rounded-2xl shadow-lg">
                        {icon}
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                </div>
                <p className="text-lg text-gray-600">{defaultIntroText}</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 items-start">
                <main className="md:col-span-2 space-y-6">
                    {roadmapPlan && (
                        <>
                            {/* Guidance Section */}
                            {sectionText && (
                                <Card className="shadow-brand border-0 rounded-brand-lg">
                                    <CardHeader>
                                        <CardTitle>Personalized Guidance</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="prose prose-sm max-w-none">
                                            <ReactMarkdown>{sectionText}</ReactMarkdown>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Action Plan / Tasks */}
                            <Card className="shadow-brand border-0 rounded-brand-lg">
                                <CardHeader>
                                    <CardTitle>Action Items</CardTitle>
                                    <CardDescription>
                                        {user?.user_role === 'Student' 
                                            ? "Track your progress by checking off completed tasks"
                                            : "Monitor progress and help your student complete these tasks"}
                                    </CardDescription>
                                    
                                    {/* Assignee Filter */}
                                    <div className="flex items-center gap-2 pt-4">
                                        <span className="text-sm font-medium text-gray-700">Show tasks for:</span>
                                        <div className="flex gap-2">
                                            {['All', 'Parent', 'Student'].map((filter) => (
                                                <Button
                                                    key={filter}
                                                    variant={assigneeFilter === filter ? 'default' : 'outline'}
                                                    size="sm"
                                                    onClick={() => setAssigneeFilter(filter)}
                                                >
                                                    {filter}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>

                                    {totalTasks > 0 && (
                                        <div className="pt-2">
                                            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
                                                <div 
                                                    className="bg-green-500 h-2.5 rounded-full transition-all duration-500" 
                                                    style={{ width: `${completionPercentage}%` }}
                                                ></div>
                                            </div>
                                            <div className="text-sm text-gray-600 mb-6">
                                                {completedTasks} of {totalTasks} steps completed
                                            </div>
                                        </div>
                                    )}
                                </CardHeader>
                                <CardContent>
                                    {filteredTasks.length > 0 ? (
                                        <div className="space-y-3">
                                            {filteredTasks.map((task) => {
                                                const isCompleted = progress[task.task_id]?.done || false;
                                                const isParent = user?.user_role === 'Parent';
                                                const canToggle = !isParent || (isParent && (task.assignee?.toLowerCase() === 'parent' || task.assignee?.toLowerCase() === 'both'));
                                                
                                                return (
                                                    <div
                                                        key={task.id}
                                                        className={`p-4 border rounded-brand transition-all ${
                                                            isCompleted
                                                                ? 'bg-green-50 border-green-200'
                                                                : 'bg-white border-gray-200 hover:shadow-md'
                                                        }`}
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <Checkbox
                                                                id={task.task_id}
                                                                checked={isCompleted}
                                                                onCheckedChange={() => handleToggleTask(task)}
                                                                className="mt-1"
                                                                disabled={!canToggle || isTogglingTask === task.task_id}
                                                            />
                                                            <div className="grid gap-1.5 flex-1">
                                                                <label 
                                                                    htmlFor={task.task_id} 
                                                                    className={`font-medium leading-none ${canToggle ? 'cursor-pointer' : 'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'}`}
                                                                >
                                                                    {task.title}
                                                                </label>
                                                                {task.description && (
                                                                    <p className="text-sm text-gray-600">
                                                                        {task.description}
                                                                    </p>
                                                                )}
                                                                <div className="flex flex-wrap gap-2 items-center text-xs text-gray-500 mt-1">
                                                                    {task.assignee && (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            {task.assignee.toLowerCase() === 'both' ? 'Parent & Student' : task.assignee.charAt(0).toUpperCase() + task.assignee.slice(1)}
                                                                        </Badge>
                                                                    )}
                                                                    {task.due_date && (
                                                                        <span>Due: {task.due_date}</span>
                                                                    )}
                                                                    {task.priority && (
                                                                        <span className={`px-2 py-0.5 rounded ${
                                                                            task.priority === 'High' ? 'bg-red-100 text-red-700' :
                                                                            task.priority === 'Med' ? 'bg-yellow-100 text-yellow-700' :
                                                                            'bg-blue-100 text-blue-700'
                                                                        }`}>
                                                                            {task.priority}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-gray-500">
                                            {tasks.length === 0 
                                                ? (user?.user_role === 'Parent' 
                                                    ? "No tasks yet. Generate a roadmap to see personalized action items."
                                                    : "No tasks assigned yet. Your parent/guardian will generate your roadmap soon.")
                                                : "No tasks match the current filter. Try selecting 'All' to see all tasks."}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </>
                    )}

                    {!roadmapPlan && !isLoading && (
                        <Alert>
                            <Info className="w-4 h-4" />
                            <AlertTitle>No Roadmap Yet</AlertTitle>
                            <AlertDescription>
                                {user?.user_role === 'Parent' ? (
                                    <>
                                        Generate a personalized roadmap to see stage-specific guidance and tasks.{' '}
                                        <Link to={createPageUrl('RoadmapAgent')} className="font-medium text-blue-600 hover:underline">
                                            Generate Roadmap
                                        </Link>
                                    </>
                                ) : (
                                    "Your parent/guardian will generate your personalized roadmap soon."
                                )}
                            </AlertDescription>
                        </Alert>
                    )}
                </main>
                
                <aside className="space-y-6 md:sticky md:top-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Helpful Resources</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Link to={createPageUrl('AskAnything')}>
                                <Button variant="outline" className="w-full justify-start gap-2">
                                    <Sparkles className="w-4 h-4" /> Ask Us Anything
                                </Button>
                            </Link>
                            <Link to={createPageUrl('CommunityPage')}>
                                <Button variant="outline" className="w-full justify-start gap-2">
                                    <Info className="w-4 h-4" /> The Village
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </aside>
            </div>
        </div>
    );
}
