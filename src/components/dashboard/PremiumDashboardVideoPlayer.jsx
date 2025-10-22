import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { VideoPost } from '@/api/entities';
import { UserContentProgress } from '@/api/entities';
import { User } from '@/api/entities';
import { CheckCircle2, PlayCircle, Sparkles } from 'lucide-react';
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

export default function PremiumDashboardVideoPlayer() {
    const [currentVideo, setCurrentVideo] = useState(null);
    const [showMandatoryBanner, setShowMandatoryBanner] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);

    const loadVideoContent = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);

            if (!user || user.membership_level !== 'premium') {
                setIsLoading(false);
                return; // Only show this widget for premium users
            }

            // Fetch all premium dashboard videos
            const dashboardVideos = await VideoPost.filter({ 
                page_context: 'premium_dashboard',
                status: 'Published' 
            }, '-published_at');

            if (dashboardVideos.length === 0) {
                setIsLoading(false);
                return; // No videos to display
            }

            // 1. Check for mandatory video
            const mandatoryVideo = dashboardVideos.find(v => v.is_mandatory_for_premium_onboarding);

            if (mandatoryVideo) {
                // Check if user has completed the mandatory video
                const progress = await UserContentProgress.filter({
                    user_id: user.id,
                    content_type: 'VideoPost',
                    content_id: mandatoryVideo.id
                });

                if (progress.length === 0) {
                    // User hasn't completed mandatory video - show it with special styling
                    setCurrentVideo(mandatoryVideo);
                    setShowMandatoryBanner(true);
                    setIsLoading(false);
                    return;
                }
            }

            // 2. If no mandatory video or it's completed, show the latest published video
            setCurrentVideo(dashboardVideos[0]); // Already sorted by -published_at
            setShowMandatoryBanner(false);
            
        } catch (error) {
            console.error('Error loading premium dashboard video:', error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadVideoContent();
    }, [loadVideoContent]);

    const handleVideoComplete = useCallback(async () => {
        if (!currentUser || !currentVideo) return;

        try {
            // Check if already recorded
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

                // If this was the mandatory video, reload to show the next video
                if (showMandatoryBanner) {
                    setTimeout(() => {
                        loadVideoContent();
                    }, 2000);
                }
            }
        } catch (error) {
            console.error('Failed to record video completion:', error);
        }
    }, [currentUser, currentVideo, showMandatoryBanner, loadVideoContent]);

    // Handle YouTube iframe API for completion tracking
    useEffect(() => {
        if (!currentVideo) return;

        const { type } = getPlayerDetails(currentVideo.video_url);
        
        if (type === 'youtube') {
            // Load YouTube IFrame API
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = () => {
                new window.YT.Player('premium-dashboard-video-player', {
                    events: {
                        onStateChange: (event) => {
                            // 0 = ended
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
        return null; // Don't show anything if no videos configured
    }

    const { type, embedUrl } = getPlayerDetails(currentVideo.video_url);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
        >
            <Card className={`shadow-brand border-0 rounded-brand-lg overflow-hidden ${showMandatoryBanner ? 'border-2 border-orange-500' : ''}`}>
                {showMandatoryBanner && (
                    <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                        <div className="flex items-center gap-3">
                            <PlayCircle className="w-6 h-6" />
                            <div>
                                <CardTitle className="text-white">Welcome to Premium - Watch This First!</CardTitle>
                                <p className="text-orange-100 text-sm mt-1">{currentVideo.title}</p>
                            </div>
                        </div>
                    </CardHeader>
                )}
                {!showMandatoryBanner && (
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-purple-600" />
                            {currentVideo.title}
                        </CardTitle>
                        {currentVideo.summary && (
                            <p className="text-sm text-gray-600 mt-2">{currentVideo.summary}</p>
                        )}
                    </CardHeader>
                )}
                <CardContent className="p-0">
                    <div className="aspect-video w-full bg-black">
                        {type === 'youtube' && embedUrl ? (
                            <iframe
                                id="premium-dashboard-video-player"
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