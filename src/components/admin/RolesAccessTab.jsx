import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    ShieldCheck,
    UserCog,
    GraduationCap,
    Shield,
    CheckCircle2,
} from 'lucide-react';

export default function RolesAccessTab({ onOpenRoleAssignment }) {
    const roles = [
        {
            name: 'Admin',
            icon: Shield,
            color: 'bg-red-100 text-red-800',
            description: 'Full access to all admin pages, CRUD operations on users/families, and role assignment capabilities.',
            permissions: [
                'View and edit all users',
                'Manage families and students',
                'Access admin dashboard and all tools',
                'Generate roadmaps for any student',
                'Manage content (events, scholarships, resources)',
                'Run data consistency checks',
                'Assign and modify user roles',
            ]
        },
        {
            name: 'Parent',
            icon: UserCog,
            color: 'bg-blue-100 text-blue-800',
            description: 'Manage own profile, linked students, and access member resources.',
            permissions: [
                'View and edit own profile',
                'Manage linked students',
                'Access premium member features',
                'View community resources',
                'Participate in The Village',
                'Generate roadmaps for own students',
                'Track student progress',
            ]
        },
        {
            name: 'Student',
            icon: GraduationCap,
            color: 'bg-green-100 text-green-800',
            description: 'Manage own profile and access student-specific resources.',
            permissions: [
                'View and edit own profile',
                'Access student resources',
                'View personal roadmap',
                'Track own progress',
                'Access scholarship finder',
                'View assigned tasks',
            ]
        },
    ];

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5" />
                            Roles & Permissions
                        </CardTitle>
                        <Button variant="outline" onClick={onOpenRoleAssignment}>
                            <UserCog className="w-4 h-4 mr-2" />
                            Open Role Assignment
                        </Button>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                        System roles define what users can access and modify. To assign roles, use the "Edit User" panel in the All Users tab.
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        {roles.map((role) => {
                            const Icon = role.icon;
                            return (
                                <div key={role.name} className="border rounded-lg p-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <Icon className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-lg font-semibold">{role.name}</h3>
                                                <Badge className={role.color}>{role.name}</Badge>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-4">{role.description}</p>
                                            
                                            <div className="space-y-2">
                                                <h4 className="text-sm font-semibold text-gray-700">Permissions:</h4>
                                                <ul className="space-y-1">
                                                    {role.permissions.map((permission, idx) => (
                                                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                                                            <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                                            <span>{permission}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Role Assignment</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                        To assign or change a user's role:
                    </p>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                        <li>Navigate to the <strong>All Users</strong> tab</li>
                        <li>Find the user you want to modify</li>
                        <li>Click the <strong>Edit</strong> (pencil) icon in their row</li>
                        <li>Select the desired role from the dropdown</li>
                        <li>Save your changes</li>
                    </ol>
                    
                    <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <div className="flex gap-3">
                            <Shield className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="font-semibold text-amber-900 text-sm">Important Security Note</p>
                                <p className="text-sm text-amber-800 mt-1">
                                    The system prevents removing the last Admin user. Always ensure there's at least one Admin 
                                    account before demoting another Admin to a different role.
                                </p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}