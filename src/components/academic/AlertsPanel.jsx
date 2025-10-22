import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle2, BookOpen, TrendingDown } from 'lucide-react';

const ALERT_CONFIG = {
    low_gpa: {
        icon: TrendingDown,
        title: "GPA Needs Attention",
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200"
    },
    low_credits: {
        icon: BookOpen,
        title: "Credit Pace Below Target",
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200"
    },
    major_missing: {
        icon: AlertTriangle,
        title: "Major Declaration Recommended",
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200"
    },
    user_flag: {
        icon: AlertTriangle,
        title: "Self-Reported Concern",
        color: "text-gray-600",
        bgColor: "bg-gray-50",
        borderColor: "border-gray-200"
    }
};

export default function AlertsPanel({ alerts, onResolve }) {
    if (alerts.length === 0) {
        return (
            <Card className="text-center py-12">
                <CardContent>
                    <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">All Good!</h3>
                    <p className="text-gray-600">
                        No academic alerts at this time. Keep up the great work!
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Academic Alerts</h2>
                <p className="text-gray-600">
                    These suggestions are here to support your success—not to judge your progress.
                </p>
            </div>

            {alerts.map((alert) => {
                const config = ALERT_CONFIG[alert.trigger] || ALERT_CONFIG.user_flag;
                const Icon = config.icon;

                return (
                    <Card key={alert.id} className={`${config.borderColor} ${config.bgColor}`}>
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <Icon className={`w-5 h-5 ${config.color}`} />
                                    <div>
                                        <CardTitle className="text-lg">{config.title}</CardTitle>
                                        <Badge variant="outline" className={`mt-1 ${config.color}`}>
                                            {alert.severity} priority
                                        </Badge>
                                    </div>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onResolve(alert.id)}
                                    className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                    Mark Resolved
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {alert.recommendations && alert.recommendations.length > 0 && (
                                <div className="space-y-2">
                                    <p className="font-medium text-gray-700">Suggested Actions:</p>
                                    <ul className="space-y-1">
                                        {alert.recommendations.map((rec, index) => (
                                            <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                                                <span className="text-blue-500 mt-1">•</span>
                                                {rec}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            
                            <Alert className="mt-4 bg-blue-50 border-blue-200">
                                <AlertDescription className="text-blue-800 text-sm">
                                    💡 Remember: These are suggestions to help you succeed. Every student's path is different, 
                                    and temporary challenges don't define your potential.
                                </AlertDescription>
                            </Alert>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}