import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Sparkles, Crown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentSuccess() {
    const [countdown, setCountdown] = useState(10);
    const navigate = useNavigate();

    useEffect(() => {
        // Start countdown
        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    navigate(createPageUrl('Dashboard'));
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-2xl w-full"
            >
                <Card className="border-0 shadow-2xl bg-white">
                    <CardContent className="p-12 text-center space-y-8">
                        {/* Success Icon */}
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                            className="flex justify-center"
                        >
                            <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-xl">
                                <CheckCircle className="w-14 h-14 text-white" />
                            </div>
                        </motion.div>

                        {/* Success Message */}
                        <div className="space-y-4">
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="text-4xl font-bold text-gray-900"
                            >
                                Welcome to CBP AI Premium! 🎉
                            </motion.h1>
                            
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="text-lg text-gray-600"
                            >
                                Your payment was successful! You now have full access to all premium features.
                            </motion.p>
                        </div>

                        {/* Features Unlocked */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-xl space-y-3"
                        >
                            <div className="flex items-center gap-2 text-amber-700 font-semibold mb-3">
                                <Crown className="w-5 h-5" />
                                <span>You've Unlocked:</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                    <span>AI-Powered Roadmaps</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                    <span>Scholarship Finder</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                    <span>The Village Community</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                    <span>Expert Coach Directory</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                    <span>Financial Planning Tools</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                    <span>Priority Support</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Countdown */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="space-y-3"
                        >
                            <div className="flex items-center justify-center gap-2 text-gray-600">
                                <Sparkles className="w-5 h-5 text-amber-500" />
                                <span>Redirecting to your dashboard in</span>
                            </div>
                            <div className="text-5xl font-bold text-amber-600">
                                {countdown}
                            </div>
                            <button
                                onClick={() => navigate(createPageUrl('Dashboard'))}
                                className="text-sm text-blue-600 hover:text-blue-700 underline"
                            >
                                or click here to go now
                            </button>
                        </motion.div>

                        {/* Subscription Info */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                            className="border-t pt-6 text-sm text-gray-500"
                        >
                            <p>
                                Your premium membership is active for 1 year.
                                <br />
                                After that, it will automatically renew at $99/year.
                            </p>
                        </motion.div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}