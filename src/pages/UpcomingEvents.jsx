
import React, { useState, useEffect, useMemo } from 'react';
import { Event } from '@/api/entities';
import { EventRSVP } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import {
    Calendar as CalendarIcon,
    Clock,
    MapPin,
    Users,
    Video,
    Settings,
    ChevronLeft,
    ChevronRight,
    ExternalLink // Added for zoom link button
} from 'lucide-react';
import { format, isSameDay, isAfter, isBefore, addDays } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import EventDetailModal from '../components/events/EventDetailModal';
import PremiumGuard from '../components/auth/PremiumGuard'; // Added import for PremiumGuard
import AuthGuard from '../components/auth/AuthGuard'; // Added import for AuthGuard

function UpcomingEventsContent() { // Renamed the main component
    const [events, setEvents] = useState([]);
    const [user, setUser] = useState(null);
    const [userRSVPs, setUserRSVPs] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('upcoming');
    const [selectedEvent, setSelectedEvent] = useState(null); // New state for selected event

    // Effect for loading initial data - runs once on mount
    useEffect(() => {
        loadData();
    }, []);

    // Effect for handling highlightEvent URL parameter - runs when 'events' state changes
    useEffect(() => {
        // Only process if events have been loaded and there's a highlightEvent param
        if (events.length > 0) {
            const urlParams = new URLSearchParams(window.location.search);
            const highlightEventParam = urlParams.get('highlightEvent');

            if (highlightEventParam) {
                const eventToHighlight = events.find(event =>
                    event.title.toLowerCase().includes(highlightEventParam.toLowerCase()) &&
                    event.status === 'published'
                );
                if (eventToHighlight) {
                    setSelectedEvent(eventToHighlight);
                    // Clear the highlightEvent query parameter from the URL
                    // to prevent the modal from reopening on page refresh or navigation.
                    window.history.replaceState(null, document.title, window.location.pathname);
                }
            }
        }
    }, [events, setSelectedEvent]); // `setSelectedEvent` is a stable dispatch function, safe to include.

    const loadData = async () => {
        try {
            const [eventsData, userData] = await Promise.all([
                // Change: Sort events by start_date in ascending order (chronological)
                Event.filter({ status: 'published' }, 'start_date'),
                User.me().catch(() => null)
            ]);

            // Filter events based on user membership level and event audience
            let filteredEvents = eventsData;
            if (userData) {
                const isAdmin = userData.role === 'admin';
                const isPremium = userData.membership_level === 'premium' || isAdmin;
                
                if (!isPremium) {
                    // Non-premium users can only see events marked for all_users
                    filteredEvents = eventsData.filter(event => 
                        event.audience_type === 'all_users' || !event.audience_type // fallback for events without audience_type set
                    );
                } else {
                    // Premium users and admins can see all_users and premium_members events
                    filteredEvents = eventsData.filter(event => 
                        event.audience_type === 'all_users' || 
                        event.audience_type === 'premium_members' || 
                        !event.audience_type || // fallback for events without audience_type set
                        (isAdmin && event.audience_type === 'admin_only') // admins can see admin_only events
                    );
                }
            } else {
                // No user logged in - show only public events
                filteredEvents = eventsData.filter(event => 
                    event.audience_type === 'all_users' || !event.audience_type
                );
            }

            setEvents(filteredEvents);
            setUser(userData);

            if (userData) {
                const rsvps = await EventRSVP.filter({ user_id: userData.id });
                setUserRSVPs(rsvps);
            }
        } catch (error) {
            console.error('Error loading events:', error);
        }
        setIsLoading(false);
    };

    const handleRSVP = async (eventId, status) => {
        if (!user) return;

        try {
            const existing = userRSVPs.find(r => r.event_id === eventId);

            if (existing) {
                await EventRSVP.update(existing.id, { status });
                setUserRSVPs(prev => prev.map(r =>
                    r.event_id === eventId ? { ...r, status } : r
                ));
            } else {
                const newRSVP = await EventRSVP.create({
                    event_id: eventId,
                    user_id: user.id,
                    status
                });
                setUserRSVPs(prev => [...prev, newRSVP]);
            }
        } catch (error) {
            console.error('Error updating RSVP:', error);
        }
    };

    const filteredEvents = useMemo(() => {
        const now = new Date();

        switch (activeTab) {
            case 'upcoming':
                // Events are already sorted chronologically by start_date from loadData
                return events.filter(event => isAfter(new Date(event.start_date), now));
            case 'past':
                // Filter for past events and then reverse to show most recent first
                return events.filter(event => isBefore(new Date(event.start_date), now)).reverse();
            case 'yours':
                const yourEventIds = userRSVPs
                    .filter(rsvp => rsvp.status === 'going')
                    .map(rsvp => rsvp.event_id);
                // Your events will also be chronologically sorted based on the 'events' array order
                return events.filter(event => yourEventIds.includes(event.id));
            default:
                return events;
        }
    }, [events, activeTab, userRSVPs]);

    const eventsForSelectedDate = useMemo(() => {
        return events.filter(event =>
            isSameDay(new Date(event.start_date), selectedDate)
        );
    }, [events, selectedDate]);

    const getUserRSVPStatus = (eventId) => {
        const rsvp = userRSVPs.find(r => r.event_id === eventId);
        return rsvp?.status || null;
    };

    const EventCard = ({ event }) => {
        const rsvpStatus = getUserRSVPStatus(event.id);
        const eventDate = new Date(event.start_date);
        const endDate = new Date(event.end_date);

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <Card className="overflow-hidden hover:shadow-lg transition-shadow relative">
                    <div className="flex">
                        {/* Date Column */}
                        <div className="flex flex-col items-center justify-center bg-gradient-to-b from-blue-500 to-teal-500 text-white p-4 min-w-[80px]">
                            <div className="text-2xl font-bold">
                                {format(eventDate, 'dd')}
                            </div>
                            <div className="text-sm uppercase">
                                {format(eventDate, 'MMM')}
                            </div>
                        </div>

                        {/* Event Content */}
                        <div className="flex-1 p-6 relative">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <button onClick={() => setSelectedEvent(event)} className="text-left w-full">
                                        <h3 className="text-xl font-semibold text-gray-900 hover:text-blue-600 mb-2">
                                            {event.title}
                                        </h3>
                                    </button>

                                    <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {format(eventDate, 'h:mm a')} - {format(endDate, 'h:mm a')} {event.timezone}
                                        </div>

                                        <div className="flex items-center gap-1">
                                            {event.event_type === 'online' ? (
                                                <>
                                                    <Video className="w-4 h-4" />
                                                    {event.platform === 'zoom' ? 'Zoom Meeting' :
                                                     event.platform === 'cbp_livestream' ? 'CBP Livestream' :
                                                     'Online Event'}
                                                </>
                                            ) : (
                                                <>
                                                    <MapPin className="w-4 h-4" />
                                                    {event.location || 'Local Event'}
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <p className="text-gray-700 mb-4 line-clamp-2">
                                        {event.description}
                                    </p>

                                    <div className="flex items-center gap-3 mb-4">
                                        {rsvpStatus === 'going' ? (
                                            <Badge className="bg-green-100 text-green-800">
                                                ✓ You're Going
                                            </Badge>
                                        ) : event.rsvp_enabled && !event.close_rsvps ? (
                                            <Button
                                                size="sm"
                                                onClick={() => handleRSVP(event.id, 'going')}
                                                className="bg-orange-500 hover:bg-orange-600"
                                            >
                                                RSVP
                                            </Button>
                                        ) : null}

                                        {event.host_name && (
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Users className="w-4 h-4" />
                                                <span>Hosted by {event.host_name}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {event.header_image_url && (
                                    <div className="ml-6">
                                        <img
                                            src={event.header_image_url}
                                            alt={event.title}
                                            className="w-24 h-24 object-cover rounded-lg"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Zoom Link Button - positioned in lower right */}
                            {event.meeting_link && (
                                <div className="absolute bottom-4 right-4">
                                    <a
                                        href={event.meeting_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block"
                                    >
                                        <Button
                                            size="sm"
                                            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
                                        >
                                            <Video className="w-4 h-4" />
                                            Join Meeting
                                            <ExternalLink className="w-3 h-3" />
                                        </Button>
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            </motion.div>
        );
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-12 bg-gray-200 rounded w-full"></div>
                    <div className="grid lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-32 bg-gray-200 rounded"></div>
                            ))}
                        </div>
                        <div className="h-80 bg-gray-200 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <EventDetailModal
                event={selectedEvent}
                isOpen={!!selectedEvent}
                onClose={() => setSelectedEvent(null)}
                user={user}
                rsvpStatus={selectedEvent ? getUserRSVPStatus(selectedEvent.id) : null}
                handleRSVP={handleRSVP}
            />

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-xl flex items-center justify-center">
                        <CalendarIcon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Upcoming Events</h1>
                        <p className="text-gray-600">Connect with the community through live events</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    {user?.role === 'admin' && (
                        <Link to={createPageUrl('ManageEvents')}>
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                <Settings className="w-4 h-4 mr-2" />
                                Event Admin Console
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={(value) => {
                setActiveTab(value);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }}>
                <TabsList className="grid w-full grid-cols-4 max-w-md">
                    <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                    <TabsTrigger value="nearby">Nearby</TabsTrigger>
                    <TabsTrigger value="past">Past</TabsTrigger>
                    <TabsTrigger value="yours">Yours</TabsTrigger>
                </TabsList>

                <div className="grid lg:grid-cols-3 gap-6 mt-6">
                    {/* Events List */}
                    <div className="lg:col-span-2">
                        <TabsContent value={activeTab} className="mt-0">
                            <AnimatePresence>
                                {filteredEvents.length > 0 ? (
                                    filteredEvents.map(event => (
                                        <EventCard key={event.id} event={event} />
                                    ))
                                ) : (
                                    <Card className="p-8 text-center">
                                        <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            No Events Found
                                        </h3>
                                        <p className="text-gray-600">
                                            {activeTab === 'yours'
                                                ? "You haven't RSVP'd to any events yet."
                                                : "Check back soon for upcoming events!"
                                            }
                                        </p>
                                    </Card>
                                )}
                            </AnimatePresence>
                        </TabsContent>
                    </div>

                    {/* Calendar Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <CalendarIcon className="w-5 h-5" />
                                    Calendar
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Calendar
                                    mode="single"
                                    selected={selectedDate}
                                    onSelect={setSelectedDate}
                                    className="rounded-md border"
                                />
                            </CardContent>
                        </Card>

                        {/* Events for Selected Date */}
                        {eventsForSelectedDate.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">
                                        Events on {format(selectedDate, 'MMM d, yyyy')}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {eventsForSelectedDate.map(event => (
                                        <div key={event.id} className="p-3 rounded-lg border hover:bg-gray-50">
                                            <button onClick={() => setSelectedEvent(event)} className="text-left w-full block">
                                                <h4 className="font-semibold text-sm text-gray-900 hover:text-blue-600">
                                                    {event.title}
                                                </h4>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    {format(new Date(event.start_date), 'h:mm a')}
                                                </p>
                                            </button>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </Tabs>
        </div>
    );
}

export default function UpcomingEvents() {
    return (
        <AuthGuard>
            <UpcomingEventsContent />
        </AuthGuard>
    );
}
