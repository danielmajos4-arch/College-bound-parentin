import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
    Users,
    UserCog,
    ShieldCheck,
    FileText,
    Calendar,
    Video,
    Headphones,
    Heart,
    FileSpreadsheet,
    Award,
    BookOpen,
    DollarSign,
    TrendingUp,
    CheckCircle2,
} from 'lucide-react';

export default function AdminDashboard() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await base44.auth.me();
                if (currentUser.role !== 'admin') {
                    window.location.href = createPageUrl('Dashboard');
                    return;
                }
                setUser(currentUser);
            } catch (error) {
                console.error('Error loading user:', error);
                window.location.href = createPageUrl('Dashboard');
            }
            setIsLoading(false);
        };
        loadUser();
    }, []);

    const adminSections = [
        {
            title: 'User & Family Management',
            icon: Users,
            links: [
                { name: 'Manage Users & Families', url: createPageUrl('UserAndFamilyManagement'), icon: UserCog },
                { name: 'Role Manager', url: createPageUrl('RoleManager'), icon: ShieldCheck },
            ]
        },
        {
            title: 'Content Management',
            icon: FileText,
            links: [
                { name: 'Manage Events', url: createPageUrl('ManageEvents'), icon: Calendar },
                { name: 'Manage Videos', url: createPageUrl('ManageVideos'), icon: Video },
                { name: 'Manage Pillar Videos', url: createPageUrl('ManagePillarVideos'), icon: Video },
                { name: 'Manage Strategic Insights', url: createPageUrl('ManageStrategicInsights'), icon: Headphones },
                { name: 'Manage Testimonials', url: createPageUrl('ManageTestimonials'), icon: Heart },
            ]
        },
        {
            title: 'Data Management',
            icon: FileSpreadsheet,
            links: [
                { name: 'Manage Scholarships', url: createPageUrl('ManageScholarships'), icon: Award },
                { name: 'Manage Resources', url: createPageUrl('ManageResources'), icon: BookOpen },
                { name: 'Manage College Costs', url: createPageUrl('ManageCollegeCosts'), icon: DollarSign },
                { name: 'Bulk Import', url: createPageUrl('BulkImport'), icon: FileSpreadsheet },
            ]
        },
        {
            title: 'Analytics & Reports',
            icon: TrendingUp,
            links: [
                { name: 'User Engagement', url: createPageUrl('Dashboard'), icon: TrendingUp },
                { name: 'Content Performance', url: createPageUrl('Dashboard'), icon: TrendingUp },
            ]
        },
    ];

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-screen">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid md:grid-cols-2 gap-6">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-64 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen gradient-bg p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
                    <p className="text-gray-600">Manage content, users, and system settings</p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {adminSections.map((section, idx) => {
                        const SectionIcon = section.icon;
                        return (
                            <Card key={idx} className="border-0 shadow-lg hover:shadow-xl transition-shadow h-full">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <SectionIcon className="w-5 h-5 text-indigo-600" />
                                        {section.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {section.links.map((link, linkIdx) => {
                                        const LinkIcon = link.icon;
                                        return (
                                            <Link key={linkIdx} to={link.url}>
                                                <Button 
                                                    variant="ghost" 
                                                    className="w-full justify-start hover:bg-indigo-50"
                                                >
                                                    <LinkIcon className="w-4 h-4 mr-2" />
                                                    {link.name}
                                                </Button>
                                            </Link>
                                        );
                                    })}
                                </CardContent>
                            </Card>
                        );
                    })}

                    <Link to={createPageUrl('AdminSeed')}>
                        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-purple-600" />
                                    QA Student Seeding
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-600">Create test students for roadmap QA</p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link to={createPageUrl('RoadmapQA')}>
                        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                    Roadmap QA
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-600">Validate roadmap generation quality</p>
                            </CardContent>
                        </Card>
                    </Link>
                </div>
            </div>
        </div>
    );
}