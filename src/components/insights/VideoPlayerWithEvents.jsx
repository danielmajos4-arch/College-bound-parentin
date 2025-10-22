import React, { useRef, useEffect, useState } from 'react';
import { User } from '@/api/entities';
import { Pillar2InformedTask } from '@/api/entities';
import { UserContentProgress } from '@/api/entities';
import { toast } from 'sonner';

const emitAnalyticsEvent = (eventName, data) => {
    console.log(`ANALYTICS EVENT: ${eventName}`, data);
    // In a real app, this would integrate with a service like Segment, Mixpanel, etc.
};

export default function VideoPlayerWithEvents({ videoUrl, referenceSlug, durationSec, contentType, contentId, onVideoComplete }) {
    const videoRef = useRef(null);
    const [user, setUser] = useState(null);
    const progressTracked = useRef({ '20': false, '50': false, '90': false });
    const completionRecorded = useRef(false);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                setUser(await User.me());
            } catch (e) {
                // Not logged in, can't track progress
            }
        };
        fetchUser();
    }, []);

    const markTaskComplete = async () => {
        if (!user || !referenceSlug) return;

        try {
            const tasks = await Pillar2InformedTask.filter({
                user_id: user.id,
                reference_slug: referenceSlug,
            });

            if (tasks.length > 0 && tasks[0].status !== 'Completed') {
                await Pillar2InformedTask.update(tasks[0].id, { status: 'Completed' });
                emitAnalyticsEvent('pillar2_informed_task_toggled', { 
                    taskId: tasks[0].id, 
                    newStatus: 'Completed',
                    source: 'video_autoplay'
                });
                toast.success(`Checklist item updated: ${tasks[0].title}`);
            }
        } catch (error) {
            console.error('Failed to auto-complete checklist task:', error);
        }
    };

    const recordCompletion = async () => {
        if (!user || !contentType || !contentId || completionRecorded.current) return;

        try {
            // Check if already recorded
            const existing = await UserContentProgress.filter({
                user_id: user.id,
                content_type: contentType,
                content_id: contentId
            });

            if (existing.length === 0) {
                await UserContentProgress.create({
                    user_id: user.id,
                    content_type: contentType,
                    content_id: contentId,
                    completed_at: new Date().toISOString(),
                    completion_percentage: 100
                });
                completionRecorded.current = true;
                
                // Call the parent callback if provided
                if (onVideoComplete) {
                    onVideoComplete();
                }
                
                toast.success('Video completed! 🎉');
            }
        } catch (error) {
            console.error('Failed to record video completion:', error);
        }
    };
    
    const handleTimeUpdate = () => {
        if (!videoRef.current || !durationSec) return;

        const currentTime = videoRef.current.currentTime;
        const percent = (currentTime / durationSec) * 100;
        
        if (percent >= 20 && !progressTracked.current['20']) {
            progressTracked.current['20'] = true;
            emitAnalyticsEvent('insight_video_progress', { slug: referenceSlug, percent: 20 });
        }
        if (percent >= 50 && !progressTracked.current['50']) {
            progressTracked.current['50'] = true;
            emitAnalyticsEvent('insight_video_progress', { slug: referenceSlug, percent: 50 });
        }
        if (percent >= 90 && !progressTracked.current['90']) {
            progressTracked.current['90'] = true;
            emitAnalyticsEvent('insight_video_progress', { slug: referenceSlug, percent: 90 });
            markTaskComplete();
            recordCompletion();
        }
    };
    
    const handlePlay = () => {
        emitAnalyticsEvent('insight_video_play', { slug: referenceSlug, started_at: new Date().toISOString() });
    };

    const handleEnded = () => {
        emitAnalyticsEvent('insight_video_complete', { slug: referenceSlug });
        markTaskComplete();
        recordCompletion();
    };

    if (!videoUrl) {
        return <div className="aspect-video w-full bg-gray-200 rounded-lg flex items-center justify-center"><p>Video not available.</p></div>;
    }

    // Check if it's a YouTube or Vimeo URL
    const isYoutube = videoUrl?.includes('youtube.com') || videoUrl?.includes('youtu.be');
    const isVimeo = videoUrl?.includes('vimeo.com');
    
    // Check if it's a direct video file (by file extension)
    const isDirectVideoFile = /\.(mp4|webm|mov|avi|m4v)(\?.*)?$/i.test(videoUrl);

    const getYouTubeEmbedUrl = (url) => {
        let videoId;
        if (url.includes('youtu.be')) {
            videoId = url.split('/').pop().split('?')[0];
        } else {
            const urlParams = new URLSearchParams(new URL(url).search);
            videoId = urlParams.get('v');
        }
        // Add parameters to reduce YouTube branding and controls
        return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&modestbranding=1&rel=0`;
    };

    const getVimeoEmbedUrl = (url) => {
        const videoId = url.split('/').pop();
        return `https://player.vimeo.com/video/${videoId}`;
    };

    return (
        <div className="aspect-video w-full bg-black rounded-lg overflow-hidden shadow-2xl">
            {isYoutube ? (
                <iframe
                    width="100%"
                    height="100%"
                    src={getYouTubeEmbedUrl(videoUrl)}
                    title="Video Player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                ></iframe>
            ) : isVimeo ? (
                <iframe
                    width="100%"
                    height="100%"
                    src={getVimeoEmbedUrl(videoUrl)}
                    title="Video Player"
                    frameBorder="0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                ></iframe>
            ) : (
                // Handle direct video files or any other URL as a direct video
                <video
                    ref={videoRef}
                    controls
                    className="w-full h-full"
                    src={videoUrl}
                    onPlay={handlePlay}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={handleEnded}
                    controlsList="nodownload"
                    disablePictureInPicture={false}
                >
                    Your browser does not support the video tag.
                </video>
            )}
        </div>
    );
}