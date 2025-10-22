
import React, { useState } from 'react';
import { PodcastEpisode } from '@/api/entities';
import { UploadFile } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload, Link as LinkIcon, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const PODCAST_TAGS = [
    'College Admissions', 'Student Life', 'Career Guidance', 'Academic Success',
    'Financial Planning', 'Study Tips', 'Leadership', 'Entrepreneurship',
    'STEM Careers', 'Liberal Arts', 'Graduate School', 'Internships'
];

export default function PodcastEpisodeForm({ episode, onSubmit, onCancel }) {
    const [formData, setFormData] = useState(episode || {
        title: '',
        guest_name: '',
        guest_role: '',
        description: '',
        publish_date: '',
        tags: [],
        audio_url: '',
        is_featured: false,
        college_affiliation: ''
    });

    const [uploadMethod, setUploadMethod] = useState('url'); // 'url' or 'upload'
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleTagToggle = (tag) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.includes(tag) 
                ? prev.tags.filter(t => t !== tag)
                : [...prev.tags, tag]
        }));
    };

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // --- DEBUGGING LOGS ---
            console.log("--- Podcast Audio File Debug ---");
            console.log("File Name:", file.name);
            console.log("File Size (bytes):", file.size);
            const sizeInMB = file.size / (1024 * 1024);
            console.log("File Size (MB):", sizeInMB.toFixed(2));
            // --- END DEBUGGING LOGS ---

            // Validate file type
            const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a', 'audio/aac'];
            if (!validTypes.includes(file.type)) {
                setUploadError('Please select a valid audio file (MP3, WAV, M4A, AAC)');
                return;
            }

            // Validate file size (30MB limit for audio)
            if (file.size > 30 * 1024 * 1024) {
                setUploadError(`This audio file is ${sizeInMB.toFixed(1)}MB, which exceeds our 30MB upload limit. Please compress your audio file.`);
                return;
            }

            setSelectedFile(file);
            setUploadError('');
        }
    };

    const handleFileUpload = async () => {
        if (!selectedFile) return;

        setIsUploading(true);
        setUploadError('');

        try {
            const { file_url } = await UploadFile({ file: selectedFile });
            setFormData(prev => ({ ...prev, audio_url: file_url }));
            setSelectedFile(null);
        } catch (error) {
            console.error('Upload error:', error);
            let errorMessage = 'Failed to upload audio file. Please try again.';
            
            if (error.message) {
                if (error.message.includes('413') || error.message.includes('Payload too large')) {
                    errorMessage = 'File is too large for upload. Please use a file under 30MB.'; // Updated message
                } else if (error.message.includes('Network Error') || error.message.includes('500')) {
                    errorMessage = 'Server error during upload. Please try a smaller file.';
                }
            }
            
            setUploadError(errorMessage);
        }

        setIsUploading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.title.trim()) {
            setUploadError('Title is required');
            return;
        }
        
        if (!formData.guest_name.trim()) {
            setUploadError('Guest name is required');
            return;
        }

        if (!formData.audio_url.trim()) {
            setUploadError('Audio URL or file upload is required');
            return;
        }

        if (!formData.publish_date) {
            setUploadError('Publish date is required');
            return;
        }

        try {
            await onSubmit(formData);
        } catch (error) {
            setUploadError('Failed to save podcast episode. Please try again.');
        }
    };

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>
                    {episode ? 'Edit Podcast Episode' : 'Add New Podcast Episode'}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {uploadError && (
                    <Alert className="mb-6" variant="destructive">
                        <AlertDescription>{uploadError}</AlertDescription>
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Episode Title *</Label>
                            <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) => handleInputChange('title', e.target.value)}
                                placeholder="Enter episode title"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="publish_date">Publish Date *</Label>
                            <Input
                                id="publish_date"
                                type="date"
                                value={formData.publish_date}
                                onChange={(e) => handleInputChange('publish_date', e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="guest_name">Guest Name *</Label>
                            <Input
                                id="guest_name"
                                value={formData.guest_name}
                                onChange={(e) => handleInputChange('guest_name', e.target.value)}
                                placeholder="Enter guest's full name"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="guest_role">Guest Role/Title</Label>
                            <Input
                                id="guest_role"
                                value={formData.guest_role}
                                onChange={(e) => handleInputChange('guest_role', e.target.value)}
                                placeholder="e.g., Dean of Admissions at Harvard"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="college_affiliation">College Affiliation</Label>
                        <Input
                            id="college_affiliation"
                            value={formData.college_affiliation}
                            onChange={(e) => handleInputChange('college_affiliation', e.target.value)}
                            placeholder="e.g., Harvard University"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description *</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            placeholder="Brief summary of the episode content and key topics discussed"
                            className="h-24"
                            required
                        />
                    </div>

                    {/* Audio Upload Section */}
                    <div className="space-y-4">
                        <Label>Audio File *</Label>
                        <Tabs value={uploadMethod} onValueChange={setUploadMethod}>
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="url" className="flex items-center gap-2">
                                    <LinkIcon className="w-4 h-4" />
                                    Audio URL
                                </TabsTrigger>
                                <TabsTrigger value="upload" className="flex items-center gap-2">
                                    <Upload className="w-4 h-4" />
                                    Upload Audio File
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="url" className="space-y-2">
                                <Input
                                    value={formData.audio_url}
                                    onChange={(e) => handleInputChange('audio_url', e.target.value)}
                                    placeholder="https://example.com/podcast-episode.mp3"
                                />
                                <p className="text-sm text-gray-500">
                                    Direct link to hosted audio file (MP3, WAV, M4A, AAC)
                                </p>
                            </TabsContent>

                            <TabsContent value="upload" className="space-y-4">
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                    <input
                                        type="file"
                                        accept="audio/*"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                        id="audio-upload"
                                    />
                                    <label htmlFor="audio-upload" className="cursor-pointer">
                                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <p className="text-lg font-medium text-gray-900 mb-2">
                                            Click to select audio file
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Supports MP3, WAV, M4A, AAC (max 30MB)
                                        </p>
                                    </label>
                                </div>

                                {selectedFile && (
                                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                <Upload className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                                                <p className="text-sm text-gray-500">
                                                    {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={handleFileUpload}
                                            disabled={isUploading}
                                            className="bg-blue-600 hover:bg-blue-700"
                                        >
                                            {isUploading ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Uploading...
                                                </>
                                            ) : (
                                                'Upload'
                                            )}
                                        </Button>
                                    </div>
                                )}

                                {formData.audio_url && uploadMethod === 'upload' && (
                                    <div className="p-3 bg-green-50 rounded-lg">
                                        <p className="text-sm text-green-800">
                                            ✅ Audio file uploaded successfully
                                        </p>
                                    </div>
                                )}
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Tags */}
                    <div className="space-y-3">
                        <Label>Tags</Label>
                        <div className="flex flex-wrap gap-2">
                            {PODCAST_TAGS.map(tag => (
                                <label key={tag} className="flex items-center space-x-2 cursor-pointer">
                                    <Checkbox
                                        checked={formData.tags.includes(tag)}
                                        onCheckedChange={() => handleTagToggle(tag)}
                                    />
                                    <Badge variant="outline" className="cursor-pointer">
                                        {tag}
                                    </Badge>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Featured */}
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="is_featured"
                            checked={formData.is_featured}
                            onCheckedChange={(checked) => handleInputChange('is_featured', checked)}
                        />
                        <Label htmlFor="is_featured">Feature this episode</Label>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-4 pt-6">
                        <Button type="button" variant="outline" onClick={onCancel}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isUploading} className="bg-orange-600 hover:bg-orange-700 text-white">
                            {episode ? 'Update Episode' : 'Create Episode'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
