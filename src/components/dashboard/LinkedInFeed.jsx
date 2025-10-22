import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { LinkedInPost } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageCircle, ExternalLink, Pin, Plus } from "lucide-react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import LinkedInPostForm from "./LinkedInPostForm";

export default function LinkedInFeed({ showHeader = true, maxPosts = 5 }) {
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);

    const loadPosts = useCallback(async () => {
        setIsLoading(true);
        try {
            const allPosts = await LinkedInPost.filter({ is_visible: true }, '-posted_at', maxPosts + 10);
            const sortedPosts = allPosts.sort((a, b) => {
                if (a.is_pinned && !b.is_pinned) return -1;
                if (!a.is_pinned && b.is_pinned) return 1;
                return new Date(b.posted_at) - new Date(a.posted_at);
            }).slice(0, maxPosts);
            
            setPosts(sortedPosts);
        } catch (error) {
            console.error("Error loading posts:", error);
        }
        setIsLoading(false);
    }, [maxPosts]);

    const checkUserRole = useCallback(async () => {
        try {
            const currentUser = await User.me();
            setUserRole(currentUser.role);
        } catch (error) {
            // User not logged in or other error, role will be null
            setUserRole(null);
        }
    }, []);

    useEffect(() => {
        checkUserRole();
        loadPosts();
        const interval = setInterval(loadPosts, 10 * 60 * 1000);
        return () => clearInterval(interval);
    }, [loadPosts, checkUserRole]);

    const handleSuccess = () => {
        setIsFormOpen(false);
        loadPosts();
    };

    if (isLoading) {
        return (
            <Card className="border-0 shadow-lg">
                {showHeader && (
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            💼 Community Updates
                        </CardTitle>
                    </CardHeader>
                )}
                <CardContent>
                    <div className="animate-pulse space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="space-y-2">
                                <div className="flex gap-3">
                                    <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                                    <div className="flex-1">
                                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                                        <div className="h-3 bg-gray-200 rounded w-1/4 mt-1"></div>
                                    </div>
                                </div>
                                <div className="h-16 bg-gray-200 rounded"></div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-0 shadow-lg">
            {showHeader && (
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        💼 Community Updates
                        <Badge variant="outline" className="text-xs">LinkedIn Group</Badge>
                    </CardTitle>
                    {userRole === 'admin' && (
                        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add New Post
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Create a New Community Post</DialogTitle>
                                </DialogHeader>
                                <LinkedInPostForm onSuccess={handleSuccess} />
                            </DialogContent>
                        </Dialog>
                    )}
                </CardHeader>
            )}
            <CardContent className="space-y-4">
                {posts.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>No recent posts to display</p>
                    </div>
                ) : (
                    posts.map((post, index) => (
                        <div key={post.id} className="relative">
                            {post.is_pinned && (
                                <div className="absolute top-0 right-0 z-10">
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                                        <Pin className="w-3 h-3 mr-1" />
                                        Pinned
                                    </Badge>
                                </div>
                            )}
                            <div className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                                <div className="flex gap-3 mb-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                                        {post.author_name.charAt(0)}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900">{post.author_name}</h4>
                                        <p className="text-sm text-gray-500">{post.author_title}</p>
                                        <p className="text-xs text-gray-400">
                                            {format(new Date(post.posted_at), 'MMM d, yyyy • h:mm a')}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="mb-3">
                                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{post.post_text}</p>
                                </div>
                                
                                {post.images && post.images.length > 0 && (
                                    <div className="mb-3">
                                        <div className="grid grid-cols-2 gap-2">
                                            {post.images.slice(0, 2).map((image, imgIndex) => (
                                                <img key={imgIndex} src={image} alt="" className="w-full h-24 object-cover rounded" />
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                    <div className="flex items-center gap-4 text-sm text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <Heart className="w-4 h-4" />
                                            <span>{post.reactions_count}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <MessageCircle className="w-4 h-4" />
                                            <span>{post.comments_count}</span>
                                        </div>
                                    </div>
                                    
                                    {post.linkedin_url && (
                                        <Button size="sm" variant="outline" asChild>
                                            <a href={post.linkedin_url} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="w-3 h-3 mr-1" />
                                                View on LinkedIn
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </CardContent>
        </Card>
    );
}