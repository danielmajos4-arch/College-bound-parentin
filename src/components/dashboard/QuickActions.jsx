
import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Users,
  UserPlus,
  Map,
  Sparkles } from
'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ActionCard = ({ icon, title, subtext, href, color, step }) =>
<Link
  to={href}
  className="block group">

        <Card className="h-full shadow-brand border-0 rounded-brand-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <CardContent className="p-6 flex flex-col items-center text-center">
                <div className={`mb-4 w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br ${color}`}>
                    {icon}
                </div>
                <h3 className="font-bold text-gray-900 text-md mb-1">{title}</h3>
                <p className="text-sm text-gray-600 mb-3">{subtext}</p>
                <Badge variant="outline" className="text-xs font-semibold">
                    Step {step}
                </Badge>
            </CardContent>
        </Card>
    </Link>;


const getActions = (user, student) => {
  // Debug logging
  console.log("QuickActions - user:", user);
  console.log("QuickActions - student:", student);
  console.log("QuickActions - user.user_role:", user?.user_role);

  if (!user) {
    console.log("QuickActions - No user found");
    return [];
  }

  // Define the core actions
  const actions = [
  {
    id: 'create_parent_profile',
    title: "Create Parent Profile",
    subtext: "Update contact info, preferences & parent details.",
    href: createPageUrl("FamilyProfile"),
    icon: <Users className="w-6 h-6 text-white" />,
    color: "from-slate-500 to-gray-600",
    step: 1,
    visible: true
  },
  {
    id: 'add_student',
    title: "Add Student Profile",
    subtext: "Create profile to generate roadmap.",
    href: createPageUrl("StudentIntakeForm"),
    icon: <UserPlus className="w-6 h-6 text-white" />,
    color: "from-emerald-500 to-teal-400",
    step: 2,
    visible: true
  },
  {
    id: 'roadmap_ai',
    title: "Roadmap AI",
    subtext: "Generate personalized student success plan.",
    href: createPageUrl("RoadmapAgent"),
    icon: <Map className="w-6 h-6 text-white" />,
    color: "from-blue-500 to-cyan-400",
    step: 3,
    visible: true
  }];


  console.log("QuickActions - final actions:", actions);
  return actions.filter((action) => action.visible);
};

export default function QuickActions({ user, student }) {
  const actions = getActions(user, student);

  // Always render the component, even if empty, so we can debug
  return (
    <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="w-5 h-5 text-orange-500" />
                    Premium Member Onboarding Checklist
                    <span className="text-sm text-gray-500">({actions.length} actions)</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                {actions.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">
                            No actions available.
                            {!user && " (No user data)"}
                            {user && ` (Role: ${user.user_role || 'unknown'})`}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {actions.map((action) => (
                            <ActionCard
                                key={action.id}
                                icon={action.icon}
                                title={action.title}
                                subtext={action.subtext}
                                href={action.href}
                                color={action.color}
                                step={action.step}
                            />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
