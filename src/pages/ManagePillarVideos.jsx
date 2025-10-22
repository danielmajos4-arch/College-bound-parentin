import React, { useState, useEffect } from 'react';
import { PillarVideo } from '@/api/entities';
import { User } from '@/api/entities';
import { UploadFile } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Save, X, Video, Upload, Link as LinkIcon, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

const initialFormData = {
    pillar_id: 1,
    title: '',
    description: '',
    videoId: '',
    order: 1
};

export default function ManagePillarVideos() {
    const [user, setUser] = useState(null);
    const [videos, setVideos] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingVideo, setEditingVideo] = useState(null);
    const [formData, setFormData] = useState(initialFormData);
    const [videoUploadMethod, setVideoUploadMethod] = useState('url');
    const [isVideoUploading, setIsVideoUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [selectedVideoFile, setSelectedVideoFile] = useState(null);

    useEffect(() => {
        const checkUserAndLoad = async () => {
            try {
                const currentUser = await User.me();
                setUser(currentUser);
                if (currentUser.role === 'admin') {
                    loadVideos();
                }
            } catch {
                setUser(null);
            }
        };
        checkUserAndLoad();
    }, []);

    const loadVideos = async () => {
        try {
            const videoData = await PillarVideo.list('order');
            setVideos(videoData);
        } catch (error) {
            toast.error('Failed to load videos.');
        }
    };

    const handleOpenForm = (video = null) => {
        if (video) {
            setEditingVideo(video);
            setFormData(video);
        } else {
            setEditingVideo(null);
            const nextOrder = videos.length > 0 ? Math.max(...videos.map(v => v.order)) + 1 : 1;
            setFormData({ ...initialFormData, order: nextOrder, pillar_id: 0 });
        }
        setIsFormOpen(true);
        setUploadError('');
        setSelectedVideoFile(null);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setEditingVideo(null);
        setFormData(initialFormData);
        setUploadError('');
        setSelectedVideoFile(null);
    };

    const handleVideoFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            console.log("--- Video File Debug ---");
            console.log("File Name:", file.name);
            console.log("File Size (bytes):", file.size);
            const sizeInMB = file.size / (1024 * 1024);
            console.log("File Size (MB):", sizeInMB.toFixed(2));

            // Validate file type
            const validVideoTypes = ['video/mp4', 'video/webm', 'video/mov', 'video/avi', 'video/quicktime'];
            if (!validVideoTypes.includes(file.type)) {
                setUploadError('Please select a valid video file (MP4, WebM, MOV, AVI)');
                return;
            }

            // Validate file size (30MB limit to stay under server limits)
            if (file.size > 30 * 1024 * 1024) {
                setUploadError(`This video file is ${sizeInMB.toFixed(1)}MB, which exceeds our 30MB upload limit. Please compress your video or use a YouTube link instead.`);
                return;
            }

            setSelectedVideoFile(file);
            setUploadError('');
        }
    };

    const handleVideoUpload = async () => {
        if (!selectedVideoFile) return;

        setIsVideoUploading(true);
        setUploadError('');

        try {
            const { file_url } = await UploadFile({ file: selectedVideoFile });
            setFormData(prev => ({ ...prev, videoId: file_url }));
            setSelectedVideoFile(null);
            toast.success('Video uploaded successfully!');
        } catch (error) {
            console.error('Video upload error:', error);
            let errorMessage = 'Failed to upload video file. Please try again.';
            
            if (error.message) {
                if (error.message.includes('413') || error.message.includes('Payload too large')) {
                    errorMessage = 'File is too large for upload. Please use a file under 30MB or use a YouTube link instead.';
                } else if (error.message.includes('Network Error') || error.message.includes('500') || error.message.includes('544') || error.message.includes('Timeout')) {
                    errorMessage = 'A server error occurred during upload. This is often temporary. Please try again in a moment.';
                }
            }
            
            setUploadError(errorMessage);
            toast.error(errorMessage);
        }

        setIsVideoUploading(false);
    };

    const handleSave = async () => {
        if (!formData.title || !formData.videoId) {
            toast.error('Title and Video ID/URL are required.');
            return;
        }

        // Validate pillar_id is between 0-9
        if (formData.pillar_id < 0 || formData.pillar_id > 9) {
            toast.error('Pillar # must be between 0 (Introduction) and 9.');
            return;
        }

        try {
            if (editingVideo) {
                await PillarVideo.update(editingVideo.id, formData);
                toast.success('Video updated successfully.');
            } else {
                await PillarVideo.create(formData);
                toast.success('Video created successfully.');
            }
            loadVideos();
            handleCloseForm();
        } catch (error) {
            toast.error('Failed to save video.');
        }
    };
    
    const handleDelete = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video?')) return;
        
        try {
            await PillarVideo.delete(videoId);
            toast.success('Video deleted successfully.');
            loadVideos();
        } catch (error) {
            toast.error('Failed to delete video.');
        }
    };

    if (!user) return <div className="p-8">Loading user...</div>;
    if (user.role !== 'admin') return <div className="p-8 text-red-600">Access Denied. You must be an admin.</div>;

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Manage 9 Pillars Videos</h1>
                <Button 
                    onClick={() => handleOpenForm()}
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                >
                    <Plus className="w-4 h-4 mr-2" /> Add Video
                </Button>
            </div>

            <Card>
                <CardContent className="p-6">
                    <div className="space-y-4">
                        {videos.map(video => (
                            <div key={video.id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div>
                                    <h3 className="font-semibold">
                                        {video.pillar_id === 0 ? 'Introduction' : `Pillar ${video.pillar_id}`}: {video.title} (Order: {video.order})
                                    </h3>
                                    <p className="text-sm text-gray-600">{video.description}</p>
                                    <p className="text-xs text-gray-500">Video ID: {video.videoId}</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="outline" onClick={() => handleOpenForm(video)}>
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleDelete(video.id)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="bg-white text-black max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-gray-900">{editingVideo ? 'Edit Pillar Video' : 'Add New Pillar Video'}</DialogTitle>
                    </DialogHeader>
                    
                    {uploadError && (
                        <Alert className="mb-6" variant="destructive">
                            <AlertDescription>{uploadError}</AlertDescription>
                        </Alert>
                    )}

                    <div className="grid gap-6 py-4 bg-white">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="title" className="text-gray-900">Title *</Label>
                                    <Input 
                                        id="title" 
                                        value={formData.title} 
                                        onChange={e => setFormData({...formData, title: e.target.value})} 
                                        className="bg-white border-gray-300 text-gray-900 mt-1" 
                                        placeholder="Enter video title"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="description" className="text-gray-900">Description</Label>
                                    <Textarea 
                                        id="description" 
                                        value={formData.description} 
                                        onChange={e => setFormData({...formData, description: e.target.value})} 
                                        className="bg-white border-gray-300 text-gray-900 mt-1" 
                                        placeholder="Enter video description"
                                    />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="pillar_id" className="text-gray-900">Pillar # *</Label>
                                    <Input 
                                        id="pillar_id" 
                                        type="number" 
                                        min="0" 
                                        max="9" 
                                        value={formData.pillar_id} 
                                        onChange={e => setFormData({...formData, pillar_id: parseInt(e.target.value) || 0})} 
                                        className="bg-white border-gray-300 text-gray-900 mt-1" 
                                        placeholder="0 for Introduction, 1-9 for Pillars"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="order" className="text-gray-900">Display Order *</Label>
                                    <Input 
                                        id="order" 
                                        type="number" 
                                        value={formData.order} 
                                        onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 0})} 
                                        className="bg-white border-gray-300 text-gray-900 mt-1" 
                                        placeholder="Order in slider"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Video Upload Section */}
                        <div className="space-y-4">
                            <Label className="text-gray-900">Video *</Label>
                            <Tabs value={videoUploadMethod} onValueChange={setVideoUploadMethod}>
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="url" className="flex items-center gap-2">
                                        <LinkIcon className="w-4 h-4" />
                                        YouTube URL
                                    </TabsTrigger>
                                    <TabsTrigger value="upload" className="flex items-center gap-2">
                                        <Upload className="w-4 h-4" />
                                        Upload Video File
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="url" className="space-y-2">
                                    <Input
                                        value={formData.videoId}
                                        onChange={(e) => setFormData({...formData, videoId: e.target.value})}
                                        placeholder="https://youtube.com/watch?v=... or just the video ID"
                                        className="bg-white border-gray-300 text-gray-900"
                                    />
                                    <p className="text-sm text-gray-500">
                                        YouTube URL or video ID (e.g., FigzU1RrRUI)
                                    </p>
                                </TabsContent>

                                <TabsContent value="upload" className="space-y-4">
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={handleVideoFileSelect}
                                            className="hidden"
                                            id="video-upload"
                                            disabled={isVideoUploading}
                                        />
                                        <label htmlFor="video-upload" className="cursor-pointer">
                                            <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                            <p className="text-lg font-medium text-gray-900 mb-2">
                                                Click to select video file
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Supports MP4, WebM, MOV, AVI (max 30MB)
                                            </p>
                                        </label>
                                    </div>

                                    {selectedVideoFile && (
                                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <Video className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{selectedVideoFile.name}</p>
                                                    <p className="text-sm text-gray-500">
                                                        {(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} MB
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                onClick={handleVideoUpload}
                                                disabled={isVideoUploading}
                                                className="bg-blue-600 hover:bg-blue-700"
                                            >
                                                {isVideoUploading ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    'Upload Video'
                                                )}
                                            </Button>
                                        </div>
                                    )}

                                    {formData.videoId && videoUploadMethod === 'upload' && (
                                        <div className="p-3 bg-green-50 rounded-lg">
                                            <p className="text-sm text-green-800">
                                                ✅ Video file uploaded successfully
                                            </p>
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        </div>
                    </div>

                    <DialogFooter className="bg-white">
                        <Button variant="outline" onClick={handleCloseForm} className="bg-white text-gray-900 border-gray-300 hover:bg-gray-50">Cancel</Button>
                        <Button onClick={handleSave} disabled={isVideoUploading} className="bg-orange-600 hover:bg-orange-700 text-white">
                            <Save className="w-4 h-4 mr-2" />
                            {editingVideo ? 'Update Video' : 'Create Video'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}