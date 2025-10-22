
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Target, CheckCircle, Clock, Map } from "lucide-react";

export default function NudgeList({ user, students }) {
    const initialNudges = [
        {
            id: 1,
            title: "Complete Family Profile",
            description: "Add your contact information and family details to get started",
            priority: "high",
            action: "Complete Profile",
            url: "/FamilyProfile"
        }
    ];

    let nudges = [...initialNudges];

    const createPageUrl = (pageName) => {
        switch (pageName) {
            case "ParentDashboard":
                return "/ParentDashboard";
            case "WellnessResilience":
                return "/WellnessResilience";
            case "RoadmapAgent":
                return "/RoadmapAgent";
            case "StudentIntakeForm":
                return "/StudentIntakeForm";
            default:
                console.warn(`[NudgeList] Unknown page name: "${pageName}". Returning a fallback URL.`);
                return "#";
        }
    };

    // Parent-specific nudges
    if (user?.user_role === 'Parent' && students && students.length > 0) {
        nudges.push({
            id: "parent_check_dashboard",
            title: "Check Your Student's Progress",
            description: "View their latest academic and engagement updates",
            priority: "medium",
            action: "View Dashboard",
            url: createPageUrl("ParentDashboard")
        });
    }

    // Nudge to add students if none have been added yet
    if (!students || students.length === 0) {
        nudges.push({
            id: "add_first_student",
            title: "Add Your First Student",
            description: "Create a student profile to unlock personalized college prep guidance",
            priority: "high",
            action: "Add Student",
            url: createPageUrl("StudentIntakeForm")
        });
    }

    // Nudge to generate roadmap ONLY if students exist
    if (students && students.length > 0) {
        nudges.push({
            id: "generate_roadmap_nudge",
            title: "Generate Personalized Roadmaps",
            description: `You've added ${students.length} student${students.length > 1 ? 's' : ''}! Click Roadmap AI to generate customized college prep plans.`,
            priority: "high",
            action: "Go to Roadmap AI",
            url: createPageUrl("RoadmapAgent")
        });
    }

    // Semester-based nudges for college students
    if (students && students.some(s => s.status === 'Enrolled')) {
        nudges.push({
            id: "semester_wellness_check",
            title: "Set Wellness Goals",
            description: "Start the semester with a wellness plan",
            priority: "medium",
            action: "Create Plan",
            url: createPageUrl("WellnessResilience")
        });
    }

    const getPriorityColor = (priority) => {
        switch (priority) {
            case "high":
                return "text-red-600 bg-red-100";
            case "medium":
                return "text-yellow-600 bg-yellow-100";
            case "low":
                return "text-green-600 bg-green-100";
            default:
                return "text-gray-600 bg-gray-100";
        }
    };

    const getPriorityIcon = (priority) => {
        switch (priority) {
            case "high":
                return <Target className="w-4 h-4" />;
            case "medium":
                return <Clock className="w-4 h-4" />;
            case "low":
                return <CheckCircle className="w-4 h-4" />;
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Target className="w-5 h-5" />
                    Recommended Next Steps
                </CardTitle>
                <p className="text-gray-600 text-sm">Personalized guidance based on your profile</p>
            </CardHeader>
            <CardContent className="space-y-4">
                {nudges.map((action, index) => (
                    <div key={action.id} className="p-4 border border-gray-200 rounded-brand bg-white hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <div className={`w-6 h-6 rounded-brand flex items-center justify-center ${getPriorityColor(action.priority)}`}>
                                    {getPriorityIcon(action.priority)}
                                </div>
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    {action.priority} priority
                                </span>
                            </div>
                            <span className="text-xs text-gray-400">#{index + 1}</span>
                        </div>
                        
                        <h4 className="font-semibold text-gray-900 mb-2">{action.title}</h4>
                        <p className="text-gray-600 text-sm mb-4">{action.description}</p>
                        
                        <Button 
                            size="sm" 
                            className="bg-accent hover:bg-accent-light text-white rounded-brand"
                            onClick={() => {
                                if (typeof window !== 'undefined' && window.analytics) {
                                    window.analytics.track('quick_action_click', {
                                        event_name: 'nudge_action',
                                        target: action.title.toLowerCase().replace(/ /g, '_'),
                                        timestamp: new Date().toISOString()
                                    });
                                }
                                if (action.url && typeof window !== 'undefined') {
                                    window.location.href = action.url;
                                } else {
                                    console.log("Attempted to navigate to:", action.url);
                                }
                            }}
                        >
                            {action.action}
                            <ArrowRight className="w-3 h-3 ml-2" />
                        </Button>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
