import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
    Check, 
    Star, 
    Sparkles, 
    Loader2, 
    CheckCircle2, 
    ArrowRight, 
    Lock,
    Shield,
    Users,
    Zap,
    Target,
    TrendingUp,
    Award,
    BookOpen,
    MessageSquare,
    Calendar,
    DollarSign
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const premiumFeatures = [
    {
        icon: Target,
        title: "AI-Powered Roadmap Generator",
        description: "Get a personalized, grade-by-grade action plan tailored to your student's unique goals and profile",
        color: "text-blue-600"
    },
    {
        icon: Sparkles,
        title: "Unlimited AI Assistant Access",
        description: "Ask anything, anytime about college prep, admissions, scholarships, and financial aid",
        color: "text-purple-600"
    },
    {
        icon: Users,
        title: "The Village Community",
        description: "Connect with other parents, students, and college prep experts for support and insights",
        color: "text-green-600"
    },
    {
        icon: BookOpen,
        title: "Strategic Insights Library",
        description: "Access exclusive webinars, podcasts, and expert content on college admissions strategies",
        color: "text-orange-600"
    },
    {
        icon: DollarSign,
        title: "Financial & Scholarship Tools",
        description: "AI scholarship finder, FAFSA assistance, and financial aid comparison tools",
        color: "text-emerald-600"
    },
    {
        icon: Calendar,
        title: "Exclusive Events & Webinars",
        description: "Attend premium-only workshops, Q&A sessions, and networking events",
        color: "text-indigo-600"
    },
    {
        icon: TrendingUp,
        title: "Journey & Plan Dashboard",
        description: "Track your student's progress across all 9 pillars of college prep success",
        color: "text-cyan-600"
    },
    {
        icon: Award,
        title: "Expert Coaching Access",
        description: "Get guidance from college admissions coaches, financial experts, and scholarship specialists",
        color: "text-pink-600"
    },
    {
        icon: Zap,
        title: "Priority Support",
        description: "Get faster responses and priority access to CBP AI team support",
        color: "text-yellow-600"
    }
];

