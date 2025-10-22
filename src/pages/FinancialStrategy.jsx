
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, Award, TrendingUp, DollarSign } from "lucide-react";
import { User } from "@/api/entities";
import AuthGuard from '../components/auth/AuthGuard'; // Changed import from PremiumGuard to AuthGuard

import CostCalculatorTab from "../components/financial-academy/CostCalculatorTab";
import AidComparatorContent from "../components/aid-comparator/AidComparatorContent";
import FinancialHealthContent from "../components/financial/FinancialHealthContent";

// Renamed the original component to FinancialStrategyContent to be wrapped by PremiumGuard
function FinancialStrategyContent() {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState("calculator");

    React.useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await User.me();
                setUser(userData);
            } catch (error) {
                console.error("Error loading user:", error);
                // Handle cases where user might not be authenticated, though AuthGuard should cover this.
                // For now, assuming authenticated user when this component renders.
            }
        };
        loadUser();
    }, []);
    
    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-blue-500 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Financial Strategy</h1>
                    <p className="text-gray-600">Calculate costs, compare aid packages, and monitor your financial health.</p>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="calculator"><Calculator className="w-4 h-4 mr-2" />Cost Calculator</TabsTrigger>
                    <TabsTrigger value="aid-comparator"><Award className="w-4 h-4 mr-2" />Aid Comparator</TabsTrigger>
                    <TabsTrigger value="financial-health"><TrendingUp className="w-4 h-4 mr-2" />Financial Health</TabsTrigger>
                </TabsList>
                <TabsContent value="calculator" className="mt-6">
                    <CostCalculatorTab user={user} />
                </TabsContent>
                <TabsContent value="aid-comparator" className="mt-6">
                    <AidComparatorContent user={user} />
                </TabsContent>
                <TabsContent value="financial-health" className="mt-6">
                    <FinancialHealthContent user={user} />
                </TabsContent>
            </Tabs>
        </div>
    );
}

// The default export now wraps FinancialStrategyContent with AuthGuard, removing PremiumGuard
export default function FinancialStrategy() {
    return (
        <AuthGuard>
            <FinancialStrategyContent />
        </AuthGuard>
    );
}
