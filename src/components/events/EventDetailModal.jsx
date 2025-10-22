
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, MapPin, Video, Users, CheckCircle, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import AddToCalendar from './AddToCalendar';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function EventDetailModal({ event, isOpen, onClose, user, rsvpStatus, handleRSVP }) {
  if (!event) return null;

  const eventDate = new Date(event.start_date);
  const endDate = new Date(event.end_date);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-0 shadow-2xl">
        <DialogHeader className="pb-0">
          {event.header_image_url && (
            <img src={event.header_image_url} alt={event.title} className="w-full h-48 object-cover rounded-lg mb-4" />
          )}
          <div className="space-y-4">
            <DialogTitle className="text-2xl font-bold text-gray-900 mb-3">{event.title}</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="font-medium">{format(eventDate, 'MMM d, yyyy')}</span>
                    <span className="text-gray-400">&bull;</span>
                    <span>{format(eventDate, 'h:mm a')} - {format(endDate, 'h:mm a')} {event.timezone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {event.event_type === 'online' ? 
                      <Video className="w-4 h-4 text-green-600" /> : 
                      <MapPin className="w-4 h-4 text-red-600" />
                    }
                    <span>{event.event_type === 'online' ? (event.platform === 'zoom' ? 'Zoom Meeting' : 'Online Event') : event.location}</span>
                  </div>
                  {event.host_name && (
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-600" />
                      <span>Hosted by <strong>{event.host_name}</strong></span>
                    </div>
                  )}
                </div>
                <div className="bg-white border-l-4 border-blue-500 pl-4">
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{event.description}</p>
                </div>
              </div>
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50 p-4 rounded-lg mt-6">
          <div className="flex flex-wrap gap-3">
            {rsvpStatus === 'going' ? (
              <Badge className="bg-green-100 text-green-800 border-green-200 text-base py-2 px-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                You're Going!
              </Badge>
            ) : event.rsvp_enabled && !event.close_rsvps && user ? (
              <Button onClick={() => handleRSVP(event.id, 'going')} className="bg-orange-500 hover:bg-orange-600 text-white">
                RSVP Now
              </Button>
            ) : null}
            <AddToCalendar event={event} />
          </div>
          
          <div className="flex flex-wrap gap-3">
            {event.meeting_link && (
                <a href={event.meeting_link} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
                        <Video className="w-4 h-4" /> Join Meeting
                    </Button>
                </a>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
