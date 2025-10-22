import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Event as EventEntity } from '@/api/entities';
import { EventRSVP } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
    Calendar,
    Clock, 
    MapPin, 
    Users, 
    Video,
    Share2,
    Copy,
    CheckCircle,
    ArrowLeft
} from 'lucide-react';
import { format, isAfter } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function EventPage() {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [user, setUser] = useState(null);
    const [userRSVP, setUserRSVP] = useState(null);
    const [attendeeCount, setAttendeeCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const loadEventData = useCallback(async () => {
        try {
            const [eventData, userData] = await Promise.all([
                EventEntity.filter({ id }, '', 1).then(results => results[0]),
                User.me().catch(() => null)
            ]);

            setEvent(eventData);
            setUser(userData);

            if (eventData && userData) {
                const rsvps = await EventRSVP.filter({ event_id: eventData.id });
                const userRsvp = rsvps.find(r => r.user_id === userData.id);
                setUserRSVP(userRsvp);
                setAttendeeCount(rsvps.filter(r => r.status === 'going').length);
            }
        } catch (error) {
            console.error('Error loading event:', error);
        }
        setIsLoading(false);
    }, [id]);

    useEffect(() => {
        loadEventData();
    }, [loadEventData]);

    const handleRSVP = async (status) => {
        if (!user || !event) return;

        try {
            if (userRSVP) {
                await EventRSVP.update(userRSVP.id, { status });
                setUserRSVP({ ...userRSVP, status });
            } else {
                const newRSVP = await EventRSVP.create({
                    event_id: event.id,
                    user_id: user.id,
                    status
                });
                setUserRSVP(newRSVP);
            }
            
            // Update attendee count
            const rsvps = await EventRSVP.filter({ event_id: event.id });
            setAttendeeCount(rsvps.filter(r => r.status === 'going').length);
            
            toast.success(status === 'going' ? 'RSVP confirmed!' : 'RSVP updated');
        } catch (error) {
            console.error('Error updating RSVP:', error);
            toast.error('Failed to update RSVP');
        }
    };

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            toast.success('Event link copied to clipboard!');
        } catch (error) {
            toast.error('Failed to copy link');
        }
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>
                <Link to={createPageUrl('UpcomingEvents')}>
                    <Button>Back to Events</Button>
                </Link>
            </div>
        );
    }

    const eventDate = new Date(event.start_date);
    const endDate = new Date(event.end_date);
    const isUpcoming = isAfter(eventDate, new Date());
    const isLive = new Date() >= eventDate && new Date() <= endDate;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 md:p-8 max-w-4xl mx-auto space-y-8"
        >
            {/* Back Button */}
            <Link to={createPageUrl('UpcomingEvents')}>
                <Button variant="ghost" className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Events
                </Button>
            </Link>

            {/* Event Header */}
            <div className="space-y-6">
                {event.header_image_url && (
                    <div className="aspect-video rounded-xl overflow-hidden">
                        <img
                            src={event.header_image_url}
                            alt={event.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="flex flex-col items-center justify-center bg-gradient-to-b from-blue-500 to-teal-500 text-white p-3 rounded-lg min-w-[60px]">
                                <div className="text-lg font-bold">
                                    {format(eventDate, 'dd')}
                                </div>
                                <div className="text-xs uppercase">
                                    {format(eventDate, 'MMM')}
                                </div>
                            </div>
                            
                            {isLive && event.show_live_indicator && (
                                <Badge className="bg-red-500 text-white animate-pulse">
                                    🔴 LIVE NOW
                                </Badge>
                            )}
                        </div>

                        <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {format(eventDate, 'EEEE, MMMM d, yyyy')}
                            </div>
                            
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

                        {event.host_name && (
                            <div className="flex items-center gap-3">
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback>{event.host_name[0]}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-sm text-gray-600">Hosted by</p>
                                    <p className="font-medium">{event.host_name}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3 min-w-[200px]">
                        {isUpcoming && event.rsvp_enabled && !event.close_rsvps ? (
                            <div className="space-y-2">
                                {userRSVP?.status === 'going' ? (
                                    <Button className="w-full bg-green-600 hover:bg-green-700" disabled>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        You're Going
                                    </Button>
                                ) : (
                                    <Button 
                                        className="w-full bg-orange-500 hover:bg-orange-600"
                                        onClick={() => handleRSVP('going')}
                                    >
                                        RSVP - I'm Going
                                    </Button>
                                )}
                                
                                {userRSVP?.status === 'going' && (
                                    <Button 
                                        variant="outline" 
                                        className="w-full"
                                        onClick={() => handleRSVP('not_going')}
                                    >
                                        Change RSVP
                                    </Button>
                                )}
                            </div>
                        ) : isLive && event.meeting_link ? (
                            <Button className="w-full bg-red-500 hover:bg-red-600" asChild>
                                <a href={event.meeting_link} target="_blank" rel="noopener noreferrer">
                                    🔴 Join Live Event
                                </a>
                            </Button>
                        ) : null}

                        <Button variant="outline" onClick={handleShare} className="w-full">
                            <Share2 className="w-4 h-4 mr-2" />
                            Share Event
                        </Button>

                        {attendeeCount > 0 && (
                            <div className="text-center text-sm text-gray-600">
                                <Users className="w-4 h-4 inline mr-1" />
                                {attendeeCount} {attendeeCount === 1 ? 'person' : 'people'} going
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Event Description */}
            <Card>
                <CardHeader>
                    <CardTitle>About This Event</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="prose max-w-none">
                        <p className="whitespace-pre-wrap">{event.description}</p>
                    </div>
                </CardContent>
            </Card>

            {/* Meeting Details for Online Events */}
            {event.event_type === 'online' && (userRSVP?.status === 'going' || !event.restrict_event_link) && (
                <Card>
                    <CardHeader>
                        <CardTitle>Meeting Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {event.meeting_link && (
                            <div>
                                <label className="text-sm font-medium text-gray-700">Meeting Link</label>
                                <div className="flex items-center gap-2 mt-1">
                                    <input
                                        type="text"
                                        value={event.meeting_link}
                                        readOnly
                                        className="flex-1 px-3 py-2 border rounded-md text-sm bg-gray-50"
                                    />
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                            navigator.clipboard.writeText(event.meeting_link);
                                            toast.success('Link copied!');
                                        }}
                                    >
                                        <Copy className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {event.meeting_id && (
                            <div>
                                <label className="text-sm font-medium text-gray-700">Meeting ID</label>
                                <p className="mt-1 text-sm font-mono bg-gray-50 p-2 rounded">
                                    {event.meeting_id}
                                </p>
                            </div>
                        )}

                        {event.meeting_passcode && (
                            <div>
                                <label className="text-sm font-medium text-gray-700">Passcode</label>
                                <p className="mt-1 text-sm font-mono bg-gray-50 p-2 rounded">
                                    {event.meeting_passcode}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </motion.div>
    );
}