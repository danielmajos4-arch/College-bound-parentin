
import React, { useState, useEffect, useCallback } from "react";
import { Pillar5Task } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Briefcase,
    Info,
    ExternalLink,
    UserCheck,
    CheckCircle2,
    GraduationCap,
    User as UserIcon,
    Users,
    Search
} from "lucide-react";
import PremiumGuard from '../components/auth/PremiumGuard';

const SEED_TASKS = {
    "High School": [
        {
            title: "Create a 1-page resume (activities, awards, skills)",
            description: "Build a foundational resume highlighting your academic achievements, extracurricular activities, volunteer work, and any relevant skills."
        },
        {
            title: "Set up or update LinkedIn; follow 5 companies in your interest area; turn on job/internship alerts",
            description: "Establish your professional online presence and start networking with companies in fields that interest you."
        },
        {
            title: "Identify 2 local internship/shadowing options and note application windows", 
            description: "Research opportunities in your area such as city programs, nonprofits, hospitals, or labs. Document their application deadlines."
        },
        {
            title: "Ask two adults for informational interviews",
            description: "Reach out to teachers, coaches, mentors, or family contacts to learn about their career paths and get advice."
        }
    ],
    "College": [
        {
            title: "Register/activate Handshake with your .edu email; complete profile to 80%+",
            description: "Handshake is the primary job platform used by most universities. Complete your profile to maximize visibility to employers.",
            deep_link_url: "https://joinhandshake.com"
        },
        {
            title: "Register with your Campus Career Center and book an intake appointment",
            description: "Your campus career center offers personalized guidance, resume reviews, and exclusive job postings."
        },
        {
            title: "Update LinkedIn (headline, summary, skills); turn on internship alerts in target cities/fields",
            description: "Optimize your LinkedIn profile for recruiters and set up alerts for Finance, CS, Bio, or other fields of interest."
        },
        {
            title: "Create a tailored resume + cover letter for internships; upload to Handshake & LinkedIn",
            description: "Develop professional application materials specifically designed for internship applications in your field."
        },
        {
            title: "Apply to 5 internships this term; track status (Saved → Applied → Interview → Offer)",
            description: "Set a goal to apply to multiple positions and systematically track your application progress."
        }
    ],
    "Parent": [
        {
            title: "Discuss student's interests; shortlist 3 industries to target",
            description: "Have focused conversations with your student to identify career areas that align with their passions and strengths."
        },
        {
            title: "Help student identify one enrichment/research program that aligns with goals",
            description: "Research summer or semester-long programs that provide hands-on experience in your student's areas of interest."
        },
        {
            title: "Set a monthly check-in to review internships applied and upcoming deadlines",
            description: "Establish regular conversations to support your student's internship search and keep track of important dates."
        }
    ]
};

const RESOURCES = [
    {
        title: "Handshake",
        description: "Student job & internship network used by most universities",
        url: "https://joinhandshake.com",
        audience: "College students"
    },
    {
        title: "LinkedIn Jobs / Internships", 
        description: "Search, set alerts, connect with alumni",
        url: "https://www.linkedin.com/jobs",
        audience: "All"
    },
    {
        title: "CareerOneStop Internship Finder",
        description: "U.S. Dept. of Labor listings (filter 'Internship')",
        url: "https://www.careeronestop.org/Toolkit/Jobs/find-jobs.aspx",
        audience: "All"
    },
    {
        title: "USAJOBS Pathways",
        description: "Federal internships/fellowships",
        url: "https://www.usajobs.gov/Help/working-in-government/unique-hiring-paths/students/",
        audience: "College students"
    },
    {
        title: "NASA Internships & Fellowships",
        description: "STEM internships (HS/college)",
        url: "https://intern.nasa.gov",
        audience: "All"
    },
    {
        title: "DOE (SULI/CCI) & National Labs",
        description: "Research internships (college)",
        url: "https://science.osti.gov/wdts",
        audience: "College students"
    },
    {
        title: "NIH/NSF Programs",
        description: "Research training (HS/college)",
        url: "https://www.training.nih.gov",
        audience: "All"
    },
    {
        title: "Smithsonian Internships",
        description: "Museums, research, communications",
        url: "https://intern.si.edu",
        audience: "All"
    },
    {
        title: "Bank of America Student Leaders",
        description: "Paid community leadership internships (HS)",
        url: "https://about.bankofamerica.com/student-leaders",
        audience: "High School"
    },
    {
        title: "Local City/County Youth Employment",
        description: "Search: '{City} youth internship program'",
        url: "",
        audience: "High School"
    }
];

