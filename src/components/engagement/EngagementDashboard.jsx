import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, Award, Users, Target } from 'lucide-react';

const getCategoryColor = (category) => {
    const colors = {
        academic: "bg-blue-100 text-blue-800",
        service: "bg-green-100 text-green-800",
        cultural: "bg-purple-100 text-purple-800",
        career: "bg-orange-100 text-orange-800",
        athletics: "bg-red-100 text-red-800",
        Greek: "bg-pink-100 text-pink-800",
        research: "bg-indigo-100 text-indigo-800",
        leadership: "bg-yellow-100 text-yellow-800"
    };
    return colors[category] || "bg-gray-100 text-gray-800";
};

const getRoleWeight = (role) => {
    const weights = { member: 1, volunteer: 1, officer: 3, captain: 3, founder: 4, mentor: 2 };
    return weights[role] || 1;
};

export default function EngagementDashboard({ student, engagements, engagementScore }) {
    const categories = [...new Set(engagements.map(e => e.category))];
    const leadershipRoles = engagements.filter(e => ['officer', 'founder', 'captain'].includes(e.role));
    const impactEvents = engagements.filter(e => e.outcomes && e.outcomes.trim());
    
    const totalScore = engagementScore?.score_total || 0;
    const scoreColor = totalScore >= 80 ? 'text-green-600' : totalScore >= 60 ? 'text-yellow-600' : 'text-orange-600';

    return (
        <div className="space-y-6">
            {/* Engagement Score Overview */}
            <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Engagement Score
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <div className={`text-4xl font-bold ${scoreColor}`}>
                                {totalScore}
                                <span className="text-lg text-gray-500 ml-1">/100</span>
                            </div>
                            <p className="text-gray-600 mt-1">
                                {totalScore >= 80 ? 'Excellent engagement!' :
                                 totalScore >= 60 ? 'Good involvement' :
                                 totalScore >= 40 ? 'Building momentum' : 'Getting started'}
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-bold text-gray-700">{engagements.length}</div>
                            <div className="text-sm text-gray-500">Activities</div>
                        </div>
                    </div>
                    <Progress value={totalScore} className="h-3" />
                </CardContent>
            </Card>

            {/* Key Metrics */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Users className="w-5 h-5 text-blue-500" />
                            Breadth
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600 mb-2">
                            {categories.length}
                            <span className="text-lg text-gray-500 ml-1">/8</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                            {categories.map(cat => (
                                <Badge key={cat} variant="secondary" className={getCategoryColor(cat)}>
                                    {cat}
                                </Badge>
                            ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Categories involved in</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Award className="w-5 h-5 text-yellow-500" />
                            Leadership
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600 mb-2">
                            {leadershipRoles.length}
                        </div>
                        {leadershipRoles.length > 0 ? (
                            <div className="space-y-1">
                                {leadershipRoles.slice(0, 2).map((role, i) => (
                                    <div key={i} className="text-sm">
                                        <span className="font-medium">{role.role}</span> at {role.org_name}
                                    </div>
                                ))}
                                {leadershipRoles.length > 2 && (
                                    <div className="text-xs text-gray-500">
                                        +{leadershipRoles.length - 2} more
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No leadership roles yet</p>
                        )}
                        <p className="text-xs text-gray-500 mt-2">Leadership positions</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-green-500" />
                            Impact
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600 mb-2">
                            {impactEvents.length}
                        </div>
                        {impactEvents.length > 0 ? (
                            <div className="space-y-1">
                                {impactEvents.slice(0, 2).map((event, i) => (
                                    <div key={i} className="text-sm">
                                        <span className="font-medium">{event.org_name}</span>
                                        <p className="text-xs text-gray-600 line-clamp-1">
                                            {event.outcomes}
                                        </p>
                                    </div>
                                ))}
                                {impactEvents.length > 2 && (
                                    <div className="text-xs text-gray-500">
                                        +{impactEvents.length - 2} more
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">Document your achievements</p>
                        )}
                        <p className="text-xs text-gray-500 mt-2">Documented outcomes</p>
                    </CardContent>
                </Card>
            </div>

            {/* Category Breakdown */}
            <Card>
                <CardHeader>
                    <CardTitle>Activity Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {['academic', 'service', 'cultural', 'career', 'athletics', 'Greek', 'research', 'leadership'].map(category => {
                            const count = engagements.filter(e => e.category === category).length;
                            const percentage = engagements.length > 0 ? (count / engagements.length) * 100 : 0;
                            
                            return (
                                <div key={category} className="text-center">
                                    <div className={`text-lg font-bold ${count > 0 ? 'text-purple-600' : 'text-gray-400'}`}>
                                        {count}
                                    </div>
                                    <div className="text-sm font-medium capitalize">{category}</div>
                                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                                        <div 
                                            className="bg-purple-600 h-2 rounded-full" 
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}