import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { CalendarPlus } from 'lucide-react';

const AddToCalendar = ({ event }) => {
  if (!event) return null;

  const { title, start_date, end_date, description, location, event_type, platform } = event;

  const toUTC = (dateStr) => new Date(dateStr).toISOString().replace(/-|:|\.\d+/g, '');

  const escapeIcsText = (text = '') => {
    return text.replace(/\\/g, '\\\\')
               .replace(/\n/g, '\\n')
               .replace(/,/g, '\\,')
               .replace(/;/g, '\\;');
  };
  
  const eventLocation = event_type === 'online' ? (event.platform === 'zoom' ? 'Zoom Meeting' : 'Online Event') : location;

  const googleCalendarUrl = new URL('https://www.google.com/calendar/render');
  googleCalendarUrl.searchParams.append('action', 'TEMPLATE');
  googleCalendarUrl.searchParams.append('text', title);
  googleCalendarUrl.searchParams.append('dates', `${toUTC(start_date)}/${toUTC(end_date)}`);
  googleCalendarUrl.searchParams.append('details', description);
  googleCalendarUrl.searchParams.append('location', eventLocation);

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `URL:${document.location.href}`,
    `DTSTART:${toUTC(start_date)}`,
    `DTEND:${toUTC(end_date)}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(eventLocation)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\n');

  const icsUrl = `data:text/calendar;charset=utf-8,${encodeURIComponent(icsContent)}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <CalendarPlus className="w-4 h-4 mr-2" />
          Add to Calendar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem asChild>
          <a href={googleCalendarUrl.toString()} target="_blank" rel="noopener noreferrer">
            Google Calendar
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={icsUrl} download={`${title}.ics`}>
            Apple Calendar
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={icsUrl} download={`${title}.ics`}>
            Outlook
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AddToCalendar;