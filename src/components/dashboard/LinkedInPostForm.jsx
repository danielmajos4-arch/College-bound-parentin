import React, { useState } from 'react';
import { LinkedInPost } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function LinkedInPostForm({ onSuccess }) {
    const [authorName, setAuthorName] = useState('');
    const [authorTitle, setAuthorTitle] = useState('');
    const [postText, setPostText] = useState('');
    const [linkedinUrl, setLinkedinUrl] = useState('');
    const [isPinned, setIsPinned] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            const postData = {
                author_name: authorName,
                author_title: authorTitle,
                post_text: postText,
                linkedin_url: linkedinUrl,
                is_pinned: isPinned,
                posted_at: new Date().toISOString(),
                // Default counts, as we can't fetch these automatically
                reactions_count: 0,
                comments_count: 0,
            };

            await LinkedInPost.create(postData);
            onSuccess();
        } catch (err) {
            console.error(err);
            setError('An error occurred while creating the post. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="authorName">Author Name *</Label>
                    <Input id="authorName" value={authorName} onChange={(e) => setAuthorName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="authorTitle">Author Title/Role</Label>
                    <Input id="authorTitle" value={authorTitle} onChange={(e) => setAuthorTitle(e.target.value)} placeholder="e.g., Parent, Class of '28" />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="postText">Post Content *</Label>
                <Textarea 
                    id="postText" 
                    value={postText} 
                    onChange={(e) => setPostText(e.target.value)}
                    placeholder="Copy and paste the content of the LinkedIn post here..."
                    required 
                    rows={6}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="linkedinUrl">Link to Post (Optional)</Label>
                <Input id="linkedinUrl" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://www.linkedin.com/feed/update/..." />
            </div>

            <div className="flex items-center space-x-2">
                <Checkbox id="isPinned" checked={isPinned} onCheckedChange={setIsPinned} />
                <Label htmlFor="isPinned">Pin this post to the top</Label>
            </div>
            
            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating...
                        </>
                    ) : (
                        'Create Post'
                    )}
                </Button>
            </div>
        </form>
    );
}