
import React, { useState, useEffect } from 'react';
import { VideoPost as VideoPostEntity } from '@/api/entities';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, ExternalLink, Calendar, Radio } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export default function VideoPost() {
    const [videoPost, setVideoPost] = useState(null);
    const [isLive, setIsLive] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadVideoPost();
    }, []);

    const loadVideoPost = async () => {
        setIsLoading(true);
        try {
            // Check for an active live stream first
            const livePosts = await VideoPostEntity.filter({ is_live_override: true });
            if (livePosts.length > 0 && livePosts[0].live_stream_url) {
                setVideoPost(livePosts[0]);
                setIsLive(true);
            } else {
                // Fallback to regular video posts
                const published = await VideoPostEntity.filter({ status: 'Published' }, '-published_at');
                const pinned = published.filter(post => post.is_pinned);
                const selectedPost = pinned.length > 0 ? pinned[0] : published[0];
                setVideoPost(selectedPost);
                setIsLive(false);
            }
        } catch (error) {
            console.error('Error loading video post:', error);
        }
        setIsLoading(false);
    };

    const getVideoEmbedUrl = (url) => {
        if (!url) return null;
        
        // YouTube
        if (url.includes('youtube.com') || url.includes('youtu.be')) {
            let videoId;
            if (url.includes('youtu.be')) {
                videoId = url.split('/').pop().split('?')[0];
            } else {
                const urlParams = new URLSearchParams(new URL(url).search);
                videoId = urlParams.get('v');
            }
            return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
        }
        
        // Vimeo
        if (url.includes('vimeo.com')) {
            const videoId = url.split('/').pop();
            return `https://player.vimeo.com/video/${videoId}?autoplay=1`;
        }
        
        // Direct MP4/other video files
        return url;
    };

    const getThumbnailUrl = (post) => {
        if (post.thumbnail_url) return post.thumbnail_url;
        
        const urlToCheck = isLive ? post.live_stream_url : post.video_url;
        if (!urlToCheck) return null;

        // YouTube thumbnail
        if (urlToCheck.includes('youtube.com') || urlToCheck.includes('youtu.be')) {
            let videoId;
            if (urlToCheck.includes('youtu.be')) {
                videoId = urlToCheck.split('/').pop().split('?')[0];
            } else {
                const urlParams = new URLSearchParams(new URL(urlToCheck).search);
                videoId = urlParams.get('v');
            }
            return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        }
        
        return null;
    };

    const handlePlay = () => {
        if (videoPost.cta_url && !isLive) {
            window.open(videoPost.cta_url, '_blank');
        } else {
            setIsPlaying(true);
        }
    };

    if (isLoading) {
        return (
            <Card className="shadow-lg border-0">
                <CardContent className="p-6">
                    <div className="animate-pulse">
                        <div className="aspect-video bg-gray-200 rounded-lg mb-4"></div>
                        <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!videoPost) {
        return null; // Hide section if no video post
    }

    const videoUrl = isLive ? videoPost.live_stream_url : videoPost.video_url;
    const thumbnailUrl = getThumbnailUrl(videoPost);
    const embedUrl = getVideoEmbedUrl(videoUrl);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
        >
            <Card className="shadow-lg border-0 overflow-hidden">
                <CardContent className="p-0">
                    <div className="aspect-video relative bg-black rounded-t-lg overflow-hidden">
                        {isLive && (
                             <Badge className="absolute top-4 left-4 z-10 bg-red-600 text-white flex items-center gap-2 text-base animate-pulse">
                                <Radio className="w-4 h-4" />
                                LIVE NOW
                            </Badge>
                        )}
                        {isPlaying && embedUrl ? (
                            <iframe
                                src={embedUrl}
                                title={videoPost.title}
                                className="w-full h-full"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        ) : (
                            <div className="relative w-full h-full group cursor-pointer" onClick={handlePlay}>
                                {thumbnailUrl && (
                                    <img
                                        src={thumbnailUrl}
                                        alt={videoPost.title}
                                        className="w-full h-full object-cover"
                                    />
                                )}
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center group-hover:bg-white transition-colors">
                                        <Play className="w-6 h-6 text-gray-900 ml-1" />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <div className="p-6">
                        <div className="flex flex-wrap gap-2 mb-3">
                            {videoPost.tags?.map((tag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                    {tag}
                                </Badge>
                            ))}
                            <Badge variant="outline" className="text-xs flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(videoPost.published_at), 'MMM d, yyyy')}
                            </Badge>
                        </div>
                        
                        <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                            {isLive ? `LIVE: ${videoPost.title}` : videoPost.title}
                        </h2>
                        
                        {videoPost.summary && (
                            <p className="text-gray-600 mb-4 line-clamp-2">
                                {videoPost.summary}
                            </p>
                        )}
                        
                        <Button 
                            onClick={handlePlay}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        >
                            {isLive ? (
                                <>
                                    <Play className="w-4 h-4 mr-2" />
                                    Watch Live
                                </>
                            ) : videoPost.cta_url ? (
                                <>
                                    {videoPost.cta_label || 'Learn More'}
                                    <ExternalLink className="w-4 h-4 ml-2" />
                                </>
                            ) : (
                                <>
                                    <Play className="w-4 h-4 mr-2" />
                                    {videoPost.cta_label || 'Watch Now'}
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
