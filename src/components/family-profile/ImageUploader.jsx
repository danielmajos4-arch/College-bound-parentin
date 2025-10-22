import React, { useState } from 'react';
import { UploadFile } from '@/api/integrations';
import { Upload, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function ImageUploader({ photoUrl, onPhotoChange }) {
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            toast.error('Please select a valid image file (JPEG, PNG, WebP).');
            return;
        }

        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Profile photo must be under 5MB.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await UploadFile({ file });
            if (response.file_url) {
                onPhotoChange(response.file_url);
                toast.success('Photo uploaded successfully!');
            }
        } catch (error) {
            console.error("Error uploading image:", error);
            let errorMessage = 'Failed to upload photo. Please try again.';
            if (error.message && (error.message.includes('413') || error.message.includes('Payload too large'))) {
                errorMessage = 'Photo is too large. Please use an image under 5MB.';
            }
            toast.error(errorMessage);
        }
        setIsLoading(false);
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {isLoading ? (
                    <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
                ) : photoUrl ? (
                    <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                    <User className="w-12 h-12 text-gray-400" />
                )}
            </div>
            <Button asChild variant="outline">
                <label htmlFor="photo-upload" className="cursor-pointer">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Photo
                    <input
                        id="photo-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                        disabled={isLoading}
                    />
                </label>
            </Button>
        </div>
    );
}