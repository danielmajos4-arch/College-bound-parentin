
import React, { useState, useEffect } from 'react';
import { Event } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
    Plus,
    Calendar as CalendarIcon,
    Clock,
    Save,
    Trash2,
    Edit,
    Eye
} from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import { UploadFile } from '@/api/integrations';

export default function ManageEvents() {
    const [events, setEvents] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [editingEvent, setEditingEvent] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedImageFile, setSelectedImageFile] = useState(null);
    const [activeTab, setActiveTab] = useState('create'); // Add active tab state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        start_date: null,
        end_date: null,
        timezone: 'America/Chicago',
        event_type: 'online',
        platform: 'zoom',
        meeting_type: 'meeting',
        meeting_link: '',
        meeting_id: '',
        meeting_passcode: '',
        header_image_url: '',
        location: '',
        is_repeat_event: false,
        repeat_pattern: 'weekly',
        rsvp_enabled: true,
        restrict_event_link: false,
        close_rsvps: false,
        show_live_indicator: true,
        max_attendees: '',
        host_name: '',
        host_email: '',
        status: 'published',
        audience_type: 'all_users' // New field: Default to all users
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [eventsData, userData] = await Promise.all([
                Event.list('-created_date'),
                User.me()
            ]);

            setEvents(eventsData);
            setUser(userData);

            // Set default host info from user
            if (userData) {
                setFormData(prev => ({
                    ...prev,
                    host_name: userData.full_name || `${userData.first_name} ${userData.last_name}`,
                    host_email: userData.email
                }));
            }
        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Failed to load events');
        }
        setIsLoading(false);
    };

    const handleImageFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Validate file type
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                toast.error('Please select a valid image file (JPEG, PNG, WebP)');
                return;
            }

            // Validate file size (5MB limit)
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image file must be under 5MB');
                return;
            }

            setSelectedImageFile(file);
        }
    };

    const handleImageUpload = async () => {
        if (!selectedImageFile) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file: selectedImageFile });
            setFormData(prev => ({ ...prev, header_image_url: file_url }));
            setSelectedImageFile(null); // Clear selected file after upload
            toast.success('Image uploaded successfully!');
        } catch (error) {
            console.error('Image upload error:', error);
            let errorMessage = 'Failed to upload image. Please try again.';
            if (error.message && (error.message.includes('413') || error.message.includes('Payload too large'))) {
                errorMessage = 'Image file is too large. Please use an image under 5MB.';
            }
            toast.error(errorMessage);
        }
        setIsUploading(false);
    };

    const handleSave = async () => {
        try {
            if (!formData.title || !formData.start_date || !formData.end_date) {
                toast.error('Please fill in required fields');
                return;
            }

            const eventData = {
                ...formData,
                start_date: formData.start_date.toISOString(),
                end_date: formData.end_date.toISOString(),
                max_attendees: formData.max_attendees ? parseInt(formData.max_attendees) : null
            };

            if (editingEvent) {
                await Event.update(editingEvent.id, eventData);
                toast.success('Event updated successfully');
            } else {
                await Event.create(eventData);
                toast.success('Event created successfully');
            }

            resetForm();
            loadData();
            setActiveTab('manage'); // Switch to manage tab after saving
        } catch (error) {
            console.error('Error saving event:', error);
            toast.error('Failed to save event');
        }
    };

    const handleEdit = (event) => {
        setEditingEvent(event);
        setFormData({
            ...event,
            start_date: event.start_date ? new Date(event.start_date) : null,
            end_date: event.end_date ? new Date(event.end_date) : null,
            max_attendees: event.max_attendees?.toString() || '',
            audience_type: event.audience_type || 'all_users' // Ensure audience_type is set for editing, with a fallback
        });
        setSelectedImageFile(null);
        setActiveTab('create'); // Switch to create tab when editing
    };

    const handleDelete = async (eventId) => {
        if (!confirm('Are you sure you want to delete this event?')) return;

        try {
            await Event.delete(eventId);
            toast.success('Event deleted successfully');
            loadData();
        } catch (error) {
            console.error('Error deleting event:', error);
            toast.error('Failed to delete event');
        }
    };

    const resetForm = () => {
        setEditingEvent(null);
        setSelectedImageFile(null);
        setFormData({
            title: '',
            description: '',
            start_date: null,
            end_date: null,
            timezone: 'America/Chicago',
            event_type: 'online',
            platform: 'zoom',
            meeting_type: 'meeting',
            meeting_link: '',
            meeting_id: '',
            meeting_passcode: '',
            header_image_url: '',
            location: '',
            is_repeat_event: false,
            repeat_pattern: 'weekly',
            rsvp_enabled: true,
            restrict_event_link: false,
            close_rsvps: false,
            show_live_indicator: true,
            max_attendees: '',
            host_name: user?.full_name || `${user?.first_name} ${user?.last_name}` || '',
            host_email: user?.email || '',
            status: 'published',
            audience_type: 'all_users' // Reset audience_type to default
        });
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Event Admin Console</h1>
                    <p className="text-gray-600">Create and manage community events</p>
                </div>
                <Link to={createPageUrl('UpcomingEvents')}>
                    <Button variant="outline">
                        <Eye className="w-4 h-4 mr-2" />
                        View Public Events
                    </Button>
                </Link>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList>
                    <TabsTrigger value="create">
                        <Plus className="w-4 h-4 mr-2" />
                        {editingEvent ? 'Edit Event' : 'Create Event'}
                    </TabsTrigger>
                    <TabsTrigger value="manage">Manage Events ({events.length})</TabsTrigger>
                </TabsList>

                {/* Create/Edit Event Tab */}
                <TabsContent value="create">
                    <Card>
                        <CardHeader>
                            <CardTitle>{editingEvent ? 'Edit Event' : 'Create New Event'}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Basic Info */}
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="title">Event Title *</Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                        placeholder="Add a Title"
                                        className="mt-1"
                                    />
                                </div>

                                {/* Date and Time */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <Label>Start Date & Time *</Label>
                                        <div className="flex gap-2 mt-1">
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button variant="outline" className="justify-start text-left">
                                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                                        {formData.start_date ? format(formData.start_date, 'MM/dd/yyyy') : 'Select date'}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0">
                                                    <Calendar
                                                        mode="single"
                                                        selected={formData.start_date}
                                                        onSelect={(date) => setFormData(prev => ({ ...prev, start_date: date }))}
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <Input
                                                type="time"
                                                value={formData.start_date ? format(formData.start_date, 'HH:mm') : ''}
                                                onChange={(e) => {
                                                    if (formData.start_date && e.target.value) {
                                                        const [hours, minutes] = e.target.value.split(':');
                                                        const newDate = new Date(formData.start_date);
                                                        newDate.setHours(parseInt(hours), parseInt(minutes));
                                                        setFormData(prev => ({ ...prev, start_date: newDate }));
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <Label>End Date & Time *</Label>
                                        <div className="flex gap-2 mt-1">
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button variant="outline" className="justify-start text-left">
                                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                                        {formData.end_date ? format(formData.end_date, 'MM/dd/yyyy') : 'Select date'}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0">
                                                    <Calendar
                                                        mode="single"
                                                        selected={formData.end_date}
                                                        onSelect={(date) => setFormData(prev => ({ ...prev, end_date: date }))}
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <Input
                                                type="time"
                                                value={formData.end_date ? format(formData.end_date, 'HH:mm') : ''}
                                                onChange={(e) => {
                                                    if (formData.end_date && e.target.value) {
                                                        const [hours, minutes] = e.target.value.split(':');
                                                        const newDate = new Date(formData.end_date);
                                                        newDate.setHours(parseInt(hours), parseInt(minutes));
                                                        setFormData(prev => ({ ...prev, end_date: newDate }));
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* New Audience Visibility Field */}
                                <div>
                                    <Label htmlFor="audience_type">Audience Visibility</Label>
                                    <Select
                                        value={formData.audience_type || 'all_users'}
                                        onValueChange={(value) => setFormData(prev => ({ ...prev, audience_type: value }))}
                                    >
                                        <SelectTrigger className="mt-1">
                                            <SelectValue placeholder="Who can see this event?" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all_users">All Users (Free + Premium)</SelectItem>
                                            <SelectItem value="premium_members">Premium Members Only</SelectItem>
                                            <SelectItem value="admin_only">Admin Only</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Controls who can view and RSVP for this event
                                    </p>
                                </div>

                                {/* Event Type */}
                                <div className="space-y-4">
                                    <div>
                                        <Label>Event Type</Label>
                                        <div className="flex gap-4 mt-2">
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name="event_type"
                                                    value="online"
                                                    checked={formData.event_type === 'online'}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, event_type: e.target.value }))}
                                                    className="mr-2"
                                                />
                                                Online
                                            </label>
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name="event_type"
                                                    value="local"
                                                    checked={formData.event_type === 'local'}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, event_type: e.target.value }))}
                                                    className="mr-2"
                                                />
                                                Local
                                            </label>
                                        </div>
                                    </div>

                                    {formData.event_type === 'online' && (
                                        <div>
                                            <Label>Platform</Label>
                                            <Select
                                                value={formData.platform}
                                                onValueChange={(value) => setFormData(prev => ({ ...prev, platform: value }))}
                                            >
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="zoom">Zoom</SelectItem>
                                                    <SelectItem value="cbp_livestream">College Bound Parenting Livestream</SelectItem>
                                                    <SelectItem value="external_livestream">External Livestream</SelectItem>
                                                    <SelectItem value="text_chat">Text Chat</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {formData.event_type === 'local' && (
                                        <div>
                                            <Label htmlFor="location">Location</Label>
                                            <Input
                                                id="location"
                                                value={formData.location}
                                                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                                                placeholder="Enter venue address"
                                                className="mt-1"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Meeting Details */}
                                {formData.event_type === 'online' && (
                                    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                                        <h3 className="font-medium">Meeting Details</h3>

                                        <div>
                                            <Label htmlFor="meeting_link">Meeting Link</Label>
                                            <Input
                                                id="meeting_link"
                                                value={formData.meeting_link}
                                                onChange={(e) => setFormData(prev => ({ ...prev, meeting_link: e.target.value }))}
                                                placeholder="https://zoom.us/j/..."
                                                className="mt-1"
                                            />
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <Label htmlFor="meeting_id">Meeting ID</Label>
                                                <Input
                                                    id="meeting_id"
                                                    value={formData.meeting_id}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, meeting_id: e.target.value }))}
                                                    placeholder="123 456 789"
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="meeting_passcode">Passcode</Label>
                                                <Input
                                                    id="meeting_passcode"
                                                    value={formData.meeting_passcode}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, meeting_passcode: e.target.value }))}
                                                    placeholder="Optional"
                                                    className="mt-1"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Header Image Upload Section */}
                                <div className="space-y-4">
                                    <h3 className="font-medium">Event Header Image</h3>

                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageFileSelect}
                                            className="hidden"
                                            id="image-upload"
                                            disabled={isUploading}
                                        />
                                        <label htmlFor="image-upload" className="cursor-pointer">
                                            <div className="w-12 h-12 bg-gray-200 rounded-lg mx-auto mb-4 flex items-center justify-center text-2xl">
                                                📸
                                            </div>
                                            <p className="text-lg font-medium text-gray-900 mb-2">
                                                Click to select header image
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Supports JPEG, PNG, WebP (max 5MB)
                                            </p>
                                        </label>
                                    </div>

                                    {selectedImageFile && (
                                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-xl">
                                                    📷
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{selectedImageFile.name}</p>
                                                    <p className="text-sm text-gray-500">
                                                        {(selectedImageFile.size / (1024 * 1024)).toFixed(1)} MB
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                onClick={handleImageUpload}
                                                disabled={isUploading}
                                                className="bg-blue-600 hover:bg-blue-700"
                                            >
                                                {isUploading ? (
                                                    <>
                                                        <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    'Upload Image'
                                                )}
                                            </Button>
                                        </div>
                                    )}

                                    {formData.header_image_url && !selectedImageFile && (
                                        <div className="p-3 bg-green-50 rounded-lg">
                                            <p className="text-sm text-green-800 mb-2">
                                                ✅ Header image uploaded successfully
                                            </p>
                                            <img
                                                src={formData.header_image_url}
                                                alt="Header preview"
                                                className="w-full h-32 object-cover rounded-md"
                                            />
                                        </div>
                                    )}

                                    <div>
                                        <Label htmlFor="header_image_url_manual">Or paste image URL</Label>
                                        <Input
                                            id="header_image_url_manual"
                                            value={formData.header_image_url}
                                            onChange={(e) => setFormData(prev => ({ ...prev, header_image_url: e.target.value }))}
                                            placeholder="https://..."
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Recurring Event Settings */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="is_repeat_event">Recurring Event</Label>
                                        <Switch
                                            id="is_repeat_event"
                                            checked={formData.is_repeat_event}
                                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_repeat_event: checked }))}
                                        />
                                    </div>

                                    {formData.is_repeat_event && (
                                        <div>
                                            <Label>Repeat Pattern</Label>
                                            <Select
                                                value={formData.repeat_pattern}
                                                onValueChange={(value) => setFormData(prev => ({ ...prev, repeat_pattern: value }))}
                                            >
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="daily">Daily</SelectItem>
                                                    <SelectItem value="weekly">Weekly</SelectItem>
                                                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                                                    <SelectItem value="monthly">Monthly</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                </div>

                                {/* Settings */}
                                <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                                    <h3 className="font-medium">Event Settings</h3>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                                            <Label htmlFor="rsvp_enabled" className="text-orange-800 font-medium">RSVPs</Label>
                                            <Switch
                                                id="rsvp_enabled"
                                                checked={formData.rsvp_enabled}
                                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, rsvp_enabled: checked }))}
                                                className="data-[state=checked]:bg-orange-500"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                                            <Label htmlFor="restrict_event_link" className="text-orange-800 font-medium">Restrict Event Link</Label>
                                            <Switch
                                                id="restrict_event_link"
                                                checked={formData.restrict_event_link}
                                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, restrict_event_link: checked }))}
                                                className="data-[state=checked]:bg-orange-500"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                                            <Label htmlFor="close_rsvps" className="text-orange-800 font-medium">Close RSVPs</Label>
                                            <Switch
                                                id="close_rsvps"
                                                checked={formData.close_rsvps}
                                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, close_rsvps: checked }))}
                                                className="data-[state=checked]:bg-orange-500"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-3 bg-gray-100 rounded-lg border border-gray-200">
                                            <Label htmlFor="show_live_indicator" className="text-gray-700 font-medium">Show Live Indicator</Label>
                                            <Switch
                                                id="show_live_indicator"
                                                checked={formData.show_live_indicator}
                                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, show_live_indicator: checked }))}
                                            />
                                        </div>
                                        {/* Event Status Dropdown */}
                                        <div className="p-3 bg-gray-100 rounded-lg border border-gray-200">
                                            <Label htmlFor="status">Event Status</Label>
                                            <Select
                                                value={formData.status}
                                                onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                                            >
                                                <SelectTrigger className="mt-1">
                                                    <SelectValue placeholder="Select status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="draft">Draft</SelectItem>
                                                    <SelectItem value="published">Published</SelectItem>
                                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    <SelectItem value="completed">Completed</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>

                                {/* About Event */}
                                <div className="space-y-4">
                                    <h3 className="font-medium">About Event</h3>

                                    <div>
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea
                                            id="description"
                                            value={formData.description}
                                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                            placeholder="Describe your new event"
                                            rows={6}
                                            className="mt-1"
                                        />
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="host_name">Host Name</Label>
                                            <Input
                                                id="host_name"
                                                value={formData.host_name}
                                                onChange={(e) => setFormData(prev => ({ ...prev, host_name: e.target.value }))}
                                                placeholder="e.g., Jane Doe"
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="host_email">Host Email</Label>
                                            <Input
                                                id="host_email"
                                                type="email"
                                                value={formData.host_email}
                                                onChange={(e) => setFormData(prev => ({ ...prev, host_email: e.target.value }))}
                                                placeholder="host@example.com"
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-end gap-3 pt-6 border-t">
                                    {editingEvent && (
                                        <Button variant="outline" onClick={resetForm}>
                                            Cancel
                                        </Button>
                                    )}
                                    <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
                                        <Save className="w-4 h-4 mr-2" />
                                        {editingEvent ? 'Update Event' : 'Create Event'}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Manage Events Tab */}
                <TabsContent value="manage">
                    <Card>
                        <CardHeader>
                            <CardTitle>All Events</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {events.length === 0 ? (
                                <div className="text-center py-12">
                                    <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Events Yet</h3>
                                    <p className="text-gray-600">Create your first event to get started.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {events.map(event => (
                                        <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{event.title}</h3>
                                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                                    <span>
                                                        {event.start_date ? format(new Date(event.start_date), 'MMM d, yyyy h:mm a') : 'No date set'}
                                                    </span>
                                                    <Badge variant={event.status === 'published' ? 'default' : 'secondary'}>
                                                        {event.status}
                                                    </Badge>
                                                    <Badge variant={event.event_type === 'online' ? 'default' : 'outline'}>
                                                        {event.event_type}
                                                    </Badge>
                                                    {/* Display Audience Type */}
                                                    <Badge variant={
                                                        event.audience_type === 'all_users' ? 'default' :
                                                        event.audience_type === 'premium_members' ? 'secondary' :
                                                        event.audience_type === 'admin_only' ? 'destructive' : 'outline'
                                                    }>
                                                        {event.audience_type === 'all_users' ? 'All Users' :
                                                         event.audience_type === 'premium_members' ? 'Premium' :
                                                         event.audience_type === 'admin_only' ? 'Admin Only' : 'N/A'}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Link to={createPageUrl(`Event/${event.id}`)}>
                                                    <Button size="sm" variant="outline">
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleEdit(event)}
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => handleDelete(event.id)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
