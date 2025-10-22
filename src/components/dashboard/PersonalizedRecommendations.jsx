import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const priorityConfig = {
    high: {
        color: "bg-red-100 text-red-800 border-red-200",
        icon: AlertTriangle,
        iconColor: "text-red-600"
    },
    medium: {
        color: "bg-yellow-100 text-yellow-800 border-yellow-200", 
        icon: Clock,
        iconColor: "text-yellow-600"
    },
    low: {
        color: "bg-green-100 text-green-800 border-green-200",
        icon: CheckCircle,
        iconColor: "text-green-600"
    }
};

export default function PersonalizedRecommendations({ recommendations, onRefresh }) {
    return (
        <Card className="shadow-lg border-0">
            <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-teal-50">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-bold text-gray-900">
                        🎯 Your Personalized Action Plan
                    </CardTitle>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onRefresh}
                        className="hover:bg-blue-50"
                    >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="p-6">
                <AnimatePresence mode="wait">
                    {recommendations.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-8"
                        >
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Clock className="w-8 h-8 text-gray-400" />
                            </div>
                            <p className="text-gray-500">Complete your profile to get personalized recommendations</p>
                        </motion.div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="space-y-4"
                        >
                            {recommendations.map((rec, index) => {
                                const config = priorityConfig[rec.priority] || priorityConfig.medium;
                                const IconComponent = config.icon;
                                
                                return (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="p-4 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className={`p-2 rounded-lg ${config.color.replace('text-', 'bg-').replace('border-', 'bg-').replace('100', '200')}`}>
                                                <IconComponent className={`w-4 h-4 ${config.iconColor}`} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-start justify-between mb-2">
                                                    <h3 className="font-semibold text-gray-900">{rec.title}</h3>
                                                    <Badge variant="outline" className={config.color}>
                                                        {rec.priority} priority
                                                    </Badge>
                                                </div>
                                                <p className="text-gray-600 text-sm mb-3">{rec.description}</p>
                                                <div className="bg-blue-50 rounded-lg p-3">
                                                    <h4 className="font-medium text-blue-900 text-sm mb-1">Action Steps:</h4>
                                                    <p className="text-blue-700 text-sm">{rec.action_steps}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </CardContent>
        </Card>
    );
}