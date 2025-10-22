import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PillarVideo } from '@/api/entities';
import { UserContentProgress } from '@/api/entities';
import { User } from '@/api/entities';
import { CheckCircle2, PlayCircle } from 'lucide-react';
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

export default function OnboardingVideoWidget({ onComplete }) {
    const [mandatoryVideo, setMandatoryVideo] = useState(null);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);

    const handleVideoComplete = useCallback(() => {
        setIsCompleted(true);
        if (onComplete) {
            onComplete();
        }
        // Reload to refresh any conditional content
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    }, [onComplete]);

    const recordVideoView = useCallback(async () => {
        if (!user || !mandatoryVideo) return;

        try {
            // Check if already recorded
            const existing = await UserContentProgress.filter({
                user_id: user.id,
                content_type: 'PillarVideo',
                content_id: mandatoryVideo.id
            });

            if (existing.length === 0) {
                await UserContentProgress.create({
                    user_id: user.id,
                    content_type: 'PillarVideo',
                    content_id: mandatoryVideo.id,
                    completed_at: new Date().toISOString(),
                    completion_percentage: 100
                });
                handleVideoComplete();
            }
        } catch (error) {
            console.error('Failed to record video view:', error);
        }
    }, [user, mandatoryVideo, handleVideoComplete]);

    const loadVideoAndProgress = useCallback(async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            setUser(currentUser);

            // Fetch the mandatory onboarding video
            const videos = await PillarVideo.filter({ is_mandatory_onboarding_video: true });
            
            if (videos.length > 0) {
                const video = videos[0];
                setMandatoryVideo(video);

                // Check if user has already completed this video
                const progress = await UserContentProgress.filter({
                    user_id: currentUser.id,
                    content_type: 'PillarVideo',
                    content_id: video.id
                });

                if (progress.length > 0) {
                    setIsCompleted(true);
                    if (onComplete) {
                        onComplete();
                    }
                }
            }
        } catch (error) {
            console.error('Error loading onboarding video:', error);
        }
        setIsLoading(false);
    }, [onComplete]);

    useEffect(() => {
        loadVideoAndProgress();
    }, [loadVideoAndProgress]);

    // Handle YouTube iframe API for completion tracking
    useEffect(() => {
        if (!mandatoryVideo || isCompleted) return;

        const { type } = getPlayerDetails(mandatoryVideo.videoId);
        
        if (type === 'youtube') {
            // Load YouTube IFrame API
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = () => {
                const player = new window.YT.Player('onboarding-video-player', {
                    events: {
                        onStateChange: (event) => {
                            // 0 = ended
                            if (event.data === 0) {
                                recordVideoView();
                            }
                        }
                    }
                });
            };
        }
    }, [mandatoryVideo, isCompleted, recordVideoView]);

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardContent className="p-8">
                    <div className="flex items-center justify-center">
                        <div className="animate-pulse text-gray-400">Loading welcome video...</div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!mandatoryVideo) {
        return null;
    }

    if (isCompleted) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6"
            >
                <Card className="shadow-brand border-0 rounded-brand-lg bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="w-6 h-6 text-green-600" />
                            <div>
                                <h3 className="font-semibold text-green-900">Welcome Video Completed!</h3>
                                <p className="text-sm text-green-700">You're all set to explore your personalized college prep roadmap.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        );
    }

    const { type, embedUrl } = getPlayerDetails(mandatoryVideo.videoId);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
        >
            <Card className="shadow-xl border-2 border-orange-500 rounded-brand-lg overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                    <div className="flex items-center gap-3">
                        <PlayCircle className="w-6 h-6" />
                        <div>
                            <CardTitle className="text-white">Welcome to CBP AI - Watch This First!</CardTitle>
                            <p className="text-orange-100 text-sm mt-1">{mandatoryVideo.title}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="aspect-video w-full bg-black">
                        {type === 'youtube' && embedUrl ? (
                            <iframe
                                id="onboarding-video-player"
                                width="100%"
                                height="100%"
                                src={embedUrl}
                                title={mandatoryVideo.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        ) : type === 'direct' && embedUrl ? (
                            <video
                                controls
                                className="w-full h-full"
                                src={embedUrl}
                                onEnded={recordVideoView}
                            >
                                Your browser does not support the video tag.
                            </video>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500">
                                Video not available
                            </div>
                        )}
                    </div>
                    {mandatoryVideo.description && (
                        <div className="p-6 bg-orange-50 border-t border-orange-100">
                            <p className="text-gray-700">{mandatoryVideo.description}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
}