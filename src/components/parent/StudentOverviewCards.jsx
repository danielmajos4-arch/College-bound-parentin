import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, Minus, GraduationCap, Users, DollarSign, Heart, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StudentOverviewCards({ student, snapshot }) {
    if (!snapshot || snapshot.privacy_level === 'private' || snapshot.sharing_level === 'private') {
        return (
            <Card className="text-center py-12">
                <CardContent>
                    <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Privacy Settings</h3>
                    <p className="text-gray-600">
                        {student?.first_name || 'This student'} has chosen to keep their college information private. 
                        You can still access conversation prompts and resources to support them.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const getTrendIcon = (trend) => {
        switch (trend) {
            case 'up': return <TrendingUp className="w-5 h-5 text-green-600" />;
            case 'down': return <TrendingDown className="w-5 h-5 text-red-600" />;
            default: return <Minus className="w-5 h-5 text-gray-400" />;
        }
    };

    const getTrendColor = (trend) => {
        switch (trend) {
            case 'up': return 'text-green-600';
            case 'down': return 'text-red-600';
            default: return 'text-gray-600';
        }
    };

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Academic Progress</CardTitle>
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center space-x-2">
                            {getTrendIcon(snapshot.gpa_trend)}
                            <div className="text-2xl font-bold">
                                GPA {snapshot.gpa_trend}
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="flex justify-between text-sm">
                                <span>Credits toward graduation</span>
                                <span>{snapshot.credit_completion_pct}%</span>
                            </div>
                            <Progress value={snapshot.credit_completion_pct} className="mt-2" />
                        </div>
                        {snapshot.sharing_level === 'expanded' && (
                            <p className="text-xs text-muted-foreground mt-2">
                                Encourage them to maintain strong study habits during finals season.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Campus Engagement</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">
                            Active
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {snapshot.engagement_score_summary}
                        </p>
                        {snapshot.sharing_level === 'expanded' && (
                            <div className="mt-3">
                                <Badge className="bg-green-100 text-green-800 text-xs">
                                    New Leadership Role
                                </Badge>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Ask them about their recent leadership experience and what they're learning.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Financial Status</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            On Track
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {snapshot.financial_status_summary}
                        </p>
                        {snapshot.sharing_level === 'expanded' && (
                            <p className="text-xs text-muted-foreground mt-2">
                                FAFSA renewal reminder: Applications open October 1st for next academic year.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Wellness & Balance</CardTitle>
                        <Heart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-600">
                            Supported
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {snapshot.wellness_summary}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                            Finals season can be stressful. Consider checking in with encouraging words.
                        </p>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}