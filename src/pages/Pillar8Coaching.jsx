
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Pillar8Task } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Clock, ExternalLink, Users, Calendar, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import PremiumGuard from '../components/auth/PremiumGuard'; // New import

const DEFAULT_TASKS = [
    {
        title: "Explore Upcoming Events",
        description: "Visit Upcoming Events and RSVP to one coaching session this month.",
        deep_link_url: createPageUrl("UpcomingEvents")
    },
    {
        title: "Review Find a Coach page",
        description: "Browse our directory and shortlist 2–3 potential coaches.",
        deep_link_url: createPageUrl("FindCoach")
    },
    {
        title: "Schedule a consultation with a private coach",
        description: "Pick a test prep, admissions, or financial planning coach."
    },
    {
        title: "Attend one group coaching session",
        description: "Join with your family and engage live."
    },
    {
        title: "Discuss as a family which areas need support",
        description: "Scholarships, essays, test prep, money management."
    },
    {
        title: "Track coaching outcomes",
        description: "Record notes from sessions and progress achieved."
    }
];

const TESTIMONIALS = [
    {
        id: 1,
        name: "Sarah M., Parent",
        text: "Working with a CBP coach completely transformed our college application approach. My daughter got into her dream school with a full scholarship!",
        result: "Full Scholarship Winner"
    },
    {
        id: 2,
        name: "Marcus T., Student",
        text: "The test prep coaching helped me raise my SAT score by 280 points. I couldn't have done it without the personalized guidance.",
        result: "280+ Point SAT Increase"
    },
    {
        id: 3,
        name: "Jennifer L., Parent",
        text: "Our financial planning coach helped us navigate FAFSA and find aid opportunities we never knew existed. Saved us thousands!",
        result: "$15K+ in Aid Found"
    }
];

// New ResourceLinks component
const ResourceLinks = ({ handleNavClick }) => (
    <Card className="shadow-lg border-0 rounded-lg">
        <CardHeader>
            <CardTitle>Resource Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
            <Link 
                to={createPageUrl("UpcomingEvents")} 
                onClick={() => handleNavClick('events')}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
                <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <div>
                        <h4 className="font-semibold">Upcoming Events</h4>
                        <p className="text-sm text-gray-500">Join live group coaching sessions.</p>
                    </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
            </Link>
            <Link 
                to={createPageUrl("FindCoach")} 
                onClick={() => handleNavClick('coaches')}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
                <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-orange-600" />
                    <div>
                        <h4 className="font-semibold">Find a Coach</h4>
                        <p className="text-sm text-gray-500">Browse our expert coach directory.</p>
                    </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
            </Link>
            <a 
                href="https://cbp.scholarshiphelpnow.com/onboarding" 
                target="_blank" 
                rel="noopener noreferrer" 
                onClick={() => handleNavClick('scholarship_academy')}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
            >
                <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-purple-600" />
                    <div>
                        <h4 className="font-semibold">Scholarship Coaching</h4>
                        <p className="text-sm text-gray-500">Access expert-led scholarship sessions.</p>
                    </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
            </a>
        </CardContent>
    </Card>
);

