

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Home,
  GraduationCap,
  Users,
  BookOpen,
  DollarSign,
  Award,
  Briefcase,
  Map,
  CalendarClock,
  Headphones,
  Shield,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Target,
  Heart,
  Sparkles,
  Search,
  FileText,
  FolderKanban,
  Star,
  Crown
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// CONFIGURATION FLAG - Toggle to control sidebar visibility on landing page
// ============================================================================
const HIDE_SIDEBAR_ON_LANDING = true; // Set to false to show sidebar on landing page
// ============================================================================

const getNavigationStructure = (user) => {
    if (!user) return [];
    
    const isPremium = user.membership_level === 'premium' || user.role === 'admin';
    
    // Non-premium users get limited menu
    if (!isPremium) {
        return [
            {
                groupTitle: "Getting Started",
                isSpecialSection: true,
                theme: 'orange',
                items: [
                    { title: "Welcome", url: createPageUrl("Welcome"), icon: Heart },
                    { title: "9 Pillars", url: createPageUrl("Pillars"), icon: GraduationCap },
                    { title: "Tour CBP AI", url: createPageUrl("TourCBPAI"), icon: Sparkles },
                ],
            },
            {
                groupTitle: "Get Full Access",
                theme: 'amber',
                items: [
                    { title: "Go Premium", url: createPageUrl("GoPremium"), icon: Star },
                ],
            },
        ];
    }
    
    // Premium users get full menu (without Go Premium, but with Premium Features)
    const baseStructure = [
        {
            groupTitle: "Getting Started",
            isSpecialSection: true,
            theme: 'orange',
            items: [
                { title: "Welcome", url: createPageUrl("Welcome"), icon: Heart },
                { title: "9 Pillars", url: createPageUrl("Pillars"), icon: GraduationCap },
                { title: "Tour CBP AI", url: createPageUrl("TourCBPAI"), icon: Sparkles },
            ],
        },
        {
            groupTitle: "Dashboard",
            theme: 'blue',
            items: [
                { title: "Dashboard", url: createPageUrl("Dashboard"), icon: Home },
                { title: "Share & Earn", url: createPageUrl("Referrals"), icon: DollarSign },
                { title: "Upcoming Events", url: createPageUrl("UpcomingEvents"), icon: CalendarClock },
                { title: "Strategic Insights", url: createPageUrl("StrategicInsights"), icon: Headphones },
                { title: "The Village", url: createPageUrl("CommunityPage"), icon: Users },
            ],
        },
        {
            groupTitle: "Student Success",
            isSpecialSection: true,
            theme: 'indigo',
            items: [
                {
                    title: "Start with End",
                    icon: Target,
                    url: createPageUrl("StartWithEnd"),
                },
                {
                    title: "Get Organized",
                    icon: FolderKanban,
                    url: createPageUrl("GetOrganized"),
                },
                {
                    title: "Journey & Plan",
                    icon: Map,
                    url: createPageUrl("ParentDashboard"),
                },
            ],
        },
        {
            groupTitle: "Financial Academy",
            theme: 'amber',
            items: [
                { title: "Financial Strategy", url: createPageUrl("FinancialStrategy"), icon: DollarSign },
                { title: "FAFSA Assistance", url: createPageUrl("FAFSAAssistance"), icon: FileText },
            ],
        },
        {
            groupTitle: "Scholarship Academy",
            theme: 'emerald',
            items: [
                { title: "Scholarship Coaching", url: createPageUrl("ScholarshipCoaching"), icon: Award },
                { title: "Scholarship Search", url: createPageUrl("ScholarshipSearch"), icon: Search },
                { title: "Scholarships AI", url: createPageUrl("ScholarshipAIFinder"), icon: Target },
            ],
        },
        {
            groupTitle: "Resources",
            theme: 'cyan',
            items: [
                { title: "My Toolbox", url: createPageUrl("MyToolbox"), icon: Briefcase },
            ],
        },
    ];

    if (user.role === 'admin') {
        baseStructure.push({
            groupTitle: "Admin Tools",
            theme: 'slate',
            items: [
                { title: "Admin Dashboard", url: createPageUrl("AdminDashboard"), icon: Shield },
                { title: "Manage Premium Users", url: createPageUrl("ManagePremiumUsers"), icon: Crown },
            ],
        });
    }

    return baseStructure;
};

