
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, MessageCircle, School, ExternalLink } from 'lucide-react';
import { User } from '@/api/entities';
import { CampusEngagement } from '@/api/entities';
import { Student } from '@/api/entities';
import { Skeleton } from '@/components/ui/skeleton';

export default function VillageConnections({ engagements, student }) {
    const [connections, setConnections] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadConnections = useCallback(async () => {
        setIsLoading(true);
        try {
            // Get organizations this student is involved in that are visible to village
            const visibleEngagements = engagements.filter(e => e.visibility === 'village');
            const orgNames = visibleEngagements.map(e => e.org_name);
            
            if (orgNames.length === 0) {
                setConnections([]);
                setIsLoading(false);
                return;
            }

            // Find other students in similar organizations
            // This is a simplified approach - in a real app you'd have more sophisticated matching
            const otherEngagements = await CampusEngagement.filter({
                org_name: { '$in': orgNames },
                visibility: 'village'
            });
            
            // Get unique student IDs (excluding current student)
            const otherStudentIds = [...new Set(
                otherEngagements
                    .filter(e => e.student_id !== student.id)
                    .map(e => e.student_id)
            )];

            // Get student details for connections
            if (otherStudentIds.length > 0) {
                const students = await Student.filter({ 
                    id: { '$in': otherStudentIds.slice(0, 10) } // Limit to 10 connections
                });
                
                // Match engagements with students
                const connectionsData = students.map(s => {
                    const sharedOrgs = otherEngagements
                        .filter(e => e.student_id === s.id && orgNames.includes(e.org_name))
                        .map(e => ({ name: e.org_name, role: e.role }));
                    
                    return {
                        student: s,
                        sharedOrgs: sharedOrgs
                    };
                }).filter(c => c.sharedOrgs.length > 0);

                setConnections(connectionsData);
            } else {
                setConnections([]);
            }
        } catch (error) {
            console.error("Error loading connections:", error);
            setConnections([]);
        }
        setIsLoading(false);
    }, [engagements, student]); // Added engagements and student as dependencies

    useEffect(() => {
        loadConnections();
    }, [loadConnections]); // Changed dependency to loadConnections

    if (isLoading) {
        return (
            <div className="space-y-4">
                {Array(3).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                ))}
            </div>
        );
    }

    const visibleEngagements = engagements.filter(e => e.visibility === 'village');

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold mb-2">Village Connections</h2>
                <p className="text-gray-600">
                    Connect with other families whose students share your campus organizations.
                </p>
            </div>

            {visibleEngagements.length === 0 && (
                <Card className="p-8 text-center">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Share Your Activities</h3>
                    <p className="text-gray-600">
                        Set some of your activities to "village" visibility to find families with similar interests.
                    </p>
                </Card>
            )}

            {visibleEngagements.length > 0 && connections.length === 0 && (
                <Card className="p-8 text-center">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Connections Yet</h3>
                    <p className="text-gray-600">
                        We haven't found other students in your organizations yet. Check back as more families join The Village!
                    </p>
                </Card>
            )}

            {/* Your Shared Activities */}
            {visibleEngagements.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ExternalLink className="w-5 h-5" />
                            Your Shared Activities
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-2 gap-3">
                            {visibleEngagements.map((engagement, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium">{engagement.org_name}</div>
                                        <div className="text-sm text-gray-600 capitalize">
                                            {engagement.role} • {engagement.category}
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                        Village
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Connection Cards */}
            {connections.map((connection, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                                        {connection.student.first_name?.[0]}{connection.student.last_name?.[0]}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">
                                            {connection.student.first_name} {connection.student.last_name}
                                        </h3>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <School className="w-4 h-4" />
                                            Class of {connection.student.high_school_class_year}
                                        </div>
                                    </div>
                                </div>
                                
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                                        Shared Organizations:
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {connection.sharedOrgs.map((org, orgIndex) => (
                                            <Badge key={orgIndex} variant="secondary" className="text-xs">
                                                {org.name} ({org.role})
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            
                            <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-2"
                                disabled
                            >
                                <MessageCircle className="w-4 h-4" />
                                Connect Soon
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