// New TestimonialCarousel component
const TestimonialCarousel = () => {
    const [currentTestimonial, setCurrentTestimonial] = useState(0);

    useEffect(() => {
        // Auto-rotate testimonials every 5 seconds
        const interval = setInterval(() => {
            setCurrentTestimonial(prev => (prev + 1) % TESTIMONIALS.length);
        }, 5000);
        
        return () => clearInterval(interval);
    }, []);

    if (TESTIMONIALS.length === 0) return null; // Handle case with no testimonials

    const testimonial = TESTIMONIALS[currentTestimonial];

    return (
        <Card className="shadow-lg border-0 rounded-lg bg-gradient-to-r from-orange-50 to-red-50">
            <CardContent className="p-8">
                <div className="text-center">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Success Stories</h3>
                    <div className="max-w-2xl mx-auto">
                        <blockquote className="text-lg text-gray-700 mb-4">
                            "{testimonial.text}"
                        </blockquote>
                        <div className="flex flex-col items-center">
                            <cite className="font-semibold text-gray-900">
                                — {testimonial.name}
                            </cite>
                            <span className="text-sm text-orange-600 font-medium mt-1">
                                {testimonial.result}
                            </span>
                        </div>
                    </div>
                    
                    {/* Testimonial indicators */}
                    <div className="flex justify-center space-x-2 mt-6">
                        {TESTIMONIALS.map((_, index) => (
                            <button
                                key={index}
                                className={`w-3 h-3 rounded-full transition-colors ${
                                    index === currentTestimonial ? 'bg-orange-600' : 'bg-gray-300'
                                }`}
                                onClick={() => setCurrentTestimonial(index)}
                            />
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const Pillar8CoachingContent = () => {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const userData = await User.me();
            setUser(userData);
            
            // Load existing tasks
            let existingTasks = await Pillar8Task.filter({ user_id: userData.id });
            
            // Create missing default tasks
            for (const defaultTask of DEFAULT_TASKS) {
                const exists = existingTasks.find(t => t.title === defaultTask.title);
                if (!exists) {
                    await Pillar8Task.create({
                        user_id: userData.id,
                        ...defaultTask
                    });
                }
            }
            
            // Reload tasks after creation
            existingTasks = await Pillar8Task.filter({ user_id: userData.id });
            setTasks(existingTasks);
            
        } catch (error) {
            console.error('Error loading Pillar 8 data:', error);
        }
        setIsLoading(false);
    };

    const handleTaskToggle = async (taskId, currentStatus) => {
        const newStatus = currentStatus === 'Completed' ? 'Not Started' : 'Completed';
        
        await Pillar8Task.update(taskId, { status: newStatus });
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        
        // Analytics
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar8_task_toggled', {
                task_id: taskId,
                status: newStatus
            });
        }
    };

    const handleMarkComplete = async () => {
        // Analytics
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar8_pillar_completed', {
                user_id: user.id
            });
        }
        
        alert('Congratulations! You have completed Pillar 8: Get Coaching!');
    };

    const handleNavClick = (destination) => {
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar8_nav_click', {
                destination
            });
        }
    };

    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const progressPercent = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-48 bg-gray-200 rounded"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="space-y-3">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Pillar 8 — Get Coaching</h1>
                    </div>
                </div>
                <p className="text-lg text-gray-600">
                    Accelerate your college success with personalized guidance. Expert coaches can help with admissions strategy, 
                    scholarship applications, test preparation, and financial planning. Get the support you need to reach your goals faster.
                </p>
            </div>

            {/* Progress & Checklist */}
            <Card className="shadow-lg border-0 rounded-lg">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Coaching Action Checklist</CardTitle>
                        <div className="text-right">
                            <div className="text-2xl font-bold text-orange-600">{progressPercent}%</div>
                            <div className="text-sm text-gray-500">Complete</div>
                        </div>
                    </div>
                    <Progress value={progressPercent} className="h-3" />
                </CardHeader>
                <CardContent className="space-y-4">
                    {tasks.map(task => (
                        <div key={task.id} className="flex items-start gap-3 p-4 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors">
                            <button
                                onClick={() => handleTaskToggle(task.id, task.status)}
                                className="mt-0.5 flex-shrink-0"
                            >
                                {task.status === 'Completed' ? (
                                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                                ) : (
                                    <Clock className="w-6 h-6 text-gray-400" />
                                )}
                            </button>
                            <div className="flex-1">
                                <h3 className={`font-semibold ${task.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                    {task.title}
                                </h3>
                                <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                                {task.deep_link_url && (
                                    <Link 
                                        to={task.deep_link_url} 
                                        className="inline-flex items-center gap-1 text-orange-600 hover:text-orange-700 text-sm mt-2"
                                        onClick={() => handleNavClick(task.deep_link_url.includes('events') ? 'events' : 'coaches')}
                                    >
                                        Go to page <ExternalLink className="w-3 h-3" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {progressPercent === 100 && (
                        <Button onClick={handleMarkComplete} className="w-full bg-green-600 hover:bg-green-700 text-white">
                            Mark Pillar 8 Complete
                        </Button>
                    )}
                </CardContent>
            </Card>

            {/* Resource Links */}
            <ResourceLinks handleNavClick={handleNavClick} />

            {/* Testimonial Carousel */}
            <TestimonialCarousel />

            {/* Big CTA */}
            <div className="text-center">
                <Link to={createPageUrl("FindCoach")} onClick={() => handleNavClick('coaches')}>
                    <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 text-lg">
                        <Users className="w-5 h-5 mr-2" />
                        Find a Coach Now
                    </Button>
                </Link>
            </div>
        </div>
    );
};

export default function Pillar8Coaching() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Pillar 8: Coaching">
            <Pillar8CoachingContent />
        </PremiumGuard>
    );
}
