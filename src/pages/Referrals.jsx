
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ReferralCode } from "@/api/entities";
import { ReferralReward } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Mail, MessageSquare, Gift, DollarSign, Clock, CheckCircle2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import AuthGuard from '../components/auth/AuthGuard';

const StatCard = ({ icon, title, value, color }) => {
    const Icon = icon;
    return (
        <Card className="border-0 shadow-lg">
            <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-lg ${color} bg-opacity-20`}>
                    <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
                </div>
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <p className="text-2xl font-bold text-gray-900">{value}</p>
                </div>
            </CardContent>
        </Card>
    );
};

export default function Referrals() {
    const [user, setUser] = useState(null);
    const [referralCode, setReferralCode] = useState(null);
    const [rewards, setRewards] = useState([]);
    const [summary, setSummary] = useState({ pending: 0, earned: 0, paid: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [payoutMethod, setPayoutMethod] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const userData = await base44.auth.me();
                setUser(userData);
                setPayoutMethod(userData.preferred_payout_method || "");

                // Fetch or create referral code
                const existingCodes = await ReferralCode.filter({ member_id: userData.id });
                if (existingCodes.length > 0) {
                    setReferralCode(existingCodes[0]);
                } else {
                    const newCode = `ref${userData.id.substring(0, 8)}`;
                    const newRefCode = await ReferralCode.create({ member_id: userData.id, code: newCode });
                    setReferralCode(newRefCode);
                }

                // Fetch rewards
                const userRewards = await ReferralReward.filter({ referrer_id: userData.id });
                setRewards(userRewards);

                // Calculate summary
                const pending = userRewards.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.amount_usd, 0);
                const earned = userRewards.filter(r => r.status === 'earned').reduce((sum, r) => sum + r.amount_usd, 0);
                const paid = userRewards.filter(r => r.status === 'paid').reduce((sum, r) => sum + r.amount_usd, 0);
                setSummary({ pending, earned, paid });

            } catch (error) {
                console.error("Failed to load referral data:", error);
            }
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const handlePayoutMethodChange = async (method) => {
        setPayoutMethod(method);
        await base44.auth.updateMe({ preferred_payout_method: method });
    };
    
    const referralLink = referralCode ? `https://collegeboundparenting.com/r/${referralCode.code}` : "";

    const copyLink = () => {
        navigator.clipboard.writeText(referralLink);
    };

    if (isLoading) {
        return (
            <AuthGuard>
                <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-32 w-full" />
                    <div className="grid md:grid-cols-3 gap-4">
                        <Skeleton className="h-24" />
                        <Skeleton className="h-24" />
                        <Skeleton className="h-24" />
                    </div>
                </div>
            </AuthGuard>
        );
    }
    
    return (
        <AuthGuard>
            <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                        <Gift className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Invite & Earn $50</h1>
                        <p className="text-gray-600">Share College Bound Parenting and get paid for every friend who subscribes.</p>
                    </div>
                </div>

                <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-50 to-purple-50">
                    <CardHeader>
                        <CardTitle>Your Unique Referral Link</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-2">
                            <Input value={referralLink} readOnly className="bg-white" />
                            <Button onClick={copyLink} size="icon"><Copy className="w-4 h-4" /></Button>
                        </div>
                        <div className="flex gap-2">
                            <a href={`mailto:?subject=Join me on College Bound Parenting&body=Hey! I'm using College Bound Parenting to plan for college and thought you'd find it helpful. Sign up using my link: ${referralLink}`} className="w-full">
                                <Button variant="outline" className="w-full"><Mail className="w-4 h-4 mr-2" /> Share via Email</Button>
                            </a>
                             <a href={`sms:?&body=Hey! I'm using College Bound Parenting and thought you'd find it helpful. Sign up here: ${referralLink}`} className="w-full">
                                <Button variant="outline" className="w-full"><MessageSquare className="w-4 h-4 mr-2" /> Share via SMS</Button>
                            </a>
                        </div>
                    </CardContent>
                </Card>

                {user?.tax_status === 'missing' && (
                     <Alert variant="destructive">
                        <AlertTitle>Action Required: Add Tax Information</AlertTitle>
                        <AlertDescription>
                            You've earned over $600 this year. Please add your W-9 tax form to continue receiving payouts.
                            <Button size="sm" className="ml-4">Add Tax Form</Button>
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid md:grid-cols-3 gap-6">
                    <StatCard icon={Clock} title="Pending" value={`$${summary.pending}`} color="bg-yellow-500" />
                    <StatCard icon={DollarSign} title="Earned" value={`$${summary.earned}`} color="bg-green-500" />
                    <StatCard icon={CheckCircle2} title="Paid Out" value={`$${summary.paid}`} color="bg-blue-500" />
                </div>

                <Card className="border-0 shadow-lg">
                    <CardHeader>
                        <CardTitle>Payout Settings</CardTitle>
                        <CardDescription>Choose how you'd like to receive your rewards. Payouts are processed for all earned rewards automatically.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="max-w-xs">
                            <Select value={payoutMethod} onValueChange={handlePayoutMethodChange}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select payout method" />
                                <  /SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="stripe">Stripe (Bank Transfer)</SelectItem>
                                    <SelectItem value="paypal">PayPal</SelectItem>
                                </SelectContent>
                            </Select>
                            {payoutMethod === "stripe" && <p className="text-sm text-gray-500 mt-2">Payouts will be sent to your connected Stripe account.</p>}
                            {payoutMethod === "paypal" && <p className="text-sm text-gray-500 mt-2">Payouts will be sent to your PayPal email on file.</p>}
                        </div>
                    </CardContent>
                </Card>
                
                <p className="text-xs text-center text-gray-500">
                    By participating, you agree to the <a href="#" className="underline">Referral Program Terms and Rules</a>. 
                    A reward is considered successful after the referred member completes 30 days of a paid subscription.
                </p>
            </div>
        </AuthGuard>
    );
}