function Pillar5InternshipsContent() {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [activeTab, setActiveTab] = useState("High School");
    const [isLoading, setIsLoading] = useState(true);

    const seedDefaultTasks = async (userId) => {
        const allTasks = [];
        Object.entries(SEED_TASKS).forEach(([audience, audienceTasks]) => {
            audienceTasks.forEach(task => {
                allTasks.push({
                    user_id: userId,
                    audience,
                    ...task
                });
            });
        });
        await Pillar5Task.bulkCreate(allTasks);
    };

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);
            
            const existingTasks = await Pillar5Task.filter({ user_id: userData.id });
            
            if (existingTasks.length === 0) {
                await seedDefaultTasks(userData.id);
                const seededTasks = await Pillar5Task.filter({ user_id: userData.id });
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
            await Pillar5Task.update(taskId, { status: newStatus });
            setTasks(prev => prev.map(task => 
                task.id === taskId ? { ...task, status: newStatus } : task
            ));
            
            if (typeof window !== 'undefined' && window.analytics) {
                window.analytics.track('pillar5_task_toggled', {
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
            window.analytics.track('pillar5_pillar_completed', {
                user_id: user?.id
            });
        }
        alert("Congratulations on completing your Pillar 5 internship preparation!");
    };

    const getTabIcon = (audience) => {
        switch(audience) {
            case "High School": return GraduationCap;
            case "College": return Briefcase;  
            case "Parent": return Users;
            default: return UserIcon;
        }
    };

    const totalProgress = tasks.length > 0
        ? Math.round((tasks.filter(t => t.status === 'Completed').length / tasks.length) * 100)
        : 0;

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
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
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
            <Link to={createPageUrl("Pillars")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700">
                <ArrowLeft className="w-4 h-4" />
                Back to 9 Pillars
            </Link>

            <div className="space-y-3">
                <h1 className="text-3xl font-bold text-gray-900">Pillar 5: Get Internships & Research Experience</h1>
                <p className="text-gray-600 text-lg">
                    Early internships and research experience are game-changers for college applications and career outcomes. Build your resume with meaningful hands-on experience.
                </p>
            </div>

            <Card className="bg-gradient-to-r from-blue-50 to-teal-50 border-0 shadow-lg">
                <CardContent className="p-6">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">Overall Progress</h3>
                            <span className="text-xl font-bold text-blue-600">{totalProgress}%</span>
                        </div>
                        <Progress value={totalProgress} className="h-3" />
                    </div>
                </CardContent>
            </Card>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                    {Object.keys(SEED_TASKS).map((audience) => {
                        const Icon = getTabIcon(audience);
                        return (
                            <TabsTrigger key={audience} value={audience} className="flex items-center gap-2">
                                <Icon className="w-4 h-4" />
                                {audience}
                            </TabsTrigger>
                        );
                    })}
                </TabsList>

                {Object.keys(SEED_TASKS).map((audience) => (
                    <TabsContent key={audience} value={audience}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{audience} Checklist</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {tasks
                                    .filter(task => task.audience === audience)
                                    .map(task => (
                                    <motion.div
                                        key={task.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        <Checkbox
                                            id={`task-${task.id}`}
                                            checked={task.status === 'Completed'}
                                            onCheckedChange={(checked) => 
                                                updateTaskStatus(task.id, checked ? 'Completed' : 'Not Started')
                                            }
                                            className="mt-1"
                                        />
                                        <div className="flex-1">
                                            <label htmlFor={`task-${task.id}`} className={`block text-sm font-medium cursor-pointer ${task.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                                                {task.title}
                                            </label>
                                            <p className="text-xs text-gray-600 mt-1">{task.description}</p>
                                        </div>
                                        {task.deep_link_url && (
                                            <a href={task.deep_link_url} target="_blank" rel="noopener noreferrer">
                                                <Button size="sm" variant="outline" className="h-7 px-2">
                                                    <ExternalLink className="w-3 h-3" />
                                                </Button>
                                            </a>
                                        )}
                                    </motion.div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>
                ))}
            </Tabs>

            {totalProgress === 100 && (
                <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-6 text-center">
                        <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
                        <Button onClick={handleMarkPillarComplete} className="bg-green-600 hover:bg-green-700">
                            Mark Pillar 5 Complete
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Resources Section */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Internship Resources</h2>
                
                <div className="grid md:grid-cols-2 gap-4">
                    {RESOURCES.map((resource, index) => (
                        <Card key={index} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="font-semibold text-gray-900">{resource.title}</h3>
                                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                        {resource.audience}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-3">{resource.description}</p>
                                {resource.url && (
                                    <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                        <Button size="sm" variant="outline" className="text-xs">
                                            <ExternalLink className="w-3 h-3 mr-1" />
                                            Visit
                                        </Button>
                                    </a>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* CTA Cards */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Search className="w-5 h-5" />
                            Find Internships Now
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-4">Access our personalized internship finder to discover opportunities tailored to your interests and qualifications.</p>
                        <Link to={createPageUrl("CareerPipeline")}>
                            <Button 
                                variant="secondary" 
                                className="w-full bg-white text-purple-600 hover:bg-gray-100"
                                onClick={() => {
                                    if (typeof window !== 'undefined' && window.analytics) {
                                        window.analytics.track('pillar5_internships_button_clicked', { user_id: user?.id });
                                    }
                                }}
                            >
                                Browse Internships
                            </Button>
                        </Link>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <UserCheck className="w-5 h-5" />
                            Find a Coach (Resume • Interview • Prep)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-4">Get expert guidance on resume writing, interview preparation, and internship application strategy.</p>
                        <Link to={createPageUrl("FindCoach")}>
                            <Button 
                                variant="secondary" 
                                className="w-full bg-white text-teal-600 hover:bg-gray-100"
                                onClick={() => {
                                    if (typeof window !== 'undefined' && window.analytics) {
                                        window.analytics.track('pillar5_coach_link_clicked', { user_id: user?.id });
                                    }
                                }}
                            >
                                Find a Coach
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function Pillar5Internships() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Pillar 5: Internships">
            <Pillar5InternshipsContent />
        </PremiumGuard>
    );
}
