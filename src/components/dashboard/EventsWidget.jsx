
import React, { useState, useEffect } from "react";
import { Event } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, ExternalLink, Video, MapPin, AlertCircle } from "lucide-react";
import { format, isAfter } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function EventsWidget() {
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        setIsLoading(true);
        setHasError(false);
        try {
            // Load user silently - don't crash on error
            let userData = null;
            try {
                userData = await User.me();
                setUser(userData);
            } catch (userError) {
                // Silently continue without user data
            }

            // Try to fetch events, but handle errors gracefully
            let eventsData = [];
            try {
                eventsData = await Event.filter({ status: 'published' }, 'start_date');
            } catch (eventError) {
                console.warn("Could not load events:", eventError);
                // Set error state but don't crash the component
                setHasError(true);
                setUpcomingEvents([]);
                setIsLoading(false);
                return;
            }

            // Filter events based on user membership level and event audience
            let filteredEvents = eventsData;
            if (userData) {
                const isAdmin = userData.role === 'admin';
                const isPremium = userData.membership_level === 'premium' || isAdmin;
                
                if (!isPremium) {
                    // Non-premium users can only see events marked for all_users
                    filteredEvents = eventsData.filter(event => 
                        event.audience_type === 'all_users' || !event.audience_type
                    );
                } else {
                    // Premium users and admins can see all_users and premium_members events
                    filteredEvents = eventsData.filter(event => 
                        event.audience_type === 'all_users' || 
                        event.audience_type === 'premium_members' || 
                        !event.audience_type ||
                        (isAdmin && event.audience_type === 'admin_only')
                    );
                }
            } else {
                // No user logged in - show only public events
                filteredEvents = eventsData.filter(event => 
                    event.audience_type === 'all_users' || !event.audience_type
                );
            }

            // Filter for upcoming events only and limit to 3
            const now = new Date();
            const upcoming = filteredEvents
                .filter(event => isAfter(new Date(event.start_date), now))
                .slice(0, 3);

            setUpcomingEvents(upcoming);
        } catch (error) {
            console.error("Error loading events widget:", error);
            setHasError(true);
        }
        setIsLoading(false);
    };

    const getEventTypeColor = (event) => {
        if (event.audience_type === 'premium_members') {
            return "bg-purple-100 text-purple-800";
        }
        switch (event.event_type) {
            case "online":
                return "bg-blue-100 text-blue-800";
            default:
                return "bg-green-100 text-green-800";
        }
    };

    const getEventTypeLabel = (event) => {
        if (event.platform === 'zoom') return 'Zoom Meeting';
        if (event.platform === 'cbp_livestream') return 'CBP Livestream';
        if (event.event_type === 'online') return 'Online Event';
        return 'In-Person Event';
    };

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Calendar className="w-5 h-5" />
                        Upcoming Events
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {Array(3).fill(0).map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    // If there's an error, show a minimal error state
    if (hasError) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Calendar className="w-5 h-5" />
                        Upcoming Events
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-6">
                        <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">Unable to load events</p>
                        <Link to={createPageUrl("UpcomingEvents")}>
                            <Button variant="outline" size="sm" className="mt-3">
                                View Events Page
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Calendar className="w-5 h-5" />
                    Upcoming Events
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {upcomingEvents.length > 0 ? upcomingEvents.map((event) => (
                    <div key={event.id} className="p-4 border border-gray-200 rounded-brand bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-900 text-sm line-clamp-1">{event.title}</h4>
                            <Badge className={`text-xs ${getEventTypeColor(event)}`}>
                                {getEventTypeLabel(event)}
                            </Badge>
                        </div>
                        
                        <p className="text-gray-600 text-xs mb-3 line-clamp-2">
                            {event.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                <span>{format(new Date(event.start_date), 'MMM d, h:mm a')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {event.meeting_link && (
                                    <a
                                        href={event.meeting_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block"
                                    >
                                        <Button size="sm" variant="outline" className="h-7 px-3 text-xs">
                                            <Video className="w-3 h-3 mr-1" />
                                            Join
                                        </Button>
                                    </a>
                                )}
                                <Link to={`${createPageUrl('UpcomingEvents')}?highlightEvent=${encodeURIComponent(event.title.split(' ')[0])}`}>
                                    <Button size="sm" variant="outline" className="h-7 px-3 text-xs">
                                        <ExternalLink className="w-3 h-3 mr-1" />
                                        Details
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-8 text-gray-500">
                        <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm">No upcoming events</p>
                        <p className="text-xs mt-1">Check back soon!</p>
                    </div>
                )}
                
                <Link to={createPageUrl("UpcomingEvents")}>
                    <Button variant="outline" className="w-full mt-4 rounded-brand">
                        <Users className="w-4 h-4 mr-2" />
                        View All Events
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
}
