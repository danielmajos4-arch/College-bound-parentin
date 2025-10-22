import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    XCircle, 
    ArrowLeft, 
    Home,
    MessageCircle,
    RefreshCw
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentCancel() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-2xl w-full"
            >
                <Card className="border-0 shadow-2xl bg-white">
                    <CardContent className="p-8 md:p-12 text-center">
                        {/* Cancelled Icon */}
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ 
                                delay: 0.2,
                                type: "spring",
                                stiffness: 200,
                                damping: 10
                            }}
                            className="mb-8"
                        >
                            <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-red-400 rounded-full flex items-center justify-center mx-auto shadow-2xl">
                                <XCircle className="w-14 h-14 text-white" />
                            </div>
                        </motion.div>

                        {/* Message */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="space-y-4 mb-10"
                        >
                            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
                                Payment Cancelled
                            </h1>
                            <p className="text-xl text-gray-600 max-w-lg mx-auto">
                                Your payment was cancelled and no charges were made to your account.
                            </p>
                        </motion.div>

                        {/* Info Cards */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="grid md:grid-cols-2 gap-4 mb-10"
                        >
                            <div className="p-6 rounded-xl bg-blue-50 text-left">
                                <RefreshCw className="w-8 h-8 text-blue-600 mb-3" />
                                <h3 className="font-semibold text-gray-900 mb-2">Try Again Anytime</h3>
                                <p className="text-sm text-gray-600">
                                    You can upgrade to premium whenever you're ready. Your free account is still active.
                                </p>
                            </div>
                            <div className="p-6 rounded-xl bg-purple-50 text-left">
                                <MessageCircle className="w-8 h-8 text-purple-600 mb-3" />
                                <h3 className="font-semibold text-gray-900 mb-2">Need Help?</h3>
                                <p className="text-sm text-gray-600">
                                    Have questions about premium features? Our team is here to help.
                                </p>
                            </div>
                        </motion.div>

                        {/* CTAs */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="space-y-4"
                        >
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Button
                                    onClick={() => navigate(createPageUrl('GoPremium'))}
                                    size="lg"
                                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-lg px-8 py-6 shadow-lg rounded-xl transform hover:-translate-y-0.5 transition-all duration-300"
                                >
                                    <ArrowLeft className="w-5 h-5 mr-2" />
                                    Try Again
                                </Button>
                                <Button
                                    variant="outline"
                                    size="lg"
                                    onClick={() => navigate(createPageUrl('Welcome'))}
                                    className="text-lg px-8 py-6 rounded-xl border-2 border-gray-300 hover:border-blue-600 hover:bg-blue-50 transition-all duration-300"
                                >
                                    <Home className="w-5 h-5 mr-2" />
                                    Back to Home
                                </Button>
                            </div>

                            <div className="pt-6">
                                <a 
                                    href="mailto:support@collegeboundparenting.com" 
                                    className="text-blue-600 hover:text-blue-700 font-medium text-sm underline"
                                >
                                    Contact support if you need assistance
                                </a>
                            </div>
                        </motion.div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}