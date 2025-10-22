import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
    Crown, 
    Check, 
    Sparkles, 
    Target, 
    Award, 
    Users, 
    TrendingUp,
    DollarSign,
    Star,
    Loader2,
    ArrowRight,
    Shield,
    Lock,
    CheckCircle,
    Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import AuthGuard from '../components/auth/AuthGuard';

const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
};

function GoPremiumContent() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [checkoutLoading, setCheckoutLoading] = useState(false);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const userData = await User.me();
            setUser(userData);
            console.log('[GoPremium] User loaded:', userData.email, 'membership:', userData.membership_level);
        } catch (error) {
            console.error('[GoPremium] Error loading user:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckout = async () => {
        setCheckoutLoading(true);
        try {
            console.log('[GoPremium] Starting checkout for premium membership');
            
            const response = await base44.functions.invoke('createStripeCheckoutSession', {
                planType: 'premium',
                successUrl: `${window.location.origin}/payment-success`,
                cancelUrl: `${window.location.origin}/go-premium`
            });

            console.log('[GoPremium] Checkout session created:', response.data);

            if (response.data && response.data.url) {
                window.location.href = response.data.url;
            } else {
                throw new Error('No checkout URL returned');
            }
        } catch (error) {
            console.error('[GoPremium] Checkout error:', error);
            alert('Unable to start checkout. Please try again or contact support.');
        } finally {
            setCheckoutLoading(false);
        }
    };

    const features = [
        {
            icon: Sparkles,
            title: "AI-Powered Roadmaps",
            description: "Get personalized, grade-by-grade college prep plans tailored to your student's goals"
        },
        {
            icon: Award,
            title: "Scholarship Finder & AI",
            description: "Access thousands of scholarships with intelligent matching based on your profile"
        },
        {
            icon: Target,
            title: "Strategic Insights Library",
            description: "Watch expert webinars and listen to admissions podcasts from top colleges"
        },
        {
            icon: Users,
            title: "The Village Directory",
            description: "Connect with expert coaches, mentors, and other college-bound families"
        },
        {
            icon: DollarSign,
            title: "Financial Planning Tools",
            description: "Calculate costs, compare aid packages, and plan your college funding strategy"
        },
        {
            icon: TrendingUp,
            title: "Progress Tracking & Analytics",
            description: "Monitor your journey with comprehensive dashboards and milestone tracking"
        }
    ];

    const planComparison = [
        { feature: "9 Pillars Framework Access", free: true, premium: true },
        { feature: "Welcome Video & Tours", free: true, premium: true },
        { feature: "AI-Powered Roadmap Generator", free: false, premium: true },
        { feature: "Scholarship Search & AI Finder", free: false, premium: true },
        { feature: "Strategic Insights (Webinars & Podcasts)", free: "Limited", premium: "Full Access" },
        { feature: "The Village Community Directory", free: false, premium: true },
        { feature: "Financial Planning & FAFSA Tools", free: false, premium: true },
        { feature: "Event Registrations", free: "Limited", premium: "Unlimited" },
        { feature: "Expert Coach Directory", free: false, premium: true },
        { feature: "Priority Support", free: false, premium: true }
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-12">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-6 pt-8"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-md">
                        <Crown className="w-5 h-5 text-amber-600" />
                        <span className="text-sm font-semibold text-gray-700">Join the CBP AI Community</span>
                    </div>
                    
                    <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
                        Unlock Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600">Premium</span> Experience
                    </h1>
                    
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                        Get complete access to AI-powered tools, expert guidance, and a supportive community 
                        to successfully navigate your college journey.
                    </p>
                </motion.div>

                {/* Single Premium Plan Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="max-w-2xl mx-auto"
                >
                    <Card className="relative border-2 border-amber-300 shadow-2xl hover:shadow-3xl transition-all bg-white overflow-hidden group">
                        {/* Best Value Badge */}
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-1 text-sm font-semibold shadow-lg">
                                <Star className="w-3 h-3 mr-1 fill-white" />
                                JOIN THE COMMUNITY
                            </Badge>
                        </div>

                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-orange-50 opacity-50"></div>

                        <CardHeader className="text-center pt-12 pb-6 relative">
                            <div className="w-24 h-24 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:scale-110 transition-transform duration-300">
                                <Crown className="w-12 h-12 text-white" />
                            </div>
                            <CardTitle className="text-3xl mb-4 text-gray-900">CBP AI Premium Membership</CardTitle>
                            <div className="space-y-4">
                                <div className="flex items-baseline justify-center gap-2">
                                    <span className="text-6xl font-bold text-gray-900">$499</span>
                                    <span className="text-gray-600 text-xl">today</span>
                                </div>
                                <p className="text-base text-gray-700 font-medium">Includes your first year of premium access</p>
                                <div className="flex items-center justify-center gap-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg mx-auto inline-flex">
                                    <Calendar className="w-4 h-4 text-blue-600" />
                                    <span>After year 1: Automatically renews at $99/year</span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6 relative px-8 pb-8">
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg mb-6">
                                <p className="text-sm text-center text-gray-700">
                                    <strong>One-time $499 payment</strong> gives you full access for your first year.<br/>
                                    Then just $99/year to continue your premium membership.
                                </p>
                            </div>

                            <ul className="space-y-4">
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm text-gray-700">Full platform access starting immediately</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm text-gray-700">AI-powered roadmaps and scholarship finder</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm text-gray-700">Access to The Village community and expert coaches</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm text-gray-700">Financial planning tools and FAFSA assistance</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm text-gray-700">All future features and updates</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm text-gray-700">Priority support and exclusive webinars</span>
                                </li>
                            </ul>

                            <Button
                                onClick={handleCheckout}
                                disabled={checkoutLoading}
                                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-lg py-7 shadow-lg hover:shadow-xl rounded-xl transform hover:-translate-y-0.5 transition-all duration-300"
                            >
                                {checkoutLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        Join for $499 Today
                                        <ArrowRight className="w-5 h-5 ml-2" />
                                    </>
                                )}
                            </Button>

                            <div className="flex items-center justify-center gap-4 text-xs text-gray-500 pt-4 border-t">
                                <div className="flex items-center gap-1">
                                    <Shield className="w-4 h-4 text-gray-400" />
                                    <span>Secure Payment</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Lock className="w-4 h-4 text-gray-400" />
                                    <span>SSL Encrypted</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Trust Indicators */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex flex-wrap justify-center items-center gap-6 py-8"
                >
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span>Powered by Stripe</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span>30-Day Money Back</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span>10,000+ Happy Families</span>
                    </div>
                </motion.div>

                {/* Features Grid */}
                <div className="space-y-8">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need to Succeed</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Premium membership unlocks the complete CBP AI platform
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 + index * 0.1 }}
                                >
                                    <Card className="h-full bg-white border-0 shadow-lg hover:shadow-xl transition-all group">
                                        <CardContent className="p-6">
                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                                <Icon className="w-6 h-6 text-white" />
                                            </div>
                                            <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                                            <p className="text-sm text-gray-600">{feature.description}</p>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Comparison Table */}
                <div className="space-y-8">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Free vs Premium</h2>
                        <p className="text-lg text-gray-600">See what you get with premium access</p>
                    </div>

                    <Card className="bg-white border-0 shadow-xl overflow-hidden max-w-4xl mx-auto">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                    <tr>
                                        <th className="text-left p-4 font-semibold text-gray-900">Feature</th>
                                        <th className="text-center p-4 font-semibold text-gray-600">Free</th>
                                        <th className="text-center p-4 font-semibold text-amber-600">Premium</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {planComparison.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4 text-gray-700">{item.feature}</td>
                                            <td className="p-4 text-center">
                                                {typeof item.free === 'boolean' ? (
                                                    item.free ? (
                                                        <Check className="w-5 h-5 text-green-600 mx-auto" />
                                                    ) : (
                                                        <span className="text-gray-400">—</span>
                                                    )
                                                ) : (
                                                    <span className="text-sm text-gray-600">{item.free}</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-center">
                                                {typeof item.premium === 'boolean' ? (
                                                    item.premium ? (
                                                        <Check className="w-5 h-5 text-amber-600 mx-auto" />
                                                    ) : (
                                                        <span className="text-gray-400">—</span>
                                                    )
                                                ) : (
                                                    <span className="text-sm font-medium text-amber-600">{item.premium}</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Final CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="text-center space-y-6 py-12"
                >
                    <h2 className="text-3xl font-bold text-gray-900">Ready to Get Started?</h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Join thousands of families successfully navigating college preparation with CBP AI
                    </p>
                    <Button
                        onClick={handleCheckout}
                        disabled={checkoutLoading}
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-8 py-6 text-lg shadow-lg rounded-xl transform hover:-translate-y-0.5 transition-all duration-300"
                    >
                        {checkoutLoading ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <Crown className="w-5 h-5 mr-2" />
                                Join CBP AI Premium - $499
                            </>
                        )}
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}

export default function GoPremium() {
    return (
        <AuthGuard>
            <GoPremiumContent />
        </AuthGuard>
    );
}