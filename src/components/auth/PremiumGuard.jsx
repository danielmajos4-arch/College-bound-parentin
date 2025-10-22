import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Star, Crown, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * PremiumGuard Component
 * 
 * Protects premium-only pages by checking user's membership status.
 * Redirects non-premium users to the Go Premium page with upgrade prompt.
 */
export default function PremiumGuard({ children, redirectMessage = "Upgrade to Premium to access this feature" }) {
    const navigate = useNavigate();
    const [isChecking, setIsChecking] = useState(true);
    const [isPremium, setIsPremium] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        checkPremiumStatus();
    }, []);

    const checkPremiumStatus = async () => {
        try {
            const userData = await base44.auth.me();
            setUser(userData);
            
            if (!userData) {
                console.log('[PremiumGuard] No user found, redirecting to Go Premium');
                navigate(createPageUrl('GoPremium'));
                return;
            }

            // Check membership_level field - THIS IS THE KEY CHECK
            const userIsPremium = userData.membership_level === 'premium' || userData.role === 'admin';
            console.log('[PremiumGuard] User premium status:', userIsPremium, 'membership_level:', userData.membership_level, 'role:', userData.role);
            
            if (!userIsPremium) {
                console.log('[PremiumGuard] User not premium, showing upgrade prompt');
                setIsPremium(false);
            } else {
                console.log('[PremiumGuard] User has premium access');
                setIsPremium(true);
            }
        } catch (error) {
            console.error('[PremiumGuard] Error checking premium status:', error);
            navigate(createPageUrl('GoPremium'));
        } finally {
            setIsChecking(false);
        }
    };

    const handleUpgrade = () => {
        navigate(createPageUrl('GoPremium'));
    };

    const handleRefresh = () => {
        window.location.reload();
    };

    if (isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
                    <p className="text-gray-600 font-medium">Checking access...</p>
                </motion.div>
            </div>
        );
    }

    if (!isPremium) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-2xl"
                >
                    <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
                        <CardHeader className="text-center pb-6 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10" />
                            <div className="relative">
                                <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                    <Crown className="w-10 h-10 text-white" />
                                </div>
                                <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
                                    Premium Feature
                                </CardTitle>
                                <p className="text-lg text-gray-600">
                                    {redirectMessage}
                                </p>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="space-y-4">
                                <div className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50">
                                    <Sparkles className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-1">AI-Powered Roadmaps</h4>
                                        <p className="text-sm text-gray-600">Get personalized college prep plans tailored to your student</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-emerald-50 to-teal-50">
                                    <Star className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-1">Scholarship Finder & AI</h4>
                                        <p className="text-sm text-gray-600">Access thousands of scholarships with intelligent matching</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                                    <Lock className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-1">Full Platform Access</h4>
                                        <p className="text-sm text-gray-600">Unlock all features, tools, and expert resources</p>
                                    </div>
                                </div>
                            </div>

                            {user && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
                                    <p className="font-semibold mb-1">Just completed payment?</p>
                                    <p className="mb-3">Your access might need a moment to activate. Try refreshing the page.</p>
                                    <Button 
                                        onClick={handleRefresh}
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                    >
                                        Refresh Page
                                    </Button>
                                </div>
                            )}

                            <div className="pt-4">
                                <Button 
                                    onClick={handleUpgrade}
                                    className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-lg py-6 shadow-lg hover:shadow-xl transition-all"
                                >
                                    Upgrade to Premium
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                                <p className="text-center text-sm text-gray-500 mt-4">
                                    Join thousands of families successfully navigating college prep
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        );
    }

    return <>{children}</>;
}