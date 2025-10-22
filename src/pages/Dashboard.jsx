import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from 'react-router-dom';
import { User } from "@/api/entities";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import WelcomeCard from "../components/dashboard/WelcomeCard";
import PlatformAssistantWidget from "../components/dashboard/AssistantWidget";
import DashboardVideoPlayer from "../components/dashboard/DashboardVideoPlayer";
import PremiumDashboardVideoPlayer from "../components/dashboard/PremiumDashboardVideoPlayer";
import QuickActions from "../components/dashboard/QuickActions";
import EventsWidget from "../components/dashboard/EventsWidget";
import AdBannerWidget from "../components/dashboard/AdBannerWidget";
import FeaturedStrategicInsightsWidget from "../components/dashboard/FeaturedStrategicInsightsWidget";
import RoadmapWidget from "../components/dashboard/RoadmapWidget";
import FeaturedCommunityMembersWidget from "../components/dashboard/FeaturedCommunityMembersWidget";
import FeaturedScholarshipsWidget from "../components/dashboard/FeaturedScholarshipsWidget";
import AuthGuard from "../components/auth/AuthGuard";

function DashboardContent() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadUser = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const userData = await User.me();
            setUser(userData);
            console.log('Dashboard: User loaded', { userId: userData.id });
        } catch (error) {
            console.error("Error loading user data:", error);
            setError(error.message || 'Failed to load user data');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleStudentChange = useCallback((student) => {
        console.log('Dashboard: Selected student changed:', student);
        setSelectedStudent(student);
    }, []);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen p-4">
                <Card className="max-w-md">
                    <CardContent className="p-6">
                        <div className="text-center">
                            <h2 className="text-xl font-bold mb-2">Unable to Load Dashboard</h2>
                            <p className="text-gray-600 mb-4">{error}</p>
                            <Button onClick={() => window.location.reload()}>
                                Refresh Page
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen gradient-bg p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <WelcomeCard user={user} onStudentChange={handleStudentChange} />
                <PlatformAssistantWidget />
                <DashboardVideoPlayer />
                <PremiumDashboardVideoPlayer />
                <QuickActions user={user} student={selectedStudent} />

                <div className="grid lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-8">
                        <RoadmapWidget student={selectedStudent} />
                        <FeaturedStrategicInsightsWidget />
                        <AdBannerWidget />
                        <FeaturedScholarshipsWidget />
                    </div>
                    <div className="space-y-8">
                        <EventsWidget />
                        <FeaturedCommunityMembersWidget user={user} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Dashboard() {
    return (
        <AuthGuard>
            <DashboardContent />
        </AuthGuard>
    );
}