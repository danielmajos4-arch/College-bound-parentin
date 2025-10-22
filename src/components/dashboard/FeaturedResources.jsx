import React, { useState, useEffect } from "react";
import { Resource } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function FeaturedResources({ maxResources = 3 }) {
    const [resources, setResources] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadResources = async () => {
            try {
                // Assuming the latest resources are the most relevant to feature
                const data = await Resource.list("-created_date", maxResources);
                setResources(data);
            } catch (error) {
                console.error("Error loading featured resources:", error);
            }
            setIsLoading(false);
        };
        loadResources();
    }, [maxResources]);

    const categoryColors = {
        academic: "bg-blue-100 text-blue-800",
        financial_aid: "bg-purple-100 text-purple-800",
        essay_writing: "bg-pink-100 text-pink-800",
        application_process: "bg-orange-100 text-orange-800",
        scholarships: "bg-yellow-100 text-yellow-800",
        default: "bg-gray-100 text-gray-800"
    };

    if (isLoading) {
        return (
            <Card className="shadow-lg border-0">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5"/>
                        Featured Resources
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {[...Array(maxResources)].map((_, i) => (
                        <Skeleton key={i} className="h-16 w-full" />
                    ))}
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card className="shadow-lg border-0">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5"/>
                        Featured Resources
                    </CardTitle>
                    <Link to={createPageUrl("Resources")}>
                        <div className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                            View All <ArrowRight className="w-4 h-4" />
                        </div>
                    </Link>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {resources.length > 0 ? resources.map(resource => (
                    <Link to={createPageUrl("Resources")} key={resource.id} className="block p-3 rounded-lg hover:bg-gray-50 border border-gray-100">
                        <div className="flex items-start gap-3">
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-800 text-sm">{resource.title}</h4>
                                <p className="text-xs text-gray-500 line-clamp-2">{resource.description}</p>
                            </div>
                            <Badge variant="secondary" className={`text-xs capitalize ${categoryColors[resource.category] || categoryColors.default}`}>
                                {resource.category?.replace(/_/g, ' ')}
                            </Badge>
                        </div>
                    </Link>
                )) : (
                    <p className="text-sm text-gray-500 text-center py-4">No resources available yet.</p>
                )}
            </CardContent>
        </Card>
    );
}