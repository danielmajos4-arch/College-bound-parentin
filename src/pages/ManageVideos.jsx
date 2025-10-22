
import React, { useState, useEffect } from 'react';
import { VideoPost } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
    Plus,
    Video,
    Save,
    Trash2,
    Edit,
    Eye,
    Radio
} from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

export default function ManageVideos() {
    const [videos, setVideos] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [editingVideo, setEditingVideo] = useState(null);
    const [pageContext, setPageContext] = useState('general'); // Added pageContext state
    const [formData, setFormData] = useState({
        title: '',
        summary: '',
        video_url: '',
        thumbnail_url: '',
        cta_label: 'Watch Now',
        cta_url: '',
        tags: [],
        published_at: new Date().toISOString().slice(0, 16),
        is_pinned: false,
        status: 'Published',
        is_live_override: false,
        live_stream_url: '',
        page_context: 'general', // Added page_context to formData
        is_mandatory_for_premium_onboarding: false // Added new field
    });

    useEffect(() => {
        // Get page context from URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const context = urlParams.get('page');
        if (context) {
            setPageContext(context);
            setFormData(prev => ({ ...prev, page_context: context }));
        }
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [videosData, userData] = await Promise.all([
                VideoPost.list('-created_date'),
                User.me()
            ]);

            setVideos(videosData);
            setUser(userData);
        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Failed to load videos');
        }
        setIsLoading(false);
    };

    const handleSave = async () => {
        try {
            if (!formData.title || !formData.video_url) {
                toast.error('Please fill in required fields');
                return;
            }

            // Only include editable fields, exclude read-only fields that might be present in formData from editingVideo
            const videoData = {
                title: formData.title,
                summary: formData.summary,
                video_url: formData.video_url,
                thumbnail_url: formData.thumbnail_url,
                cta_label: formData.cta_label,
                cta_url: formData.cta_url,
                tags: Array.isArray(formData.tags) ? formData.tags : formData.tags.split(',').map(tag => tag.trim()),
                published_at: new Date(formData.published_at).toISOString(),
                is_pinned: formData.is_pinned,
                status: formData.status,
                is_live_override: formData.is_live_override,
                live_stream_url: formData.live_stream_url,
                page_context: formData.page_context,
                is_mandatory_for_premium_onboarding: formData.is_mandatory_for_premium_onboarding
            };

            if (editingVideo) {
                await VideoPost.update(editingVideo.id, videoData);
                toast.success('Video updated successfully');
            } else {
                await VideoPost.create(videoData);
                toast.success('Video created successfully');
            }

            resetForm();
            loadData();
        } catch (error) {
            console.error('Error saving video:', error);
            toast.error('Failed to save video');
        }
    };

    const handleEdit = (video) => {
        setEditingVideo(video);
        setFormData({
            ...video,
            published_at: new Date(video.published_at).toISOString().slice(0, 16),
            tags: Array.isArray(video.tags) ? video.tags.join(', ') : video.tags || '',
            page_context: video.page_context || 'general', // Ensure page_context is set for editing
            is_mandatory_for_premium_onboarding: video.is_mandatory_for_premium_onboarding || false // Ensure new field is set for editing
        });
    };

    const handleDelete = async (videoId) => {
        if (!confirm('Are you sure you want to delete this video?')) return;

        try {
            await VideoPost.delete(videoId);
            toast.success('Video deleted successfully');
            loadData();
        } catch (error) {
            console.error('Error deleting video:', error);
            toast.error('Failed to delete video');
        }
    };

    const resetForm = () => {
        setEditingVideo(null);
        setFormData({
            title: '',
            summary: '',
            video_url: '',
            thumbnail_url: '',
            cta_label: 'Watch Now',
            cta_url: '',
            tags: [],
            published_at: new Date().toISOString().slice(0, 16),
            is_pinned: false,
            status: 'Published',
            is_live_override: false,
            live_stream_url: '',
            page_context: pageContext, // Reset to current pageContext
            is_mandatory_for_premium_onboarding: false // Reset new field
        });
    };

    const getPageContextLabel = (context) => {
        const labels = {
            'dashboard': 'Dashboard',
            'tour_cbp_ai': 'Tour CBP AI',
            'welcome': 'Welcome Page',
            'general': 'General',
            'premium_dashboard': 'Premium Dashboard' // Added new context label
        };
        return labels[context] || context;
    };

    // Filter videos by page context if specified
    const filteredVideos = pageContext !== 'general' 
        ? videos.filter(video => video.page_context === pageContext)
        : videos;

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
                    <h1 className="text-2xl font-bold text-gray-900">
                        Video Management {pageContext !== 'general' && `- ${getPageContextLabel(pageContext)}`}
                    </h1>
                    <p className="text-gray-600">
                        {pageContext !== 'general' 
                            ? `Manage videos for ${getPageContextLabel(pageContext)}` 
                            : 'Manage featured videos and live streams'
                        }
                    </p>
                </div>
                <Link to={createPageUrl('AdminDashboard')}>
                    <Button variant="outline">
                        <Eye className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                </Link>
            </div>

            <Tabs defaultValue="create" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="create">
                        <Plus className="w-4 h-4 mr-2" />
                        {editingVideo ? 'Edit Video' : 'Create Video'}
                    </TabsTrigger>
                    <TabsTrigger value="manage">
                        Manage Videos ({filteredVideos.length})
                    </TabsTrigger>
                </TabsList>

                {/* Create/Edit Video Tab */}
                <TabsContent value="create">
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {editingVideo ? 'Edit Video Post' : `Create New Video Post${pageContext !== 'general' ? ` for ${getPageContextLabel(pageContext)}` : ''}`}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="title">Video Title *</Label>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                            placeholder="Enter video title"
                                            className="mt-1"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="video_url">Video URL *</Label>
                                        <Input
                                            id="video_url"
                                            value={formData.video_url}
                                            onChange={(e) => setFormData(prev => ({ ...prev, video_url: e.target.value }))}
                                            placeholder="https://youtube.com/watch?v=..."
                                            className="mt-1"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="summary">Summary</Label>
                                        <Textarea
                                            id="summary"
                                            value={formData.summary}
                                            onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                                            placeholder="Brief description of the video"
                                            rows={3}
                                            className="mt-1"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                                        <Input
                                            id="tags"
                                            value={formData.tags}
                                            onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                                            placeholder="college prep, essays, scholarships"
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="page_context">Page Context</Label>
                                        <Select 
                                            value={formData.page_context} 
                                            onValueChange={(value) => setFormData(prev => ({ ...prev, page_context: value }))}
                                        >
                                            <SelectTrigger className="mt-1">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="general">General</SelectItem>
                                                <SelectItem value="dashboard">Dashboard</SelectItem>
                                                <SelectItem value="tour_cbp_ai">Tour CBP AI</SelectItem>
                                                <SelectItem value="welcome">Welcome Page</SelectItem>
                                                <SelectItem value="premium_dashboard">Premium Dashboard</SelectItem> {/* New Select Item */}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="published_at">Publish Date & Time</Label>
                                        <Input
                                            id="published_at"
                                            type="datetime-local"
                                            value={formData.published_at}
                                            onChange={(e) => setFormData(prev => ({ ...prev, published_at: e.target.value }))}
                                            className="mt-1"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="status">Status</Label>
                                        <Select 
                                            value={formData.status} 
                                            onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                                        >
                                            <SelectTrigger className="mt-1">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Draft">Draft</SelectItem>
                                                <SelectItem value="Published">Published</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="is_pinned">Pin to Dashboard</Label>
                                            <Switch
                                                id="is_pinned"
                                                checked={formData.is_pinned}
                                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_pinned: checked }))}
                                            />
                                        </div>

                                        {formData.page_context === 'premium_dashboard' && (
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1 pr-4">
                                                    <Label htmlFor="is_mandatory_for_premium_onboarding">Mandatory for New Premium Members</Label>
                                                    <p className="text-xs text-gray-500 mt-1">New premium members must watch this video before accessing other features</p>
                                                </div>
                                                <Switch
                                                    id="is_mandatory_for_premium_onboarding"
                                                    checked={formData.is_mandatory_for_premium_onboarding}
                                                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_mandatory_for_premium_onboarding: checked }))}
                                                />
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="is_live_override">Force Live State</Label>
                                            <Switch
                                                id="is_live_override"
                                                checked={formData.is_live_override}
                                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_live_override: checked }))}
                                            />
                                        </div>
                                    </div>

                                    {formData.is_live_override && (
                                        <div>
                                            <Label htmlFor="live_stream_url">Live Stream URL</Label>
                                            <Input
                                                id="live_stream_url"
                                                value={formData.live_stream_url}
                                                onChange={(e) => setFormData(prev => ({ ...prev, live_stream_url: e.target.value }))}
                                                placeholder="https://youtube.com/live/..."
                                                className="mt-1"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-6 border-t">
                                {editingVideo && (
                                    <Button variant="outline" onClick={resetForm}>
                                        Cancel
                                    </Button>
                                )}
                                <Button 
                                    onClick={handleSave} 
                                    className="bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    {editingVideo ? 'Update Video' : 'Create Video'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Manage Videos Tab */}
                <TabsContent value="manage">
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {pageContext !== 'general' ? `${getPageContextLabel(pageContext)} Videos` : 'All Videos'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {filteredVideos.length === 0 ? (
                                <div className="text-center py-12">
                                    <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Videos Yet</h3>
                                    <p className="text-gray-600">
                                        Create your first video post{pageContext !== 'general' ? ` for ${getPageContextLabel(pageContext)}` : ''} to get started.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {filteredVideos.map(video => (
                                        <div key={video.id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="font-semibold">{video.title}</h3>
                                                    {video.page_context && video.page_context !== 'general' && (
                                                        <Badge className="bg-blue-100 text-blue-800">
                                                            {getPageContextLabel(video.page_context)}
                                                        </Badge>
                                                    )}
                                                    {video.is_mandatory_for_premium_onboarding && ( // New badge for mandatory premium videos
                                                        <Badge className="bg-orange-100 text-orange-800">
                                                            ⭐ Mandatory Premium
                                                        </Badge>
                                                    )}
                                                    {video.is_pinned && (
                                                        <Badge className="bg-blue-100 text-blue-800">Pinned</Badge>
                                                    )}
                                                    {video.is_live_override && (
                                                        <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
                                                            <Radio className="w-3 h-3" />
                                                            Live
                                                        </Badge>
                                                    )}
                                                    <Badge variant={video.status === 'Published' ? 'default' : 'secondary'}>
                                                        {video.status}
                                                    </Badge>
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    Published: {format(new Date(video.published_at), 'MMM d, yyyy h:mm a')}
                                                </div>
                                            </div>
                                            
                                            <div className="flex gap-2">
                                                <Button 
                                                    size="sm" 
                                                    variant="outline"
                                                    onClick={() => handleEdit(video)}
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button 
                                                    size="sm" 
                                                    variant="destructive"
                                                    onClick={() => handleDelete(video.id)}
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
