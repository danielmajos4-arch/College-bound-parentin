import React, { useState, useEffect } from 'react';
import { StrategicInsight } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Headphones, Video, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';

const InsightCard = ({ insight }) => {
    const handlePlay = () => {
        // Track analytics
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('strategic_insight_play', {
                insight_id: insight.id,
                content_type: insight.content_type,
                title: insight.title
            });
        }
    };

    const isYoutube = insight.media_url?.includes('youtube.com') || insight.media_url?.includes('youtu.be');
    const isVimeo = insight.media_url?.includes('vimeo.com');

    return (
        <div className="group cursor-pointer" onClick={handlePlay}>
            <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden mb-3">
                {insight.thumbnail_url ? (
                    <img 
                        src={insight.thumbnail_url} 
                        alt={insight.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        {insight.content_type === 'Podcast' ? 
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
                    <Badge className={insight.content_type === 'Podcast' ? 'bg-purple-600' : 'bg-blue-600'}>
                        {insight.content_type}
                    </Badge>
                </div>
                
                {/* Duration */}
                {insight.duration && (
                    <div className="absolute bottom-2 right-2">
                        <Badge variant="secondary" className="text-xs">
                            {insight.duration}
                        </Badge>
                    </div>
                )}
            </div>
            
            <div className="space-y-2">
                <h4 className="font-semibold line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {insight.title}
                </h4>
                <p className="text-sm text-gray-600 line-clamp-2">
                    {insight.description}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{format(new Date(insight.publish_date), 'MMM d, yyyy')}</span>
                    {insight.guest_name && (
                        <span>Guest: {insight.guest_name}</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default function StrategicInsightsWidget() {
    const [featuredInsights, setFeaturedInsights] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadFeaturedInsights();
    }, []);

    const loadFeaturedInsights = async () => {
        try {
            const insights = await StrategicInsight.filter(
                { is_featured: true, status: 'Published' }, 
                '-publish_date', 
                3
            );
            setFeaturedInsights(insights);
        } catch (error) {
            console.error('Error loading featured insights:', error);
        }
        setIsLoading(false);
    };

    const handleViewAll = () => {
        // Track analytics
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('strategic_insights_view_all_clicked');
        }
    };

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Headphones className="w-5 h-5 text-orange-600" />
                        Strategic Insights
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
                        Strategic Insights
                    </div>
                    <Link to={createPageUrl('StrategicInsightsLibrary')}>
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
                {featuredInsights.length === 0 ? (
                    <div className="text-center py-8">
                        <Headphones className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Featured Content</h3>
                        <p className="text-gray-600">Featured insights will appear here when available.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                        {featuredInsights.map((insight) => (
                            <InsightCard key={insight.id} insight={insight} />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}