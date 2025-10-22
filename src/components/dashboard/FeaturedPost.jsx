import React, { useState, useEffect } from 'react';
import { FeaturedPost as FeaturedPostEntity } from '@/api/entities';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export default function FeaturedPost() {
    const [featuredPost, setFeaturedPost] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadFeaturedPost();
    }, []);

    const loadFeaturedPost = async () => {
        try {
            const published = await FeaturedPostEntity.filter({ status: 'Published' }, '-published_at');
            
            // Prefer pinned posts
            const pinned = published.filter(post => post.is_pinned);
            const selectedPost = pinned.length > 0 ? pinned[0] : published[0];
            
            setFeaturedPost(selectedPost);
        } catch (error) {
            console.error('Error loading featured post:', error);
        }
        setIsLoading(false);
    };

    if (isLoading) {
        return (
            <Card className="shadow-lg border-0">
                <CardContent className="p-6">
                    <div className="animate-pulse">
                        <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                        <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!featuredPost) {
        return null; // Hide section if no featured post
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
        >
            <Card className="shadow-lg border-0 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-0">
                    {featuredPost.hero_image_url && (
                        <div className="aspect-[2/1] relative overflow-hidden">
                            <img
                                src={featuredPost.hero_image_url}
                                alt={featuredPost.title}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        </div>
                    )}
                    
                    <div className="p-6">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            {featuredPost.category && (
                                <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                                    {featuredPost.category}
                                </Badge>
                            )}
                            <Badge variant="outline" className="text-xs flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(featuredPost.published_at), 'MMM d, yyyy')}
                            </Badge>
                            {featuredPost.author_name && (
                                <Badge variant="outline" className="text-xs flex items-center gap-1">
                                    <User className="w-3 h-3" />
                                    {featuredPost.author_name}
                                </Badge>
                            )}
                        </div>
                        
                        <h2 className="text-2xl font-bold text-gray-900 mb-3 line-clamp-2">
                            {featuredPost.title}
                        </h2>
                        
                        {featuredPost.excerpt && (
                            <p className="text-gray-600 mb-6 line-clamp-3 text-base leading-relaxed">
                                {featuredPost.excerpt}
                            </p>
                        )}
                        
                        <Button 
                            asChild
                            className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                        >
                            <a href={featuredPost.post_url} target="_blank" rel="noopener noreferrer">
                                Read More
                                <ExternalLink className="w-4 h-4 ml-2" />
                            </a>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}