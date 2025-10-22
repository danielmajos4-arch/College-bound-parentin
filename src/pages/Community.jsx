
import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, MessageSquare, Lightbulb, Search, Heart, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import LinkedInFeed from "../components/dashboard/LinkedInFeed";

export default function Community() {
    const [user, setUser] = useState(null);
    const [insights, setInsights] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("all");

    const generateCommunityInsights = useCallback(async (userData) => {
        try {
            const prompt = `Generate community wisdom and insights for families preparing for college. Create realistic, helpful insights that would come from other parents' experiences. Include:

Student profile context:
- Grade: ${userData?.grade_level || 'not specified'}
- Special circumstances: ${userData?.special_circumstances?.join(', ') || 'none'}
- Interests: ${userData?.interests?.join(', ') || 'not specified'}

Create 8-10 community insights covering:
1. Academic strategies
2. Financial aid tips
3. Application process wisdom
4. Extracurricular guidance
5. Mental health & stress management
6. Scholarship hunting
7. College visit tips
8. Parent-student communication

Each insight should:
- Sound like it comes from a real parent
- Include specific, actionable advice
- Reference approximate student stats (anonymized)
- Show empathy and support

Make them diverse in background (first-gen, different income levels, various ethnicities, etc.)`;

            const response = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        insights: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    content: { type: "string" },
                                    author_background: { type: "string" },
                                    category: { type: "string" },
                                    student_context: { type: "string" },
                                    helpful_count: { type: "number" },
                                    tags: { type: "array", items: { type: "string" } }
                                }
                            }
                        }
                    }
                }
            });

            setInsights(response.insights || []);
        } catch (error) {
            console.error("Error generating community insights:", error);
        }
    }, [setInsights]);

    const loadCommunityData = useCallback(async () => {
        try {
            const userData = await User.me();
            setUser(userData);
            await generateCommunityInsights(userData);
        } catch (error) {
            console.error("Error loading community data:", error);
        }
        setIsLoading(false);
    }, [generateCommunityInsights, setUser, setIsLoading]);

    useEffect(() => {
        loadCommunityData();
    }, [loadCommunityData]);

    const categories = [
        { value: "all", label: "All Topics", icon: Users },
        { value: "academic", label: "Academic", icon: TrendingUp },
        { value: "financial", label: "Financial Aid", icon: Heart },
        { value: "application", label: "Applications", icon: MessageSquare },
        { value: "wellbeing", label: "Wellbeing", icon: Lightbulb }
    ];

    const filteredInsights = insights.filter(insight => {
        const matchesSearch = insight.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            insight.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            insight.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesCategory = selectedCategory === "all" || 
                               insight.category?.toLowerCase().includes(selectedCategory.toLowerCase());
        
        return matchesSearch && matchesCategory;
    });

    const categoryColors = {
        academic: "bg-blue-100 text-blue-800",
        financial: "bg-green-100 text-green-800", 
        application: "bg-purple-100 text-purple-800",
        wellbeing: "bg-pink-100 text-pink-800",
        general: "bg-gray-100 text-gray-800"
    };

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-600 to-red-500 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">🤝 Community Wisdom</h1>
                    <p className="text-gray-600">Learn from other families' college prep experiences</p>
                </div>
            </div>

            {/* LinkedIn Feed */}
            <LinkedInFeed showHeader={true} maxPosts={10} />

            {/* Search and Filters */}
            <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search insights, tips, and experiences..."
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 overflow-x-auto">
                            {categories.map((category) => {
                                const IconComponent = category.icon;
                                return (
                                    <Button
                                        key={category.value}
                                        variant={selectedCategory === category.value ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setSelectedCategory(category.value)}
                                        className="whitespace-nowrap"
                                    >
                                        <IconComponent className="w-4 h-4 mr-2" />
                                        {category.label}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Community Insights */}
            <div className="space-y-4">
                <AnimatePresence mode="wait">
                    {isLoading ? (
                        <div className="grid gap-4">
                            {Array(3).fill(0).map((_, i) => (
                                <Card key={i} className="border-0 shadow-lg animate-pulse">
                                    <CardContent className="p-6">
                                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                                        <div className="h-20 bg-gray-200 rounded mb-4"></div>
                                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        filteredInsights.map((insight, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow card-hover">
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900 flex-1 pr-4">
                                                {insight.title}
                                            </h3>
                                            <Badge variant="secondary" className={categoryColors[insight.category] || categoryColors.general}>
                                                {insight.category}
                                            </Badge>
                                        </div>
                                        
                                        <p className="text-gray-700 mb-4 leading-relaxed">
                                            {insight.content}
                                        </p>
                                        
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-gray-100">
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-gray-800">
                                                    Shared by: {insight.author_background}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Student context: {insight.student_context}
                                                </p>
                                            </div>
                                            
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1">
                                                    <Heart className="w-4 h-4 text-red-500" />
                                                    <span className="text-sm font-medium text-gray-600">
                                                        {insight.helpful_count} found helpful
                                                    </span>
                                                </div>
                                                <Button size="sm" variant="outline" className="hover:bg-red-50 hover:text-red-600">
                                                    <Heart className="w-3 h-3 mr-1" />
                                                    Helpful
                                                </Button>
                                            </div>
                                        </div>
                                        
                                        {insight.tags && insight.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mt-4">
                                                {insight.tags.map((tag, tagIndex) => (
                                                    <Badge key={tagIndex} variant="outline" className="text-xs">
                                                        #{tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Connection Prompt */}
            <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-teal-50">
                <CardContent className="p-6 text-center">
                    <MessageSquare className="w-8 h-8 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Want to Connect with Other Parents?
                    </h3>
                    <p className="text-gray-600 mb-4">
                        Join our community to share experiences and get support from families on similar journeys.
                    </p>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                        <Users className="w-4 h-4 mr-2" />
                        Request Parent Connection
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
