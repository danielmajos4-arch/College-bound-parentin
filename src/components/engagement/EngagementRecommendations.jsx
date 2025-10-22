import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, TrendingUp, Users, Award, Plus, CheckCircle2 } from 'lucide-react';
import { Task } from '@/api/entities';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const getPriorityColor = (priority) => {
    const colors = {
        high: "bg-red-100 text-red-800 border-red-200",
        medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
        low: "bg-green-100 text-green-800 border-green-200"
    };
    return colors[priority] || colors.medium;
};

const getCategoryIcon = (category) => {
    const icons = {
        leadership: Award,
        breadth: Users,
        depth: TrendingUp,
        impact: CheckCircle2
    };
    const IconComponent = icons[category] || Lightbulb;
    return <IconComponent className="w-5 h-5" />;
};

export default function EngagementRecommendations({ recommendations, student, onRefresh }) {
    const handleAddToTimeline = async (recommendation) => {
        if (!student?.user_id) {
            toast.error("Student information not available");
            return;
        }

        try {
            await Task.create({
                family_id: student.family_id,
                title: recommendation.title,
                description: recommendation.description,
                task_type: "checkbox",
                points: recommendation.priority === 'high' ? 15 : recommendation.priority === 'medium' ? 10 : 5,
                pillar_id: 9, // Get Connected pillar
                order: Date.now()
            });

            toast.success("Added to your Timeline!");
            
            if (window.analytics) {
                window.analytics.track('engagement_recommendation_accepted', {
                    recommendation_title: recommendation.title,
                    priority: recommendation.priority
                });
            }
        } catch (error) {
            console.error("Error adding to timeline:", error);
            toast.error("Failed to add to Timeline");
        }
    };

    if (!recommendations || recommendations.length === 0) {
        return (
            <Card className="p-8 text-center">
                <Lightbulb className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Recommendations Yet</h3>
                <p className="text-gray-600">
                    Log a few campus activities first, and we'll provide personalized recommendations for growth.
                </p>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold mb-2">AI-Powered Recommendations</h2>
                <p className="text-gray-600">
                    Personalized suggestions to enhance your campus engagement and leadership development.
                </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {recommendations.map((rec, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="h-full hover:shadow-md transition-shadow">
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {getCategoryIcon(rec.category)}
                                        <CardTitle className="text-lg">{rec.title}</CardTitle>
                                    </div>
                                    <Badge className={getPriorityColor(rec.priority)}>
                                        {rec.priority}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <p className="text-gray-700 mb-4 leading-relaxed">
                                    {rec.description}
                                </p>
                                
                                <div className="flex justify-between items-center">
                                    <Badge variant="outline" className="capitalize">
                                        {rec.category} Focus
                                    </Badge>
                                    
                                    <Button
                                        size="sm"
                                        onClick={() => handleAddToTimeline(rec)}
                                        className="bg-purple-600 hover:bg-purple-700"
                                    >
                                        <Plus className="w-4 h-4 mr-1" />
                                        Add to Timeline
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Additional Tips */}
            <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-0">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 text-purple-600" />
                        Engagement Tips
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                            <h4 className="font-medium mb-2">Building Leadership</h4>
                            <ul className="space-y-1 text-gray-600">
                                <li>• Start as an active member before seeking leadership roles</li>
                                <li>• Attend events consistently to build relationships</li>
                                <li>• Volunteer for committee work to gain visibility</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-medium mb-2">Documenting Impact</h4>
                            <ul className="space-y-1 text-gray-600">
                                <li>• Take photos at events and initiatives you lead</li>
                                <li>• Track numbers (members recruited, funds raised, etc.)</li>
                                <li>• Get testimonials from supervisors or teammates</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}