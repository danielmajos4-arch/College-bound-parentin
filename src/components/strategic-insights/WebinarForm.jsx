
import React, { useState } from 'react';
import { UploadFile } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Upload, Link as LinkIcon, Loader2, Video, Image } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

// Updated WEBINAR_TAG_GROUPS to match all sections on Strategic Insights page
const WEBINAR_TAG_GROUPS = {
    "Core Tags": [
        { value: "Replay", label: "Replay", description: "Mark as session replay" }
    ],
    "College Prep Sections": [
        { value: "Foundation", label: "Foundation", description: "Get Informed - Foundation section" },
        { value: "Get Informed", label: "Get Informed", description: "Get Informed - Foundation section" },
        { value: "Parent Foundation", label: "Parent Foundation", description: "Middle School section" },
        { value: "College Prep", label: "High School (9th-11th)", description: "General high school section" },
        { value: "Senior Year Prep", label: "Senior Year Prep", description: "Senior year applications & decisions" },
        { value: "College Success", label: "College Success", description: "Thriving in college" }
    ],
    "Special Categories": [
        { value: "CBP Journey", label: "CBP Journey", description: "Parent journey stories" },
        { value: "Inside HBCU", label: "Inside HBCU", description: "HBCU insights & experiences" },
        { value: "Prestigious Scholarship", label: "Prestigious Scholarship", description: "Competitive scholarship guidance" }
    ]
};

// Flatten all tags for backward compatibility
const ALL_WEBINAR_TAGS = Object.values(WEBINAR_TAG_GROUPS).flat().map(t => t.value);

