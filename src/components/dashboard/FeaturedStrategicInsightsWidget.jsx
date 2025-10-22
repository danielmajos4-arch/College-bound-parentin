import React, { useState, useEffect } from 'react';
import { Webinar } from '@/api/entities';
import { PodcastEpisode } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Headphones, Video, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const FeaturedInsightCard = ({ item, type }) => {
    const handlePlay = () => {
        // Track analytics
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('featured_strategic_insight_play', {
                item_id: item.id,
                content_type: type,
                title: item.title
            });
        }
    };

    const getItemUrl = () => {
        if (type === 'webinar') {
            return createPageUrl("InsightDetail", { slug: item.slug });
        } else {
            return createPageUrl("PodcastDetail", { slug: item.slug });
        }
    };

    return (
        <Link to={getItemUrl()} className="group cursor-pointer block" onClick={handlePlay}>
            <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden mb-3">
                {item.thumbnail_url ? (
                    <img 
                        src={item.thumbnail_url} 
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        {type === 'podcast' ? 
                            <Headphones className="w-8 h-8 text-gray-400" /> :
                            <Video className="w-8 h-8 text-gray-400" />
                        }
                    </div>
                )}
                
                {/* Play Button Overlay */}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center group-hover:bg-white transition-colors">
                        <Play className="w-5 h-5 text-gray-900 ml-0.5" />
                    </div>
                </div>
                
                {/* Content Type Badge */}
                <div className="absolute top-2 left-2">
                    <Badge className={type === 'podcast' ? 'bg-purple-600' : 'bg-blue-600'}>
                        {type === 'podcast' ? 'Podcast' : 'Webinar'}
                    </Badge>
                </div>
                
                {/* Duration */}
                {item.duration && (
                    <div className="absolute bottom-2 right-2">
                        <Badge variant="secondary" className="text-xs">
                            {item.duration}
                        </Badge>
                    </div>
                )}
            </div>
            
            <div className="space-y-2">
                <h4 className="font-semibold line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {item.title}
                </h4>
                <p className="text-sm text-gray-600 line-clamp-2">
                    {item.description}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{new Date(type === 'podcast' ? item.publish_date : item.webinar_date).toLocaleDateString()}</span>
                    {(item.guest_name || item.speakers?.length > 0) && (
                        <span>{type === 'podcast' ? item.guest_name : item.speakers?.join(', ')}</span>
                    )}
                </div>
            </div>
        </Link>
    );
};

export default function FeaturedStrategicInsightsWidget() {
    const [featuredContent, setFeaturedContent] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadFeaturedContent();
    }, []);

    const loadFeaturedContent = async () => {
        try {
            // Fetch featured webinars and podcasts
            const [featuredWebinars, featuredPodcasts] = await Promise.all([
                Webinar.filter({ is_featured: true }, '-webinar_date', 5),
                PodcastEpisode.filter({ is_featured: true }, '-publish_date', 5)
            ]);

            // Combine and sort by date, limit to 3
            const combined = [
                ...featuredWebinars.map(w => ({ ...w, type: 'webinar', sortDate: new Date(w.webinar_date) })),
                ...featuredPodcasts.map(p => ({ ...p, type: 'podcast', sortDate: new Date(p.publish_date) }))
            ];

            // Sort by date (newest first) and take top 3
            combined.sort((a, b) => b.sortDate - a.sortDate);
            setFeaturedContent(combined.slice(0, 3));
        } catch (error) {
            console.error('Error loading featured content:', error);
        }
        setIsLoading(false);
    };

    const handleViewAll = () => {
        // Track analytics
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('featured_strategic_insights_view_all_clicked');
        }
    };

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Headphones className="w-5 h-5 text-orange-600" />
                        Featured Strategic Insights
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                        {Array(3).fill(0).map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="aspect-video bg-gray-200 rounded-lg mb-3"></div>
                                <div className="space-y-2">
                                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Headphones className="w-5 h-5 text-orange-600" />
                        Featured Strategic Insights
                    </div>
                    <Link to={createPageUrl('StrategicInsights')}>
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={handleViewAll}
                        >
                            View All Insights
                            <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                </CardTitle>
            </CardHeader>
            <CardContent>
                {featuredContent.length === 0 ? (
                    <div className="text-center py-8">
                        <Headphones className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Featured Content</h3>
                        <p className="text-gray-600">Mark webinars or podcasts as featured to see them here.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                        {featuredContent.map((item) => (
                            <FeaturedInsightCard key={`${item.type}-${item.id}`} item={item} type={item.type} />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}