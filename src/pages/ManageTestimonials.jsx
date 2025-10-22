
import React, { useState, useEffect } from 'react';
import { ParentTestimonial } from '@/api/entities';
import { User } from '@/api/entities';
import { UploadFile } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, Save, Upload, Link as LinkIcon, Loader2, Video, Image, Play, Star } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';

const initialFormData = {
    parent_name: '',
    student_name: '',
    college: '',
    quote: '',
    video_url: '',
    thumbnail_url: '',
    is_featured: false,
    display_order: 0,
    status: 'active'
};

export default function ManageTestimonials() {
    const [user, setUser] = useState(null);
    const [testimonials, setTestimonials] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTestimonial, setEditingTestimonial] = useState(null);
    const [formData, setFormData] = useState(initialFormData);
    const [videoUploadMethod, setVideoUploadMethod] = useState('url');
    const [thumbnailUploadMethod, setThumbnailUploadMethod] = useState('url');
    const [isVideoUploading, setIsVideoUploading] = useState(false);
    const [isThumbnailUploading, setIsThumbnailUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [selectedVideoFile, setSelectedVideoFile] = useState(null);
    const [selectedThumbnailFile, setSelectedThumbnailFile] = useState(null);

    useEffect(() => {
        const checkUserAndLoad = async () => {
            try {
                const currentUser = await User.me();
                setUser(currentUser);
                if (currentUser.role === 'admin') {
                    loadTestimonials();
                }
            } catch {
                setUser(null);
            }
        };
        checkUserAndLoad();
    }, []);

    const loadTestimonials = async () => {
        try {
            const testimonialsData = await ParentTestimonial.list('display_order');
            setTestimonials(testimonialsData);
        } catch (error) {
            toast.error('Failed to load testimonials.');
        }
        setIsLoading(false);
    };

    const handleOpenForm = (testimonial = null) => {
        if (testimonial) {
            setEditingTestimonial(testimonial);
            setFormData(testimonial);
            // Determine upload method based on URL format
            const isVideoInternal = testimonial.video_url && testimonial.video_url.includes('cdn.cyberbacker.com');
            setVideoUploadMethod(testimonial.video_url && !isVideoInternal ? 'url' : 'upload');
            
            const isThumbnailInternal = testimonial.thumbnail_url && testimonial.thumbnail_url.includes('cdn.cyberbacker.com');
            setThumbnailUploadMethod(testimonial.thumbnail_url && !isThumbnailInternal ? 'url' : 'upload');
        } else {
            setEditingTestimonial(null);
            const nextOrder = testimonials.length > 0 ? Math.max(...testimonials.map(t => t.display_order)) + 1 : 1;
            setFormData({ ...initialFormData, display_order: nextOrder });
            setVideoUploadMethod('url');
            setThumbnailUploadMethod('url');
        }
        setIsFormOpen(true);
        setUploadError('');
        setSelectedVideoFile(null);
        setSelectedThumbnailFile(null);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setEditingTestimonial(null);
        setFormData(initialFormData);
        setUploadError('');
        setSelectedVideoFile(null);
        setSelectedThumbnailFile(null);
        setVideoUploadMethod('url');
        setThumbnailUploadMethod('url');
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

            // Validate file size (30MB limit)
            if (file.size > 30 * 1024 * 1024) {
                setUploadError(`This video file is ${sizeInMB.toFixed(1)}MB, which exceeds our 30MB upload limit. Please compress your video or use a YouTube link instead.`);
                return;
            }

            setSelectedVideoFile(file);
            setUploadError('');
            // Clear any existing video_url if a file is selected for upload
            setFormData(prev => ({ ...prev, video_url: '' }));
        }
    };

    const handleThumbnailFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            console.log("--- Thumbnail File Debug ---");
            console.log("File Name:", file.name);
            console.log("File Size (bytes):", file.size);
            const sizeInMB = file.size / (1024 * 1024);
            console.log("File Size (MB):", sizeInMB.toFixed(2));

            // Validate file type
            const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!validImageTypes.includes(file.type)) {
                setUploadError('Please select a valid image file (JPEG, PNG, WebP)');
                return;
            }

            // Validate file size (10MB limit for images)
            if (file.size > 10 * 1024 * 1024) {
                setUploadError('Image file size must be less than 10MB');
                return;
            }

            setSelectedThumbnailFile(file);
            setUploadError('');
            // Clear any existing thumbnail_url if a file is selected for upload
            setFormData(prev => ({ ...prev, thumbnail_url: '' }));
        }
    };

    const handleVideoUpload = async () => {
        if (!selectedVideoFile) return;

        setIsVideoUploading(true);
        setUploadError('');

        try {
            const { file_url } = await UploadFile({ file: selectedVideoFile });
            setFormData(prev => ({ ...prev, video_url: file_url }));
            setSelectedVideoFile(null); // Clear selected file after successful upload
            toast.success('Video uploaded successfully!');
        } catch (error) {
            console.error('Video upload error:', error);
            let errorMessage = 'Failed to upload video file. Please try again.';
            
            if (error.message) {
                if (error.message.includes('413') || error.message.includes('Payload too large')) {
                    errorMessage = 'The video file is too large. Please use a file under 30MB or provide a YouTube/Vimeo link instead.';
                } else if (error.message.includes('Network Error') || error.message.includes('500') || error.message.includes('544') || error.message.includes('Timeout')) {
                    errorMessage = 'A server error occurred during video upload. This is often temporary. Please try again in a moment.';
                }
            }
            
            setUploadError(errorMessage);
            toast.error(errorMessage);
        }

        setIsVideoUploading(false);
    };

    const handleThumbnailUpload = async () => {
        if (!selectedThumbnailFile) return;

        setIsThumbnailUploading(true);
        setUploadError('');

        try {
            const { file_url } = await UploadFile({ file: selectedThumbnailFile });
            setFormData(prev => ({ ...prev, thumbnail_url: file_url }));
            setSelectedThumbnailFile(null); // Clear selected file after successful upload
            toast.success('Thumbnail uploaded successfully!');
        } catch (error) {
            console.error('Thumbnail upload error:', error);
            let errorMessage = 'Failed to upload thumbnail image. Please try again.';

            if (error.message) {
                if (error.message.includes('413') || error.message.includes('Payload too large')) {
                    errorMessage = 'The image file is too large. Please use a file under 10MB.';
                } else if (error.message.includes('Network Error') || error.message.includes('500') || error.message.includes('544') || error.message.includes('Timeout')) {
                    errorMessage = 'A server error occurred during image upload. This is often temporary. Please try again in a moment.';
                }
            }
            
            setUploadError(errorMessage);
            toast.error(errorMessage);
        }

        setIsThumbnailUploading(false);
    };

    const handleSave = async () => {
        if (!formData.parent_name || !formData.student_name || !formData.college || !formData.quote) {
            toast.error('Please fill in all required fields.');
            return;
        }

        // Validate video_url if upload method is URL
        if (videoUploadMethod === 'url' && formData.video_url && !/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|vimeo\.com|cyberbacker\.com)\//i.test(formData.video_url) && !/\.(mp4|webm|mov|avi)$/i.test(formData.video_url)) {
            toast.error('Please enter a valid video URL (YouTube, Vimeo, Cyberbacker, or direct video file).');
            return;
        }

        // Validate thumbnail_url if upload method is URL
        if (thumbnailUploadMethod === 'url' && formData.thumbnail_url && !/^(https?:\/\/)?(www\.)?[\w-]+\.\w+(\/\S*)?\.(jpg|jpeg|png|gif|webp)$/i.test(formData.thumbnail_url)) {
            toast.error('Please enter a valid image URL (JPG, PNG, WebP, GIF).');
            return;
        }

        try {
            if (editingTestimonial) {
                await ParentTestimonial.update(editingTestimonial.id, formData);
                toast.success('Testimonial updated successfully.');
            } else {
                await ParentTestimonial.create(formData);
                toast.success('Testimonial created successfully.');
            }
            loadTestimonials();
            handleCloseForm();
        } catch (error) {
            console.error('Save testimonial error:', error);
            toast.error('Failed to save testimonial.');
        }
    };

    const handleDelete = async (testimonialId) => {
        if (!window.confirm('Are you sure you want to delete this testimonial?')) return;
        
        try {
            await ParentTestimonial.delete(testimonialId);
            toast.success('Testimonial deleted successfully.');
            loadTestimonials();
        } catch (error) {
            toast.error('Failed to delete testimonial.');
        }
    };

    if (!user) return <div className="p-8">Loading user...</div>;
    if (user.role !== 'admin') return <div className="p-8 text-red-600">Access Denied. You must be an admin.</div>;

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
                    <h1 className="text-2xl font-bold text-gray-900">Manage Family Testimonials</h1>
                    <p className="text-gray-600">Create and manage testimonials for the "Hear from CBP Families" section</p>
                </div>
                <div className="flex gap-3">
                    <Link to={createPageUrl('Welcome')}>
                        <Button variant="outline">
                            View on Welcome Page
                        </Button>
                    </Link>
                    <Button 
                        onClick={() => handleOpenForm()}
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Testimonial
                    </Button>
                </div>
            </div>

            <Card>
                <CardContent className="p-6">
                    <div className="space-y-4">
                        {testimonials.map(testimonial => (
                            <div key={testimonial.id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-start gap-4 flex-1">
                                    <div className="relative w-24 h-16 bg-gray-100 rounded overflow-hidden">
                                        {testimonial.thumbnail_url ? (
                                            <img 
                                                src={testimonial.thumbnail_url} 
                                                alt="Thumbnail" 
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Video className="w-6 h-6 text-gray-400" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                            <Play className="w-4 h-4 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold">{testimonial.parent_name}</h3>
                                            {testimonial.is_featured && (
                                                <Badge className="bg-yellow-100 text-yellow-800">
                                                    <Star className="w-3 h-3 mr-1" />
                                                    Featured
                                                </Badge>
                                            )}
                                            <Badge variant={testimonial.status === 'active' ? 'default' : 'secondary'}>
                                                {testimonial.status}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-2">
                                            {testimonial.student_name} • {testimonial.college} • Order: {testimonial.display_order}
                                        </p>
                                        <p className="text-xs text-gray-500 line-clamp-2">{testimonial.quote}</p>
                                    </div>
                                </div>
                                
                                <div className="flex gap-2">
                                    <Button 
                                        size="sm" 
                                        variant="outline"
                                        onClick={() => handleOpenForm(testimonial)}
                                    >
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        variant="destructive"
                                        onClick={() => handleDelete(testimonial.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}

                        {testimonials.length === 0 && (
                            <div className="text-center py-12">
                                <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Testimonials Yet</h3>
                                <p className="text-gray-600 mb-4">Create your first parent testimonial to get started.</p>
                                <Button onClick={() => handleOpenForm()} className="bg-orange-500 hover:bg-orange-600 text-white">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add First Testimonial
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Add/Edit Dialog */}
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white p-0">
                    <DialogHeader className="p-6 pb-0 bg-white">
                        <DialogTitle className="text-gray-900">
                            {editingTestimonial ? 'Edit Family Testimonial' : 'Add New Family Testimonial'}
                        </DialogTitle>
                    </DialogHeader>
                    
                    <div className="px-6 py-4 space-y-6 bg-white">
                        {uploadError && (
                            <Alert variant="destructive">
                                <AlertDescription>{uploadError}</AlertDescription>
                            </Alert>
                        )}

                        <div className="grid gap-6">
                            {/* Basic Info */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="parent_name" className="text-gray-700">Parent Name *</Label>
                                    <Input
                                        id="parent_name"
                                        value={formData.parent_name}
                                        onChange={e => setFormData({...formData, parent_name: e.target.value})}
                                        placeholder="Enter parent's name"
                                        className="bg-white border-gray-300 text-gray-900"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="student_name" className="text-gray-700">Student Name *</Label>
                                    <Input
                                        id="student_name"
                                        value={formData.student_name}
                                        onChange={e => setFormData({...formData, student_name: e.target.value})}
                                        placeholder="Enter student's name"
                                        className="bg-white border-gray-300 text-gray-900"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="college" className="text-gray-700">College *</Label>
                                <Input
                                    id="college"
                                    value={formData.college}
                                    onChange={e => setFormData({...formData, college: e.target.value})}
                                    placeholder="Enter college name"
                                    className="bg-white border-gray-300 text-gray-900"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quote" className="text-gray-700">Testimonial Quote *</Label>
                                <Textarea
                                    id="quote"
                                    value={formData.quote}
                                    onChange={e => setFormData({...formData, quote: e.target.value})}
                                    placeholder="Enter the testimonial quote"
                                    className="h-24 bg-white border-gray-300 text-gray-900"
                                />
                            </div>

                            {/* Video Upload Section */}
                            <div className="space-y-4">
                                <Label>Video</Label>
                                <Tabs value={videoUploadMethod} onValueChange={setVideoUploadMethod}>
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="url" className="flex items-center gap-2">
                                            <LinkIcon className="w-4 h-4" />
                                            Video URL
                                        </TabsTrigger>
                                        <TabsTrigger value="upload" className="flex items-center gap-2">
                                            <Upload className="w-4 h-4" />
                                            Upload Video File
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="url" className="space-y-2">
                                        <Input
                                            value={formData.video_url}
                                            onChange={(e) => setFormData({...formData, video_url: e.target.value})}
                                            placeholder="https://youtube.com/watch?v=... or direct video file URL"
                                        />
                                        <p className="text-sm text-gray-500">
                                            YouTube, Vimeo, or direct video file URL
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

                                        {formData.video_url && videoUploadMethod === 'upload' && (
                                            <div className="p-3 bg-green-50 rounded-lg">
                                                <p className="text-sm text-green-800">
                                                    ✅ Video file uploaded successfully
                                                </p>
                                            </div>
                                        )}
                                    </TabsContent>
                                </Tabs>
                            </div>

                            {/* Thumbnail Upload Section */}
                            <div className="space-y-4">
                                <Label>Thumbnail Image</Label>
                                <Tabs value={thumbnailUploadMethod} onValueChange={setThumbnailUploadMethod}>
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="url" className="flex items-center gap-2">
                                            <LinkIcon className="w-4 h-4" />
                                            Image URL
                                        </TabsTrigger>
                                        <TabsTrigger value="upload" className="flex items-center gap-2">
                                            <Upload className="w-4 h-4" />
                                            Upload Image
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="url" className="space-y-2">
                                        <Input
                                            value={formData.thumbnail_url}
                                            onChange={(e) => setFormData({...formData, thumbnail_url: e.target.value})}
                                            placeholder="https://example.com/thumbnail.jpg"
                                        />
                                    </TabsContent>

                                    <TabsContent value="upload" className="space-y-4">
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleThumbnailFileSelect}
                                                className="hidden"
                                                id="thumbnail-upload"
                                                disabled={isThumbnailUploading}
                                            />
                                            <label htmlFor="thumbnail-upload" className="cursor-pointer">
                                                <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                <p className="text-lg font-medium text-gray-900 mb-2">
                                                    Click to select thumbnail image
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Supports JPEG, PNG, WebP (max 10MB)
                                                </p>
                                            </label>
                                        </div>

                                        {selectedThumbnailFile && (
                                            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                        <Image className="w-5 h-5 text-green-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{selectedThumbnailFile.name}</p>
                                                        <p className="text-sm text-gray-500">
                                                            {(selectedThumbnailFile.size / (1024 * 1024)).toFixed(1)} MB
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button
                                                    type="button"
                                                    onClick={handleThumbnailUpload}
                                                    disabled={isThumbnailUploading}
                                                    className="bg-green-600 hover:bg-green-700"
                                                >
                                                    {isThumbnailUploading ? (
                                                        <>
                                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                            Uploading...
                                                        </>
                                                    ) : (
                                                        'Upload Image'
                                                    )}
                                                </Button>
                                            </div>
                                        )}

                                        {formData.thumbnail_url && thumbnailUploadMethod === 'upload' && (
                                            <div className="p-3 bg-green-50 rounded-lg">
                                                <p className="text-sm text-green-800">
                                                    ✅ Thumbnail uploaded successfully
                                                </p>
                                            </div>
                                        )}
                                    </TabsContent>
                                </Tabs>
                            </div>

                            {/* Settings */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="display_order" className="text-gray-700">Display Order</Label>
                                    <Input
                                        id="display_order"
                                        type="number"
                                        value={formData.display_order}
                                        onChange={e => setFormData({...formData, display_order: parseInt(e.target.value) || 0})}
                                        placeholder="Display order (lower numbers first)"
                                        className="bg-white border-gray-300 text-gray-900"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="is_featured" className="text-gray-700">Featured Testimonial</Label>
                                        <Switch
                                            id="is_featured"
                                            checked={formData.is_featured}
                                            onCheckedChange={(checked) => setFormData({...formData, is_featured: checked})}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="status" className="text-gray-700">Active Status</Label>
                                        <Switch
                                            id="status"
                                            checked={formData.status === 'active'}
                                            onCheckedChange={(checked) => setFormData({...formData, status: checked ? 'active' : 'inactive'})}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="bg-gray-50 dark:bg-gray-800 p-6 rounded-b-lg">
                        <Button variant="outline" onClick={handleCloseForm}>Cancel</Button>
                        <Button 
                            onClick={handleSave} 
                            disabled={isVideoUploading || isThumbnailUploading}
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {editingTestimonial ? 'Update Testimonial' : 'Create Testimonial'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