export default function WebinarForm({ webinar, onSubmit, onCancel }) {
    const [formData, setFormData] = useState(webinar || {
        title: '',
        slug: '',
        description: '',
        content_html: '<h3>Overview</h3><ul><li>Task 1</li><li>Task 2</li></ul><h3>Key Takeaways</h3><ul><li>Insight 1</li><li>Insight 2</li></ul><h3>Resources & Links</h3><p>Coming soon.</p><h3>Transcript</h3><p>Full transcript coming soon.</p>',
        webinar_date: new Date().toISOString().split('T')[0],
        duration: '',
        video_duration_sec: 0,
        tags: ['Replay'],
        speakers: ['CBP AI'],
        video_url: '',
        thumbnail_url: '',
        reference_slug: '',
        is_featured: false
    });

    const [videoUploadMethod, setVideoUploadMethod] = useState('url'); // 'url' or 'upload'
    const [thumbnailUploadMethod, setThumbnailUploadMethod] = useState('url'); // 'url' or 'upload'
    const [isVideoUploading, setIsVideoUploading] = useState(false);
    const [isThumbnailUploading, setIsThumbnailUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [selectedVideoFile, setSelectedVideoFile] = useState(null);
    const [selectedThumbnailFile, setSelectedThumbnailFile] = useState(null);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };
    
    // New handler for tag toggling
    const handleTagToggle = (tag) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.includes(tag) 
                ? prev.tags.filter(t => t !== tag)
                : [...prev.tags, tag]
        }));
    };

    const handleVideoFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // --- DEBUGGING LOGS ---
            console.log("--- Video File Debug ---");
            console.log("File Name:", file.name);
            console.log("File Size (bytes):", file.size);
            const sizeInMB = file.size / (1024 * 1024);
            console.log("File Size (MB):", sizeInMB.toFixed(2));
            // --- END DEBUGGING LOGS ---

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
        }
    };

    const handleThumbnailFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // --- DEBUGGING LOGS ADDED ---
            console.log("--- Thumbnail File Debug ---");
            console.log("File Name:", file.name);
            console.log("File Size (bytes):", file.size);
            const sizeInMB = file.size / (1024 * 1024);
            console.log("File Size (MB):", sizeInMB.toFixed(2));
            console.log("Validation Check: Is size > 10MB?", sizeInMB > 10);
            // --- END DEBUGGING LOGS ---

            // Validate file type
            const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!validImageTypes.includes(file.type)) {
                setUploadError('Please select a valid image file (JPEG, PNG, WebP)');
                return;
            }

            // Validate file size (10MB limit for images)
            if (file.size > 10 * 1024 * 1024) {
                console.error("Validation FAILED: Image is larger than 10MB.");
                setUploadError('Image file size must be less than 10MB');
                return;
            }

            setSelectedThumbnailFile(file);
            setUploadError('');
        }
    };

    const handleVideoUpload = async () => {
        if (!selectedVideoFile) return;

        setIsVideoUploading(true);
        setUploadError('');

        try {
            const { file_url } = await UploadFile({ file: selectedVideoFile });
            setFormData(prev => ({ ...prev, video_url: file_url }));
            setSelectedVideoFile(null);
            toast.success('Video uploaded successfully!');
        } catch (error) {
            console.error('Video upload error:', error);
            let errorMessage = 'Failed to upload video file. Please try again.';
            
            if (error.message) {
                if (error.message.includes('413') || error.message.includes('Payload too large')) {
                    errorMessage = 'File is too large for upload. Please use a file under 30MB or use a YouTube link instead.';
                } else if (error.message.includes('Network Error') || error.message.includes('500')) {
                    errorMessage = 'Server error during upload. Please try a smaller file or use a YouTube link.';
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
            setSelectedThumbnailFile(null);
            toast.success('Thumbnail uploaded successfully!');
        } catch (error) {
            console.error('Thumbnail upload error:', error);
            setUploadError('Failed to upload thumbnail image. Please try again.');
        }

        setIsThumbnailUploading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim() || !formData.slug.trim() || !formData.video_url.trim() || !formData.webinar_date) {
            toast.error('Please fill all required fields: Title, Slug, Video, and Date.');
            return;
        }

        try {
            await onSubmit(formData);
            toast.success(`Webinar ${webinar ? 'updated' : 'created'} successfully!`);
        } catch (error) {
            toast.error('Failed to save webinar. Please try again.');
        }
    };

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>
                    {webinar ? 'Edit Webinar' : 'Add New Webinar'}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {uploadError && (
                    <Alert className="mb-6" variant="destructive">
                        <AlertDescription>{uploadError}</AlertDescription>
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title *</Label>
                            <Input id="title" value={formData.title} onChange={(e) => handleInputChange('title', e.target.value)} placeholder="Enter webinar title" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="slug">Slug *</Label>
                            <Input id="slug" value={formData.slug} onChange={(e) => handleInputChange('slug', e.target.value)} placeholder="unique-url-slug" required />
                        </div>
                    </div>
                    
                    {/* Video Upload Section */}
                    <div className="space-y-4">
                        <Label>Video File *</Label>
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
                                    onChange={(e) => handleInputChange('video_url', e.target.value)}
                                    placeholder="https://youtube.com/watch?v=... or https://example.com/video.mp4"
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
                                    onChange={(e) => handleInputChange('thumbnail_url', e.target.value)}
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

                    <div className="space-y-2">
                        <Label htmlFor="description">Summary / Description</Label>
                        <Textarea id="description" value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} placeholder="Brief summary for the card view" />
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="content_html">Full Content (HTML)</Label>
                        <Textarea id="content_html" value={formData.content_html} onChange={(e) => handleInputChange('content_html', e.target.value)} placeholder="Enter the full content, including notes and transcript, using HTML tags." className="h-48 font-mono" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="webinar_date">Date *</Label>
                            <Input id="webinar_date" type="date" value={formData.webinar_date} onChange={(e) => handleInputChange('webinar_date', e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="video_duration_sec">Duration (seconds)</Label>
                            <Input id="video_duration_sec" type="number" value={formData.video_duration_sec} onChange={(e) => handleInputChange('video_duration_sec', parseInt(e.target.value, 10) || 0)} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="reference_slug">Checklist Slug</Label>
                            <Input id="reference_slug" value={formData.reference_slug} onChange={(e) => handleInputChange('reference_slug', e.target.value)} placeholder="e.g., insight-begin" />
                        </div>
                    </div>

                    {/* Updated Tags Section - Organized by Groups */}
                    <div className="space-y-4">
                        <Label className="text-lg font-semibold">Tags - Select Section(s) *</Label>
                        <p className="text-sm text-gray-600">
                            Choose which section(s) this webinar should appear in on the Strategic Insights page.
                        </p>
                        
                        {Object.entries(WEBINAR_TAG_GROUPS).map(([groupName, tags]) => (
                            <div key={groupName} className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <h4 className="font-semibold text-sm text-gray-700">{groupName}</h4>
                                <div className="grid grid-cols-1 gap-3">
                                    {tags.map(tag => (
                                        <label 
                                            key={tag.value} 
                                            className="flex items-start space-x-3 cursor-pointer p-3 rounded-lg hover:bg-white transition-colors border border-transparent hover:border-orange-200"
                                        >
                                            <Checkbox
                                                checked={formData.tags.includes(tag.value)}
                                                onCheckedChange={() => handleTagToggle(tag.value)}
                                                className="mt-0.5 h-5 w-5 rounded data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600 focus-visible:ring-orange-500"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Badge 
                                                        variant="outline" 
                                                        className={`transition-colors ${formData.tags.includes(tag.value) ? 'bg-orange-100 text-orange-800 border-orange-200' : ''}`}
                                                    >
                                                        {tag.label}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-1">{tag.description}</p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                        
                        {formData.tags.length === 0 && (
                            <Alert>
                                <AlertDescription>
                                    Please select at least one tag to categorize your webinar.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>

                    <div className="flex items-center space-x-2">
                        <Checkbox 
                            id="is_featured" 
                            checked={formData.is_featured} 
                            onCheckedChange={(checked) => handleInputChange('is_featured', checked)}
                            className="h-5 w-5 rounded data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600 focus-visible:ring-orange-500"
                        />
                        <Label htmlFor="is_featured">Feature this webinar (appears at top of section)</Label>
                    </div>

                    <div className="flex justify-end gap-4 pt-6">
                        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                        <Button type="submit" disabled={isVideoUploading || isThumbnailUploading} className="bg-orange-600 hover:bg-orange-700 text-white">
                            {webinar ? 'Update Webinar' : 'Create Webinar'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