export default function UpgradeToPremium() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [redirectMessage, setRedirectMessage] = useState('');

    useEffect(() => {
        loadUser();
        
        // Check for redirect message from PremiumGuard
        const message = sessionStorage.getItem('premium_redirect_message');
        const fromPage = sessionStorage.getItem('premium_redirect_from');
        
        if (message) {
            setRedirectMessage(message);
            console.log('Upgrade page: Redirected from', fromPage, 'with message:', message);
        }
    }, []);

    const loadUser = async () => {
        try {
            const currentUser = await base44.auth.me();
            setUser(currentUser);
            
            // If user is already premium, redirect to dashboard
            if (currentUser?.membership_level === 'premium') {
                console.log('User already premium, redirecting to dashboard');
                navigate(createPageUrl('Dashboard'));
            }
        } catch (error) {
            console.error('Error loading user:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpgrade = async () => {
        if (!user) {
            toast.error('Please log in to upgrade');
            await base44.auth.redirectToLogin(window.location.pathname);
            return;
        }

        setIsProcessing(true);
        
        try {
            console.log('Creating Stripe checkout session...');
            
            const response = await base44.functions.invoke('createStripeCheckoutSession', {});
            
            console.log('Checkout session response:', response);
            
            if (response.data?.sessionUrl) {
                console.log('Redirecting to Stripe checkout:', response.data.sessionUrl);
                window.location.href = response.data.sessionUrl;
            } else {
                throw new Error('No checkout URL returned');
            }
        } catch (error) {
            console.error('Error creating checkout session:', error);
            toast.error(error.message || 'Failed to start checkout');
            setIsProcessing(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
                <Loader2 className="w-12 h-12 animate-spin text-orange-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 py-12 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 px-4 py-2 rounded-full mb-4">
                        <Star className="w-4 h-4 fill-orange-800" />
                        <span className="font-semibold text-sm">Limited Time Offer</span>
                    </div>
                    
                    <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
                        Unlock Your Student's
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                            College Success
                        </span>
                    </h1>
                    
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
                        Join CBP AI Premium and get lifetime access to AI-powered college prep tools, expert guidance, and an exclusive parent community.
                    </p>

                    {redirectMessage && (
                        <Alert className="max-w-2xl mx-auto mb-8 border-orange-200 bg-orange-50">
                            <Lock className="w-4 h-4 text-orange-600" />
                            <AlertDescription className="text-orange-800">
                                {redirectMessage}
                            </AlertDescription>
                        </Alert>
                    )}
                </motion.div>

                {/* Pricing Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="max-w-2xl mx-auto mb-12 shadow-2xl border-2 border-orange-200 bg-white/95 backdrop-blur-sm">
                        <CardHeader className="text-center pb-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-t-lg">
                            <Badge className="mb-3 bg-white text-orange-600 hover:bg-white">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Best Value
                            </Badge>
                            <CardTitle className="text-3xl font-bold mb-2">Premium Membership</CardTitle>
                            <CardDescription className="text-orange-100 text-lg">
                                One-time payment • Lifetime access
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="text-center mb-8">
                                <div className="flex items-center justify-center gap-2 mb-2">
                                    <span className="text-5xl font-bold text-gray-900">$499</span>
                                    <div className="text-left">
                                        <div className="text-sm text-gray-500 line-through">$999</div>
                                        <div className="text-sm font-semibold text-green-600">Save 50%</div>
                                    </div>
                                </div>
                                <p className="text-gray-600">
                                    Then just <span className="font-bold text-orange-600">$99/year</span> to maintain access
                                </p>
                                <p className="text-sm text-gray-500 mt-2">
                                    Cancel anytime • No hidden fees • Secure payment via Stripe
                                </p>
                            </div>

                            <Button
                                onClick={handleUpgrade}
                                disabled={isProcessing}
                                className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white text-lg py-6 shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        Upgrade to Premium Now
                                        <ArrowRight className="w-5 h-5 ml-2" />
                                    </>
                                )}
                            </Button>

                            <div className="mt-6 flex items-center justify-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                    <Shield className="w-4 h-4" />
                                    <span>Secure Payment</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>Instant Access</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Features Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mb-12"
                >
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
                        Everything You Need for College Success
                    </h2>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {premiumFeatures.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * index }}
                            >
                                <Card className="h-full hover:shadow-lg transition-shadow duration-300 bg-white/80 backdrop-blur-sm">
                                    <CardContent className="p-6">
                                        <feature.icon className={`w-10 h-10 ${feature.color} mb-4`} />
                                        <h3 className="font-bold text-lg mb-2 text-gray-900">
                                            {feature.title}
                                        </h3>
                                        <p className="text-gray-600 text-sm">
                                            {feature.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Social Proof / Testimonials */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center"
                >
                    <Card className="max-w-3xl mx-auto bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                        <CardContent className="p-8">
                            <div className="flex justify-center mb-4">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                                ))}
                            </div>
                            <blockquote className="text-lg text-gray-700 italic mb-4">
                                "CBP AI Premium transformed our college prep journey. The AI roadmap and expert guidance gave us clarity and confidence. Worth every penny!"
                            </blockquote>
                            <p className="font-semibold text-gray-900">— Sarah M., Parent of Class of 2025</p>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* FAQ Section */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-16 max-w-3xl mx-auto"
                >
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
                        Frequently Asked Questions
                    </h2>
                    
                    <div className="space-y-4">
                        <Card>
                            <CardContent className="p-6">
                                <h3 className="font-bold text-lg mb-2">How does the pricing work?</h3>
                                <p className="text-gray-600">
                                    Pay $499 once for lifetime access to all premium features. After the first year, there's a $99 annual renewal to maintain access to updates and new features.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-6">
                                <h3 className="font-bold text-lg mb-2">Can I cancel anytime?</h3>
                                <p className="text-gray-600">
                                    Yes! You can cancel your renewal anytime. If you cancel, you'll retain access until your current period ends.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-6">
                                <h3 className="font-bold text-lg mb-2">Is this for multiple students?</h3>
                                <p className="text-gray-600">
                                    Yes! One premium membership covers your entire family. Add multiple student profiles and generate personalized roadmaps for each child.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-6">
                                <h3 className="font-bold text-lg mb-2">What if I need help?</h3>
                                <p className="text-gray-600">
                                    Premium members get priority support from our team. Plus, you'll have access to The Village community and expert coaching resources.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </motion.div>

                {/* Final CTA */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="text-center mt-16"
                >
                    <Button
                        onClick={handleUpgrade}
                        disabled={isProcessing}
                        size="lg"
                        className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-12 py-6 text-xl shadow-2xl hover:shadow-3xl transition-all duration-300"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                Start Your Premium Journey
                                <ArrowRight className="w-6 h-6 ml-2" />
                            </>
                        )}
                    </Button>
                    <p className="text-sm text-gray-500 mt-4">
                        Join hundreds of families already succeeding with CBP AI Premium
                    </p>
                </motion.div>
            </div>
        </div>
    );
}