export default function Layout({ children, currentPageName }) {
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [expandedGroups, setExpandedGroups] = useState({});

    // ========================================================================
    // LANDING PAGE DETECTION - Check if current path is the landing page
    // ========================================================================
    const isLandingPage = HIDE_SIDEBAR_ON_LANDING && (
        location.pathname === '/' || 
        location.pathname === '/home' || 
        location.pathname === '/index.html' ||
        location.pathname === '/Home'
    );
    // ========================================================================

    useEffect(() => {
        loadUser();
    }, []);

    // Log sidebar visibility for debugging
    useEffect(() => {
        console.log('[Layout] Current path:', location.pathname);
        console.log('[Layout] Is landing page:', isLandingPage);
        console.log('[Layout] Sidebar hidden:', isLandingPage);
    }, [location.pathname, isLandingPage]);

    const loadUser = async () => {
        try {
            const userData = await base44.auth.me();
            setUser(userData);
        } catch (error) {
            console.error('Error loading user:', error);
        }
    };

    const toggleGroup = (groupTitle) => {
        setExpandedGroups(prev => ({
            ...prev,
            [groupTitle]: !prev[groupTitle]
        }));
    };

    const navigationStructure = getNavigationStructure(user);

    const themeColors = {
        orange: 'from-orange-500 to-red-500',
        blue: 'from-blue-500 to-indigo-500',
        indigo: 'from-indigo-500 to-purple-500',
        amber: 'from-amber-500 to-yellow-500',
        emerald: 'from-emerald-500 to-teal-500',
        cyan: 'from-cyan-500 to-blue-500',
        slate: 'from-slate-500 to-gray-500'
    };

    const isPremium = user?.membership_level === 'premium' || user?.role === 'admin';

    const SidebarContent = () => (
        <div className={cn(
            "flex flex-col h-full bg-gradient-to-b from-white to-gray-50",
            isPremium && "border-r-2 border-amber-200"
        )}>
            <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
                        <GraduationCap className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        CBP AI
                    </h1>
                </div>
                {user && (
                    <div className={cn(
                        "mt-3 p-3 rounded-xl border",
                        isPremium 
                            ? "bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200" 
                            : "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100"
                    )}>
                        <p className="text-xs text-gray-500 mb-1">Welcome back</p>
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-gray-900 truncate flex-1">
                                {user.full_name || user.email}
                            </p>
                            {isPremium && (
                                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm flex-shrink-0">
                                    <Crown className="w-3 h-3" />
                                    <span className="text-xs font-semibold">Premium</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <ScrollArea className="flex-1 px-3 py-4 scrollbar-thin">
                <nav className="space-y-2">
                    {navigationStructure.map((group) => {
                        const isExpanded = expandedGroups[group.groupTitle] !== false;
                        const gradientClass = themeColors[group.theme] || themeColors.blue;

                        return (
                            <div key={group.groupTitle} className="space-y-1">
                                <button
                                    onClick={() => toggleGroup(group.groupTitle)}
                                    className={cn(
                                        "w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200",
                                        `bg-gradient-to-r ${gradientClass} text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5`
                                    )}
                                >
                                    <span>{group.groupTitle}</span>
                                    <div className={cn(
                                        "transition-transform duration-200",
                                        isExpanded ? "rotate-180" : ""
                                    )}>
                                        <ChevronDown className="h-4 w-4" />
                                    </div>
                                </button>

                                {isExpanded && (
                                    <div className="ml-2 space-y-1 mt-2">
                                        {group.items.map((item) => {
                                            const Icon = item.icon;
                                            const isActive = location.pathname === item.url;

                                            return (
                                                <Link
                                                    key={item.title}
                                                    to={item.url}
                                                    onClick={() => setIsSidebarOpen(false)}
                                                    className={cn(
                                                        "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200",
                                                        isActive
                                                            ? "bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 font-semibold shadow-sm"
                                                            : "text-gray-700 hover:bg-gray-100 hover:translate-x-1"
                                                    )}
                                                >
                                                    {Icon && (
                                                        <div className={cn(
                                                            "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all",
                                                            isActive ? "bg-blue-200" : "bg-gray-100"
                                                        )}>
                                                            <Icon className="h-4 w-4" />
                                                        </div>
                                                    )}
                                                    <span className="truncate">{item.title}</span>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>
            </ScrollArea>

            <div className="p-4 border-t border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
                <Button
                    variant="outline"
                    className="w-full rounded-xl font-medium hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-200"
                    onClick={() => base44.auth.logout()}
                >
                    Sign Out
                </Button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Mobile sidebar overlay - hidden on landing page */}
            {!isLandingPage && isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar - conditionally rendered based on landing page detection */}
            {!isLandingPage && (
                <aside
                    id="left-sidebar"
                    className={cn(
                        "fixed inset-y-0 left-0 z-50 w-72 bg-white/95 backdrop-blur-md border-r border-gray-200/50 shadow-2xl transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-0",
                        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                    aria-hidden={isLandingPage}
                >
                    <SidebarContent />
                </aside>
            )}

            {/* Main content - full width on landing page */}
            <div className={cn(
                "flex-1 flex flex-col overflow-hidden",
                isLandingPage && "w-full"
            )}>
                {/* Mobile header - hidden on landing page */}
                {!isLandingPage && (
                    <header className="lg:hidden bg-white/95 backdrop-blur-md border-b border-gray-200/50 px-4 py-3 flex items-center justify-between shadow-sm">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsSidebarOpen(true)}
                            className="hover:bg-blue-50 rounded-xl transition-colors"
                        >
                            <Menu className="h-6 w-6" />
                        </Button>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                                <GraduationCap className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">CBP AI</h1>
                            {isPremium && (
                                <Crown className="w-4 h-4 text-amber-500" />
                            )}
                        </div>
                        <div className="w-10" />
                    </header>
                )}

                {/* Page content */}
                <main className={cn(
                    "flex-1 overflow-auto scrollbar-thin",
                    isLandingPage && "w-full"
                )}>
                    {children}
                </main>
            </div>
        </div>
    );
}

