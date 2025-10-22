import React, { useState, useEffect } from 'react';
import { Scholarship } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Award, Calendar, ExternalLink, ArrowRight } from 'lucide-react';
import { format, isAfter } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function FeaturedScholarshipsWidget() {
    const [scholarships, setScholarships] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadFeaturedScholarships();
    }, []);

    const loadFeaturedScholarships = async () => {
        setIsLoading(true);
        try {
            // Fetch featured scholarships that are active and not expired
            const allFeatured = await Scholarship.filter({ 
                is_featured: true,
                is_active: true 
            }, '-priority', 10);

            // Filter out expired scholarships and take top 5
            const now = new Date();
            const activeScholarships = allFeatured
                .filter(s => s.deadline_at && isAfter(new Date(s.deadline_at), now))
                .slice(0, 5);

            setScholarships(activeScholarships);
        } catch (error) {
            console.error('Error loading featured scholarships:', error);
        }
        setIsLoading(false);
    };

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-green-600" />
                        Featured Scholarships
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {Array(5).fill(0).map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (scholarships.length === 0) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-green-600" />
                        Featured Scholarships
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center py-8">
                    <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No featured scholarships available at this time.</p>
                    <Link to={createPageUrl('ScholarshipAIFinder')}>
                        <Button>
                            Find Scholarships
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-green-600" />
                    Featured Scholarships
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {scholarships.map((scholarship) => (
                    <div 
                        key={scholarship.id} 
                        className="p-4 border border-gray-200 rounded-brand bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-900 text-sm line-clamp-2 flex-1">
                                {scholarship.title}
                            </h4>
                            <Badge className="ml-2 bg-green-100 text-green-800 text-xs whitespace-nowrap">
                                {scholarship.award_amount_display}
                            </Badge>
                        </div>
                        
                        {scholarship.sponsor && (
                            <p className="text-xs text-gray-600 mb-2">
                                By {scholarship.sponsor}
                            </p>
                        )}

                        {scholarship.description && (
                            <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                                {scholarship.description}
                            </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Calendar className="w-3 h-3" />
                                <span>Due {format(new Date(scholarship.deadline_at), 'MMM d, yyyy')}</span>
                            </div>
                            {scholarship.link_url && (
                                <a
                                    href={scholarship.link_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block"
                                >
                                    <Button size="sm" variant="outline" className="h-7 px-3 text-xs">
                                        <ExternalLink className="w-3 h-3 mr-1" />
                                        Apply
                                    </Button>
                                </a>
                            )}
                        </div>
                    </div>
                ))}
                
                <Link to={createPageUrl('ScholarshipAIFinder')}>
                    <Button variant="outline" className="w-full mt-4 rounded-brand">
                        <Award className="w-4 h-4 mr-2" />
                        Find More Scholarships
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
}