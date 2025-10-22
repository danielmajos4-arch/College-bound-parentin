import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { PillarVideo } from '@/api/entities';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Skeleton } from '@/components/ui/skeleton';

// Helper function to determine video type and get embed URL
const getPlayerDetails = (url) => {
    if (!url) return { type: null, embedUrl: null };

    // Regex for YouTube video ID from various URL formats
    const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const youtubeMatch = url.match(youtubeRegex);

    if (youtubeMatch) {
        const videoId = youtubeMatch[1];
        return {
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${videoId}`
        };
    }

    // Check for direct video file URLs (from our storage or other sources)
    if (url.includes('.mp4') || url.includes('.webm') || url.includes('.mov') || url.startsWith('https://storage.googleapis.com')) {
         return {
            type: 'direct',
            embedUrl: url
        };
    }
    
    // If it's not a full URL but looks like a valid 11-character video ID, assume YouTube
    if (url.length === 11 && !url.includes('/') && !url.includes('.')) {
        return {
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${url}`
        };
    }

    // Fallback for any other case
    return { type: 'direct', embedUrl: url };
};


export default function PillarVideoSlider() {
    const [videos, setVideos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const pillarVideos = await PillarVideo.list('order');
                setVideos(pillarVideos);
            } catch (error) {
                console.error("Failed to load pillar videos:", error);
            }
            setIsLoading(false);
        };
        fetchVideos();
    }, []);

    if (isLoading) {
        return (
            <div className="w-full max-w-4xl mx-auto">
                <Card className="border-0 shadow-xl overflow-hidden">
                    <CardContent className="flex flex-col items-center justify-center p-6 space-y-6 bg-white">
                        <Skeleton className="aspect-video w-full rounded-lg" />
                        <div className="text-center space-y-2">
                            <Skeleton className="h-8 w-64 mx-auto" />
                            <Skeleton className="h-6 w-96 mx-auto" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <Carousel className="w-full max-w-4xl mx-auto" opts={{ loop: true }}>
            <CarouselContent>
                {videos.map((pillar) => {
                    const { type, embedUrl } = getPlayerDetails(pillar.videoId);

                    return (
                        <CarouselItem key={pillar.id}>
                            <div className="p-1">
                                <Card className="border-0 shadow-xl overflow-hidden">
                                    <CardContent className="flex flex-col items-center justify-center p-6 space-y-6 bg-white">
                                        <div className="aspect-video w-full bg-black rounded-lg overflow-hidden shadow-2xl">
                                            {type === 'youtube' && embedUrl ? (
                                                <iframe
                                                    width="100%"
                                                    height="100%"
                                                    src={embedUrl}
                                                    title={pillar.title}
                                                    frameBorder="0"
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                ></iframe>
                                            ) : type === 'direct' && embedUrl ? (
                                                <video
                                                    controls
                                                    className="w-full h-full"
                                                    src={embedUrl}
                                                >
                                                    Your browser does not support the video tag.
                                                </video>
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500">
                                                    Video not available
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-center">
                                            <h3 className="text-2xl font-bold text-gray-900">{pillar.title}</h3>
                                            <p className="text-gray-600 mt-2 text-md">{pillar.description}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </CarouselItem>
                    );
                })}
            </CarouselContent>
            <CarouselPrevious className="absolute left-[-20px] md:left-[-60px] top-1/2 -translate-y-1/2" />
            <CarouselNext className="absolute right-[-20px] md:right-[-60px] top-1/2 -translate-y-1/2" />
        </Carousel>
    );
}