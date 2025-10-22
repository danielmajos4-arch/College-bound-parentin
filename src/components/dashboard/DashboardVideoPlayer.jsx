import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { VideoPost } from '@/api/entities';
import { UserContentProgress } from '@/api/entities';
import { User } from '@/api/entities';
import { Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

// Helper function to determine video type and get embed URL
const getPlayerDetails = (url) => {
    if (!url) return { type: null, embedUrl: null };

    const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const youtubeMatch = url.match(youtubeRegex);

    if (youtubeMatch) {
        const videoId = youtubeMatch[1];
        return {
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${videoId}?enablejsapi=1&modestbranding=1&rel=0`
        };
    }

    if (url.includes('.mp4') || url.includes('.webm') || url.includes('.mov') || url.startsWith('https://storage.googleapis.com')) {
         return {
            type: 'direct',
            embedUrl: url
        };
    }
    
    if (url.length === 11 && !url.includes('/') && !url.includes('.')) {
        return {
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${url}?enablejsapi=1&modestbranding=1&rel=0`
        };
    }

    return { type: 'direct', embedUrl: url };
};

export default function DashboardVideoPlayer() {
    const [currentVideo, setCurrentVideo] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);

    const loadVideoContent = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);

            // Fetch dashboard videos for all users, EXCLUDING parent_dashboard_start videos
            const dashboardVideos = await VideoPost.filter({ 
                page_context: 'dashboard',
                status: 'Published' 
            }, '-published_at');

            if (dashboardVideos.length === 0) {
                setIsLoading(false);
                return;
            }

            // Show the latest published video
            setCurrentVideo(dashboardVideos[0]);
            
        } catch (error) {
            console.error('Error loading dashboard video:', error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadVideoContent();
    }, [loadVideoContent]);

    const handleVideoComplete = useCallback(async () => {
        if (!currentUser || !currentVideo) return;

        try {
            const existing = await UserContentProgress.filter({
                user_id: currentUser.id,
                content_type: 'VideoPost',
                content_id: currentVideo.id
            });

            if (existing.length === 0) {
                await UserContentProgress.create({
                    user_id: currentUser.id,
                    content_type: 'VideoPost',
                    content_id: currentVideo.id,
                    completed_at: new Date().toISOString(),
                    completion_percentage: 100
                });
            }
        } catch (error) {
            console.error('Failed to record video completion:', error);
        }
    }, [currentUser, currentVideo]);

    // Handle YouTube iframe API for completion tracking
    useEffect(() => {
        if (!currentVideo) return;

        const { type } = getPlayerDetails(currentVideo.video_url);
        
        if (type === 'youtube') {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = () => {
                new window.YT.Player('dashboard-video-player', {
                    events: {
                        onStateChange: (event) => {
                            if (event.data === 0) {
                                handleVideoComplete();
                            }
                        }
                    }
                });
            };
        }
    }, [currentVideo, handleVideoComplete]);

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardContent className="p-8">
                    <div className="flex items-center justify-center">
                        <div className="animate-pulse text-gray-400">Loading video...</div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!currentVideo) {
        return null;
    }

    const { type, embedUrl } = getPlayerDetails(currentVideo.video_url);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
        >
            <Card className="shadow-brand border-0 rounded-brand-lg overflow-hidden">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-blue-600" />
                        {currentVideo.title}
                    </CardTitle>
                    {currentVideo.summary && (
                        <p className="text-sm text-gray-600 mt-2">{currentVideo.summary}</p>
                    )}
                </CardHeader>
                <CardContent className="p-0">
                    <div className="aspect-video w-full bg-black">
                        {type === 'youtube' && embedUrl ? (
                            <iframe
                                id="dashboard-video-player"
                                width="100%"
                                height="100%"
                                src={embedUrl}
                                title={currentVideo.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        ) : type === 'direct' && embedUrl ? (
                            <video
                                controls
                                className="w-full h-full"
                                src={embedUrl}
                                onEnded={handleVideoComplete}
                            >
                                Your browser does not support the video tag.
                            </video>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500">
                                Video not available
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}