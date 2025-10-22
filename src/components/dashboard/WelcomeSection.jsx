import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { DollarSign, UserCog } from "lucide-react";

export default function WelcomeSection({ user, family }) {
    const setupPercentage = family?.setup_percentage || 0;

    return (
        <Card className="relative overflow-hidden bg-gradient-to-r from-primary/5 via-white to-accent/5 border-0 shadow-brand rounded-brand-lg">
            <div className="absolute top-0 right-0 h-32 w-32 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 h-48 w-48 bg-primary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

            <CardContent className="relative p-8">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
                    <div className="space-y-4">
                        <h2 className="text-3xl font-bold text-gray-900">
                            Welcome back, {user?.first_name || "Parent"}! 👋
                        </h2>
                        
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-700">Family Profile Setup</span>
                                <span className="text-sm font-semibold text-accent">{setupPercentage}% Complete</span>
                            </div>
                            <Progress value={setupPercentage} className="h-2" />
                        </div>

                        <p className="text-gray-600">
                            {setupPercentage < 100 
                                ? "Complete your family profile to unlock personalized guidance and resources."
                                : "Your family profile is complete! Ready to explore all features."
                            }
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                        <Link to={createPageUrl("FamilyProfile")}>
                            <Button className="bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-2 shadow-lg hover:shadow-xl transition-all duration-200">
                                <UserCog className="w-4 h-4 mr-2" />
                                {setupPercentage < 100 ? "Complete Profile" : "View Profile"}
                            </Button>
                        </Link>
                        
                        <Link to={createPageUrl("Referrals")}>
                            <Button variant="outline" className="border-green-600 text-green-700 hover:bg-green-50 hover:text-green-800 font-medium px-6 py-2">
                                <DollarSign className="w-4 h-4 mr-2" />
                                Share and Earn
                            </Button>
                        </Link>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}