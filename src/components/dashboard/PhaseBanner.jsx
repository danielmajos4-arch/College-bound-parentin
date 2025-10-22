import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap } from "lucide-react";

export default function PhaseBanner({ user }) {
    // Placeholder logic for phase calculation
    const calculatePhase = (user) => {
        if (!user) return "Getting Started";
        
        // This is placeholder logic - will be replaced with actual student data
        const currentYear = new Date().getFullYear();
        const gradYear = user.grad_year || currentYear + 4;
        const yearsToGrad = gradYear - currentYear;
        
        if (yearsToGrad > 4) return "Middle School";
        if (yearsToGrad > 0) return "High School";
        return "Transition";
    };

    const getPhaseColor = (phase) => {
        switch (phase) {
            case "Middle School":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "High School":
                return "bg-green-100 text-green-800 border-green-200";
            case "Transition":
                return "bg-purple-100 text-purple-800 border-purple-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const getPhaseDescription = (phase) => {
        switch (phase) {
            case "Middle School":
                return "Building foundations and exploring interests";
            case "High School":
                return "Focused preparation and college applications";
            case "Transition":
                return "Final preparations and decisions";
            default:
                return "Let's get started on your college journey";
        }
    };

    const phase = calculatePhase(user);
    
    return (
        <Card className="border-0 shadow-brand rounded-brand-lg bg-gradient-to-r from-gray-50 to-white">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-brand flex items-center justify-center">
                            <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="text-lg font-bold text-gray-900">Current Phase</h3>
                                <Badge className={`${getPhaseColor(phase)} font-medium`}>
                                    {phase}
                                </Badge>
                            </div>
                            <p className="text-gray-600">{getPhaseDescription(phase)}</p>
                        </div>
                    </div>
                    
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Phase-specific guidance</p>
                        <p className="text-sm font-medium text-accent">Coming soon</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}