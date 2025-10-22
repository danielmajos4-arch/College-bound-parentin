
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { FirstYearTask } from '@/api/entities';
import { CampusResource } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { GraduationCap, BookOpen, Search, LifeBuoy, Briefcase, ExternalLink, Pin, PinOff } from 'lucide-react';
import { toast } from 'sonner';

const TaskItem = ({ task, onToggle }) => {
    const isCompleted = task.status === 'done';
    
    return (
        <div className={`flex items-start gap-4 p-4 rounded-lg transition-colors ${isCompleted ? 'bg-green-50' : 'bg-white hover:bg-gray-50'}`}>
            <Checkbox
                id={`task-${task.id}`}
                checked={isCompleted}
                onCheckedChange={onToggle}
                className="mt-1"
            />
            <div className="flex-1">
                <label htmlFor={`task-${task.id}`} className={`font-medium cursor-pointer ${isCompleted ? 'line-through text-gray-500' : ''}`}>
                    {task.title}
                </label>
                <p className="text-sm text-gray-600">{task.description}</p>
                {task.due_date && (
                    <Badge variant="outline" className="mt-2">
                        Due: {new Date(task.due_date).toLocaleDateString()}
                    </Badge>
                )}
                <div className="flex gap-2 mt-2">
                    {task.links?.map(link => (
                        <a href={link.url} target="_blank" rel="noopener noreferrer" key={link.url}>
                            <Button variant="link" size="sm" className="p-0 h-auto">
                                {link.label} <ExternalLink className="w-3 h-3 ml-1" />
                            </Button>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};

const ResourceCard = ({ resource, isPinned, onPinToggle }) => (
    <Card>
        <CardHeader>
            <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{resource.title}</CardTitle>
                <Button variant="ghost" size="icon" onClick={onPinToggle}>
                    {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                </Button>
            </div>
            <Badge variant="secondary" className="capitalize">{resource.type.replace('_', ' ')}</Badge>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-gray-600 mb-4">{resource.description}</p>
            {resource.location && <p className="text-sm"><strong>Location:</strong> {resource.location}</p>}
            {resource.contact_email && <p className="text-sm"><strong>Email:</strong> {resource.contact_email}</p>}
            {resource.url && (
                <a href={resource.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="w-full mt-4">
                        Visit Website <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                </a>
            )}
        </CardContent>
    </Card>
);

export default function FirstYearNavigator() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [resources, setResources] = useState([]);
    const [filteredResources, setFilteredResources] = useState([]);
    const [pinnedResources, setPinnedResources] = useState(new Set());
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            setUser(currentUser);
            
            const studentData = await Student.filter({ user_id: currentUser.id });
            if (studentData.length > 0) {
                const currentStudent = studentData[0];
                setStudent(currentStudent);

                if (currentStudent.status !== 'Enrolled' || !currentStudent.enrolled_college_id) {
                    setIsLoading(false);
                    return;
                }

                const [studentTasks, collegeResources, defaultTasks] = await Promise.all([
                    FirstYearTask.filter({ student_id: currentStudent.id }),
                    CampusResource.filter({ college_id: currentStudent.enrolled_college_id }),
                    FirstYearTask.filter({ student_id: 'all' })
                ]);
                
                // Combine default tasks with student-specific tasks, avoiding duplicates
                const taskMap = new Map();
                [...defaultTasks, ...studentTasks].forEach(task => taskMap.set(task.title, task));
                
                setTasks(Array.from(taskMap.values()));
                setResources(collegeResources);
                setFilteredResources(collegeResources);
            }
        } catch (error) {
            console.error("Failed to load navigator data:", error);
            toast.error("Could not load your navigator plan.");
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        const filtered = resources.filter(r => 
            r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        setFilteredResources(filtered);
    }, [searchTerm, resources]);
    
    const handleToggleTask = async (task) => {
        const newStatus = task.status === 'done' ? 'not_started' : 'done';
        try {
            // Check if it's a default task, if so, create a specific one for the user
            let taskToUpdate = task.student_id === 'all' 
                ? await FirstYearTask.create({ ...task, student_id: student.id, status: newStatus })
                : await FirstYearTask.update(task.id, { status: newStatus });
            
            setTasks(prevTasks => prevTasks.map(t => t.title === task.title ? { ...t, ...taskToUpdate, id: taskToUpdate.id, student_id: student.id } : t));
            toast.success(`Task "${task.title}" marked as ${newStatus.replace('_', ' ')}.`);
        } catch (error) {
            console.error("Failed to update task:", error);
            toast.error("Could not update task status.");
        }
    };
    
    const handlePinToggle = (resourceId) => {
        setPinnedResources(prev => {
            const newPinned = new Set(prev);
            if (newPinned.has(resourceId)) {
                newPinned.delete(resourceId);
            } else {
                newPinned.add(resourceId);
            }
            return newPinned;
        });
    };

    const taskCategories = {
        academic: { title: "Academics", icon: BookOpen },
        campus_life: { title: "Campus Life", icon: LifeBuoy },
        career: { title: "Career Prep", icon: Briefcase },
        admin: { title: "Admin & Financials", icon: Briefcase },
    };

    if (isLoading) {
        return <div className="p-8"><Skeleton className="h-64 w-full" /></div>;
    }

    if (!student || student.status !== 'Enrolled' || !student.enrolled_college_id) {
        return (
            <div className="p-8 text-center">
                <Alert>
                    <GraduationCap className="h-4 w-4" />
                    <AlertTitle>First-Year Navigator is Locked</AlertTitle>
                    <AlertDescription>
                        This feature becomes available once you have updated your profile to "Enrolled" and selected your college.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">First-Year Navigator</h1>
                    <p className="text-gray-600">Your guide to a successful start at {student.enrolled_college_id.replace('-', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
                </div>
            </div>
            
            <Tabs defaultValue="checklist" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="checklist">Checklist</TabsTrigger>
                    <TabsTrigger value="resources">Campus Resources</TabsTrigger>
                    <TabsTrigger value="my-plan">My Plan</TabsTrigger>
                </TabsList>
                
                <TabsContent value="checklist" className="mt-6">
                    <div className="space-y-8">
                        {Object.entries(taskCategories).map(([key, { title, icon: Icon }]) => {
                            const categoryTasks = tasks.filter(t => t.category === key);
                            if (categoryTasks.length === 0) return null;
                            
                            return (
                                <Card key={key}>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Icon className="w-5 h-5 text-blue-600" />
                                            {title}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {categoryTasks.map(task => <TaskItem key={task.id || task.title} task={task} onToggle={() => handleToggleTask(task)} />)}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </TabsContent>
                
                <TabsContent value="resources" className="mt-6">
                    <div className="mb-6">
                        <Input 
                            placeholder="Search resources..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="max-w-sm"
                        />
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredResources.map(res => (
                            <ResourceCard key={res.id} resource={res} isPinned={pinnedResources.has(res.id)} onPinToggle={() => handlePinToggle(res.id)} />
                        ))}
                         {filteredResources.length === 0 && <p className="text-gray-500">No resources found matching your search.</p>}
                    </div>
                </TabsContent>

                <TabsContent value="my-plan" className="mt-6">
                     <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader><CardTitle>Pinned Resources</CardTitle></CardHeader>
                            <CardContent>
                                {pinnedResources.size > 0 ? (
                                    Array.from(pinnedResources).map(id => {
                                        const res = resources.find(r => r.id === id);
                                        return res ? <div key={id} className="p-2 border-b">{res.title}</div> : null;
                                    })
                                ) : (
                                    <p className="text-gray-500">Pin resources from the Campus Resources tab to see them here.</p>
                                )}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader><CardTitle>Career Kickstart</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <Button className="w-full">Download Resume Starter Template</Button>
                                <p className="text-sm text-gray-600"><strong>AI Suggestion:</strong> Attend the "Intro to Career Services" workshop in your first month.</p>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
