import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { CheckCircle2, Circle, ArrowRight } from "lucide-react";

const NINE_PILLARS = [
    { id: 1, title: "Get Started Now", icon: "🚀", color: "bg-blue-100 text-blue-800" },
    { id: 2, title: "Get Informed", icon: "📚", color: "bg-green-100 text-green-800" },
    { id: 3, title: "Get Organized", icon: "📋", color: "bg-purple-100 text-purple-800" },
    { id: 4, title: "Academic Enrichment", icon: "🎓", color: "bg-orange-100 text-orange-800" },
    { id: 5, title: "Internship", icon: "💼", color: "bg-teal-100 text-teal-800" },
    { id: 6, title: "Mentor", icon: "🤝", color: "bg-indigo-100 text-indigo-800" },
    { id: 7, title: "Get Scholarships", icon: "💰", color: "bg-yellow-100 text-yellow-800" },
    { id: 8, title: "Get Coached", icon: "🏆", color: "bg-red-100 text-red-800" },
    { id: 9, title: "Get Connected", icon: "🌐", color: "bg-pink-100 text-pink-800" }
];

export default function ProgressOverview({ user, showOnlyPillars = false }) {
    // Mock data - in real implementation, this would come from Task completion
    const pillarProgress = {
        1: 65, // Get Started Now - partially complete
        2: 0,  // Get Informed
        3: 20, // Get Organized - some progress
        4: 0,  // Academic Enrichment
        5: 0,  // Internship
        6: 0,  // Mentor
        7: 0,  // Get Scholarships
        8: 0,  // Get Coached
        9: 0   // Get Connected
    };

    const completedPillars = Object.values(pillarProgress).filter(p => p >= 95).length;
    const globalProgress = Math.round(Object.values(pillarProgress).reduce((a, b) => a + b, 0) / 9);

    if (showOnlyPillars) {
        return (
            <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                    <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        🎯 9 Pillars of College Success
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-medium text-gray-700">Overall Progress</span>
                                <span className="text-sm font-semibold text-blue-600">{globalProgress}%</span>
                            </div>
                            <Progress value={globalProgress} className="h-3" />
                            <p className="text-sm text-gray-500 mt-2">
                                {completedPillars} of 9 pillars completed
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                            {NINE_PILLARS.map((pillar) => {
                                const progress = pillarProgress[pillar.id] || 0;
                                const isComplete = progress >= 95;
                                
                                return (
                                    <Link 
                                        key={pillar.id} 
                                        to={createPageUrl(`Pillar${pillar.id}`)}
                                        className="block"
                                    >
                                        <div className="p-4 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100 hover:border-blue-200">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="text-lg">{pillar.icon}</span>
                                                <div className="flex-1">
                                                    <h4 className="font-medium text-gray-700 text-sm">
                                                        {pillar.title}
                                                    </h4>
                                                </div>
                                                {isComplete && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Progress value={progress} className="h-1 flex-1" />
                                                <span className="text-xs text-gray-500 w-10">{progress}%</span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                        
                        <Link to={createPageUrl("Pillars")}>
                            <Button variant="outline" className="w-full mt-4">
                                View Detailed Progress
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                    <CardTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        🎯 9 Pillars of College Success
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-medium text-gray-700">Overall Progress</span>
                                <span className="text-sm font-semibold text-blue-600">{globalProgress}%</span>
                            </div>
                            <Progress value={globalProgress} className="h-3" />
                            <p className="text-sm text-gray-500 mt-2">
                                {completedPillars} of 9 pillars completed
                            </p>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <h4 className="font-semibold text-gray-900 mb-3">Next Steps</h4>
                            <div className="space-y-2">
                                {NINE_PILLARS.slice(0, 3).map((pillar) => {
                                    const progress = pillarProgress[pillar.id] || 0;
                                    const isComplete = progress >= 95;
                                    
                                    return (
                                        <Link 
                                            key={pillar.id} 
                                            to={createPageUrl(`Pillar${pillar.id}`)}
                                            className="block"
                                        >
                                            <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-lg">{pillar.icon}</span>
                                                    <div>
                                                        <span className="font-medium text-gray-700 text-sm">
                                                            {pillar.title}
                                                        </span>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Progress value={progress} className="h-1 w-16" />
                                                            <span className="text-xs text-gray-500">{progress}%</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <ArrowRight className="w-4 h-4 text-gray-400" />
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                            
                            <Link to={createPageUrl("Pillars")}>
                                <Button variant="outline" className="w-full mt-4">
                                    View All 9 Pillars
                                </Button>
                            </Link>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}