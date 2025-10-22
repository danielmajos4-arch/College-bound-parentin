
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { ScholarshipApplication } from '@/api/entities';
import { Pillar7Task } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
    ExternalLink, 
    Calendar, 
    Download, 
    Target, 
    CheckCircle2, 
    Clock,
    Award,
    Sparkles
} from 'lucide-react';
import PremiumGuard from '../components/auth/PremiumGuard';

const ACADEMY_SIGNUP_URL = 'https://cbp.scholarshiphelpnow.com/onboarding';
const APP_TZ = 'America/New_York';

// Calendar integration functions
const getNextOccurrence = (dayOfWeek, hour, minute) => {
    const now = new Date();
    const timeZone = APP_TZ;
    
    // Create a date in the target timezone
    const targetDate = new Date();
    targetDate.setHours(hour, minute, 0, 0);
    
    const today = now.getDay();
    let daysUntilTarget = (dayOfWeek - today + 7) % 7;
    
    // If it's today but past the time, move to next week
    if (daysUntilTarget === 0 && now.getHours() >= hour) {
        daysUntilTarget = 7;
    }
    
    targetDate.setDate(targetDate.getDate() + daysUntilTarget);
    return targetDate;
};

const formatDateForICS = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

const formatDateForGoogle = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

const generateGoogleCalendarUrl = (title, startDate, endDate) => {
    const encodedTitle = encodeURIComponent(`Scholarship Coaching — ${title}`);
    const encodedDetails = encodeURIComponent(`Sign up: ${ACADEMY_SIGNUP_URL}`);
    const startFormatted = formatDateForGoogle(startDate);
    const endFormatted = formatDateForGoogle(endDate);
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodedTitle}&details=${encodedDetails}&location=Online&dates=${startFormatted}/${endFormatted}`;
};

const CalendarCard = ({ title, dayOfWeek, hour, description }) => {
    const nextOccurrence = getNextOccurrence(dayOfWeek, hour, 0);
    const endTime = new Date(nextOccurrence.getTime() + 60 * 60 * 1000); // +1 hour
    
    const handleDownloadICS = async () => {
        // Track analytics
        if (typeof window !== 'undefined' && window.analytics) {
            const series = dayOfWeek === 0 ? 'SU' : dayOfWeek === 3 ? 'WE' : 'TH';
            window.analytics.track('pillar7_add_to_calendar_click', {
                series,
                type: 'ics'
            });
        }
        
        // Generate ICS content
        const now = new Date();
        const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CBP AI//Scholarship Coaching//EN
BEGIN:VEVENT
UID:cbp-ai-academy-${dayOfWeek === 0 ? 'sunday' : dayOfWeek === 3 ? 'wednesday' : 'thursday'}@cbpai
DTSTAMP:${formatDateForICS(now)}
DTSTART;TZID=America/New_York:${nextOccurrence.toISOString().replace(/[-:]/g, '').split('.')[0]}
DTEND;TZID=America/New_York:${endTime.toISOString().replace(/[-:]/g, '').split('.')[0]}
RRULE:FREQ=WEEKLY;BYDAY=${dayOfWeek === 0 ? 'SU' : dayOfWeek === 3 ? 'WE' : 'TH'}
SUMMARY:Scholarship Coaching — ${title}
DESCRIPTION:Sign up or learn more at ${ACADEMY_SIGNUP_URL}
URL:${ACADEMY_SIGNUP_URL}
END:VEVENT
END:VCALENDAR`;
        
        const blob = new Blob([icsContent], { type: 'text/calendar' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.replace(/\s+/g, '_')}.ics`;
        a.click();
        window.URL.revokeObjectURL(url);
    };
    
    const handleGoogleCalendar = () => {
        // Track analytics
        if (typeof window !== 'undefined' && window.analytics) {
            const series = dayOfWeek === 0 ? 'SU' : dayOfWeek === 3 ? 'WE' : 'TH';
            window.analytics.track('pillar7_add_to_calendar_click', {
                series,
                type: 'google'
            });
        }
        
        const googleUrl = generateGoogleCalendarUrl(title, nextOccurrence, endTime);
        window.open(googleUrl, '_blank');
    };
    
    const timeString = nextOccurrence.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        timeZone: APP_TZ,
        timeZoneName: 'short'
    });
    
    const dateString = nextOccurrence.toLocaleDateString('en-US', {
        weekday: 'long',
        timeZone: APP_TZ
    });
    
    return (
        <Card className="border-l-4 border-l-blue-600">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg">{title}</CardTitle>
                <p className="text-sm text-gray-600">{dateString}s at {timeString}</p>
                <p className="text-sm text-gray-500">{description}</p>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={handleDownloadICS}>
                        <Download className="w-3 h-3 mr-1" />
                        Download .ics
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleGoogleCalendar}>
                        <Calendar className="w-3 h-3 mr-1" />
                        Add to Google
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

function Pillar7ScholarshipsContent() {
    const [user, setUser] = useState(null);
    const [applications, setApplications] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [recentWins, setRecentWins] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            // Load applications in current cycle (Sep 1 - Jul 31)
            const now = new Date();
            const currentYear = now.getFullYear();
            let cycleStart = new Date(currentYear, 8, 1); // Sep 1
            let cycleEnd = new Date(currentYear + 1, 6, 31); // Jul 31 next year
            
            // If current month is August (7) or later, the cycle starts this year, ends next year
            // If current month is prior to August (7), the cycle started last year and ends this year
            if (now.getMonth() >= 7) { // Aug (7) or later
                // Cycle: Sep 1 (this year) - Jul 31 (next year)
                cycleStart = new Date(currentYear, 8, 1);
                cycleEnd = new Date(currentYear + 1, 6, 31);
            } else { // Current month is Jan (0) to Jul (6)
                // Cycle: Sep 1 (last year) - Jul 31 (this year)
                cycleStart = new Date(currentYear - 1, 8, 1);
                cycleEnd = new Date(currentYear, 6, 31);
            }
            
            const allApplications = await ScholarshipApplication.filter({ user_id: userData.id });
            const cycleApplications = allApplications.filter(app => {
                if (!app.submitted_at) return false;
                const submittedDate = new Date(app.submitted_at);
                // Ensure submittedDate is within the cycle range (inclusive)
                return submittedDate >= cycleStart && submittedDate <= cycleEnd;
            });
            
            setApplications(cycleApplications);

            // Load recent wins
            const wins = allApplications.filter(app => app.result === 'Won').slice(-5);
            setRecentWins(wins);

            // Load or create tasks
            const existingTasks = await Pillar7Task.filter({ user_id: userData.id });
            
            const defaultTasks = [
                {
                    title: "Create scholarship resume",
                    description: "One-page resume with honors, service, leadership, activities."
                },
                {
                    title: "Draft a master essay outline",
                    description: "Core essay + 3 adaptable variations."
                },
                {
                    title: "Submit 5 scholarships this week",
                    description: "Maintain steady weekly pace."
                },
                {
                    title: "Review deadlines for the next 14 days",
                    description: "Sort your list by due date."
                }
            ];

            // Create missing tasks
            for (const defaultTask of defaultTasks) {
                const exists = existingTasks.find(t => t.title === defaultTask.title);
                if (!exists) {
                    await Pillar7Task.create({
                        user_id: userData.id,
                        ...defaultTask
                    });
                }
            }

            // Reload tasks after creation
            const updatedTasks = await Pillar7Task.filter({ user_id: userData.id });
            setTasks(updatedTasks);

        } catch (error) {
            console.error('Error loading data:', error);
        }
        setIsLoading(false);
    };

    const handleTaskToggle = async (taskId, currentStatus) => {
        const newStatus = currentStatus === 'Completed' ? 'Not Started' : 'Completed';
        await Pillar7Task.update(taskId, { status: newStatus });
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    };

    const handleAcademySignup = () => {
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar7_open_academy_link');
        }
        window.open(ACADEMY_SIGNUP_URL, '_blank');
    };

    const handleAIFinder = () => {
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar7_open_ai_finder');
        }
        window.location.href = '/scholarships/ai-finder';
    };

    const progressCount = applications.filter(app => app.submitted_at).length;
    const progressPercent = Math.min((progressCount / 50) * 100, 100);

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                    <div className="h-48 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-blue-500 rounded-xl flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Pillar 7 — Get Scholarships</h1>
                    <p className="text-gray-600">Goal: 50–100 applications by July 31</p>
                </div>
            </div>

            {/* Primary CTAs */}
            <div className="grid md:grid-cols-2 gap-4">
                <Card className="border-2 border-green-200 bg-green-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-green-600" />
                            Scholarship Coaching
                        </CardTitle>
                        <p className="text-gray-600">Join our expert-led sessions to maximize your scholarship success</p>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleAcademySignup} className="bg-green-600 hover:bg-green-700">
                            Sign Up for Coaching
                            <ExternalLink className="w-4 h-4 ml-2" />
                        </Button>
                    </CardContent>
                </Card>

                <Card className="border-2 border-blue-200 bg-blue-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-blue-600" />
                            Scholarships AI
                        </CardTitle>
                        <p className="text-gray-600">Upload your documents and get personalized scholarship matches</p>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleAIFinder} className="bg-blue-600 hover:bg-blue-700">
                            Open Scholarships AI
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Academy Schedule */}
            <Card>
                <CardHeader>
                    <CardTitle>Weekly Coaching Schedule</CardTitle>
                    <p className="text-gray-600">Join these recurring sessions to stay on track with your scholarship goals</p>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                        <CalendarCard 
                            title="Find Money Sunday"
                            dayOfWeek={0}
                            hour={19}
                            description="Weekly scholarship hunting session"
                        />
                        <CalendarCard 
                            title="Winning Words Wednesday"
                            dayOfWeek={3}
                            hour={20}
                            description="Essay writing and application tips"
                        />
                        <CalendarCard 
                            title="Thursday Night Scholarship Talk"
                            dayOfWeek={4}
                            hour={20}
                            description="Q&A and strategy discussion"
                        />
                    </div>
                    <div className="mt-6 text-center">
                        <Button onClick={handleAcademySignup} variant="outline">
                            Sign Up for Scholarship Coaching
                            <ExternalLink className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Progress Module */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                Applications This Cycle
                                <Badge variant="secondary">{progressCount}/50 minimum target</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <Progress value={progressPercent} className="h-3" />
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>0</span>
                                    <span className="font-medium">50 (Target)</span>
                                    <span>100 (Stretch)</span>
                                </div>
                                <p className="text-sm text-gray-600">
                                    Cycle runs from September 1 to July 31
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Tasks */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Tasks</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {tasks.map(task => (
                                    <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg border bg-gray-50">
                                        <button
                                            onClick={() => handleTaskToggle(task.id, task.status)}
                                            className="mt-0.5"
                                        >
                                            {task.status === 'Completed' ? (
                                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                            ) : (
                                                <Clock className="w-5 h-5 text-gray-400" />
                                            )}
                                        </button>
                                        <div className="flex-1">
                                            <h3 className={`font-medium ${task.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                                {task.title}
                                            </h3>
                                            <p className="text-sm text-gray-600">{task.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    {/* Recent Wins */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Award className="w-5 h-5 text-yellow-600" />
                                Recent Wins
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {recentWins.length > 0 ? (
                                <div className="space-y-3">
                                    {recentWins.map(win => (
                                        <div key={win.id} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                                            <h3 className="font-medium text-gray-900">{win.title}</h3>
                                            <p className="text-sm text-gray-600">{win.provider}</p>
                                            {win.amount_estimate && (
                                                <p className="text-sm font-medium text-green-600">
                                                    ${win.amount_estimate.toLocaleString()}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm text-center py-4">
                                    No wins yet. Keep applying!
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default function Pillar7Scholarships() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Pillar 7: Scholarships">
            <Pillar7ScholarshipsContent />
        </PremiumGuard>
    );
}
