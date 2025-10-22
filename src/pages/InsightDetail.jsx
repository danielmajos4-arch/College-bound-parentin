
import React, { useState, useEffect, useMemo } from 'react';
import { Webinar } from '@/api/entities';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Link, useParams } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Calendar, ArrowLeft, Share2 } from 'lucide-react';
import VideoPlayerWithEvents from '../components/insights/VideoPlayerWithEvents';
import { Button } from '@/components/ui/button';

export default function InsightDetail() {
    const { slug } = useParams();
    const [insight, setInsight] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadInsight = async () => {
            setIsLoading(true);
            try {
                const results = await Webinar.filter({ slug: slug });
                if (results.length > 0) {
                    setInsight(results[0]);
                } else {
                    console.error("Insight not found");
                }
            } catch (error) {
                console.error("Error fetching insight:", error);
            }
            setIsLoading(false);
        };

        if (slug) {
            loadInsight();
        }
    }, [slug]);

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: insight.title,
                text: insight.description,
                url: window.location.href,
            })
            .then(() => console.log('Successful share'))
            .catch((error) => console.log('Error sharing', error));
        } else {
            // Fallback for desktop
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied to clipboard!');
        }
    };

    const processedContent = useMemo(() => {
        if (!insight?.content_html) return '';
        
        let content = insight.content_html;
        
        // Remove all <a> tags but keep the inner text
        content = content.replace(/<a[^>]*>(.*?)<\/a>/gi, '$1');
        
        // Also remove any remaining href attributes from any tags
        content = content.replace(/href\s*=\s*["'][^"']*["']/gi, '');
        
        // Remove any onclick attributes
        content = content.replace(/onclick\s*=\s*["'][^"']*["']/gi, '');
        
        // Remove any remaining empty anchor tags
        content = content.replace(/<a[^>]*>\s*<\/a>/gi, '');
        
        // Clean up any double spaces created by the replacements
        content = content.replace(/\s+/g, ' ');
        
        return content;
    }, [insight?.content_html]);

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    if (!insight) {
        return <div className="text-center py-20">Insight not found.</div>;
    }

    return (
        <div className="bg-gray-50/50 min-h-screen">
            <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
                {/* Breadcrumb & Back Button */}
                <div className="flex items-center justify-between">
                    <Link to={createPageUrl("StrategicInsights")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
                        <ArrowLeft className="w-4 h-4" />
                        Back to All Insights
                    </Link>
                    <Button variant="outline" onClick={handleShare} size="sm">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                    </Button>
                </div>

                {/* Header */}
                <header className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {insight.tags?.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">{insight.title}</h1>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            <span>Published on {new Date(insight.webinar_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <span>by {insight.speakers?.join(', ')}</span>
                    </div>
                </header>

                {/* Video Player */}
                <VideoPlayerWithEvents 
                    videoUrl={insight.video_url}
                    referenceSlug={insight.reference_slug}
                    durationSec={insight.video_duration_sec}
                />
                
                {/* Content */}
                <article 
                    className="prose prose-lg max-w-none prose-h3:text-blue-700"
                    dangerouslySetInnerHTML={{ __html: processedContent }} 
                />
            </div>
        </div>
    );
}
