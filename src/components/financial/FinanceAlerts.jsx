import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, DollarSign, TrendingDown, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FinanceAlerts({ alerts, onResolve }) {
    const getAlertIcon = (type) => {
        switch (type) {
            case 'merit_risk':
                return <AlertTriangle className="w-5 h-5 text-red-500" />;
            case 'budget_overage':
                return <TrendingDown className="w-5 h-5 text-orange-500" />;
            case 'loan_warning':
                return <DollarSign className="w-5 h-5 text-yellow-500" />;
            default:
                return <AlertTriangle className="w-5 h-5 text-gray-500" />;
        }
    };

    const getAlertColor = (type) => {
        switch (type) {
            case 'merit_risk':
                return 'bg-red-50 border-red-200';
            case 'budget_overage':
                return 'bg-orange-50 border-orange-200';
            case 'loan_warning':
                return 'bg-yellow-50 border-yellow-200';
            default:
                return 'bg-gray-50 border-gray-200';
        }
    };

    const getBadgeColor = (type) => {
        switch (type) {
            case 'merit_risk':
                return 'bg-red-100 text-red-800';
            case 'budget_overage':
                return 'bg-orange-100 text-orange-800';
            case 'loan_warning':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const formatAlertType = (type) => {
        switch (type) {
            case 'merit_risk':
                return 'Merit Scholarship Risk';
            case 'budget_overage':
                return 'Budget Overage';
            case 'loan_warning':
                return 'Loan Warning';
            default:
                return 'Financial Alert';
        }
    };

    if (alerts.length === 0) {
        return (
            <Card className="text-center py-12">
                <CardContent>
                    <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">All Clear!</h3>
                    <p className="text-gray-600">You have no active financial alerts.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <AnimatePresence>
                {alerts.map((alert, index) => (
                    <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className={`${getAlertColor(alert.type)} border`}>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {getAlertIcon(alert.type)}
                                        <div>
                                            <CardTitle className="text-lg">{formatAlertType(alert.type)}</CardTitle>
                                            <Badge className={`${getBadgeColor(alert.type)} mt-1`}>
                                                {alert.type.replace('_', ' ')}
                                            </Badge>
                                        </div>
                                    </div>
                                    {alert.due_date && (
                                        <div className="text-right">
                                            <p className="text-xs text-gray-500">Action needed by</p>
                                            <p className="text-sm font-semibold">
                                                {new Date(alert.due_date).toLocaleDateString()}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-700 mb-4">{alert.message}</p>
                                
                                {/* Action Recommendations */}
                                {alert.type === 'merit_risk' && (
                                    <div className="bg-white p-3 rounded-md border mb-4">
                                        <h4 className="font-semibold text-sm mb-2">Recommended Actions:</h4>
                                        <ul className="text-sm text-gray-600 space-y-1">
                                            <li>• Schedule an immediate meeting with your academic advisor</li>
                                            <li>• Consider tutoring or study group options</li>
                                            <li>• Review course load and consider dropping a course if necessary</li>
                                            <li>• Contact the financial aid office about appeal options</li>
                                        </ul>
                                    </div>
                                )}

                                {alert.type === 'budget_overage' && (
                                    <div className="bg-white p-3 rounded-md border mb-4">
                                        <h4 className="font-semibold text-sm mb-2">Budget Adjustment Tips:</h4>
                                        <ul className="text-sm text-gray-600 space-y-1">
                                            <li>• Review variable expenses for areas to cut back</li>
                                            <li>• Consider increasing work study hours if possible</li>
                                            <li>• Look for student discounts and free campus activities</li>
                                            <li>• Create a weekly spending tracker</li>
                                        </ul>
                                    </div>
                                )}

                                {alert.type === 'loan_warning' && (
                                    <div className="bg-white p-3 rounded-md border mb-4">
                                        <h4 className="font-semibold text-sm mb-2">Loan Management Options:</h4>
                                        <ul className="text-sm text-gray-600 space-y-1">
                                            <li>• Explore income-driven repayment plans</li>
                                            <li>• Research loan forgiveness programs in your field</li>
                                            <li>• Consider making interest payments while in school</li>
                                            <li>• Meet with a financial aid counselor</li>
                                        </ul>
                                    </div>
                                )}

                                <div className="flex justify-end">
                                    <Button 
                                        onClick={() => onResolve(alert.id)}
                                        variant="outline"
                                        size="sm"
                                    >
                                        Mark as Resolved
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}