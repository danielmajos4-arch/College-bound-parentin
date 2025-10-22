
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Users, ArrowRight, MapPin, Building } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function VillagePreview({ maxMembers = 8 }) {
    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadNewestMembers = async () => {
            try {
                // Fetch the latest users who joined
                const newestMembers = await User.list('-created_date', maxMembers);
                setMembers(newestMembers);
            } catch (error) {
                console.error("Error loading newest members for preview:", error);
            }
            setIsLoading(false);
        };

        loadNewestMembers();
    }, [maxMembers]);
    
    if (isLoading) {
        return (
            <Card className="shadow-lg border-0">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5"/>
                        🏘️ The Village
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="flex flex-col items-center gap-3 p-4">
                                <Skeleton className="h-16 w-16 rounded-full" />
                                <div className="space-y-2 text-center">
                                    <Skeleton className="h-4 w-20" />
                                    <Skeleton className="h-3 w-24" />
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-lg border-0">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-2xl">
                            <Users className="w-6 h-6"/>
                            🏘️ The Village
                        </CardTitle>
                        <p className="text-gray-600 mt-2">Connect with families on their college journey</p>
                    </div>
                    <Link to={createPageUrl("TheVillage")}>
                        <Button className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700">
                            Explore The Village
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </Link>
                </div>
            </CardHeader>
            <CardContent>
                {members.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
                        {members.map(member => (
                            <div key={member.id} className="flex flex-col items-center text-center space-y-3 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                                <div className="relative">
                                    <Avatar className="h-16 w-16">
                                        <AvatarImage src={member.profile_photo_url} />
                                        <AvatarFallback className="bg-gradient-to-r from-blue-500 to-teal-500 text-white text-lg">
                                            {member.first_name?.[0]}{member.last_name?.[0]}
                                        </AvatarFallback>
                                    </Avatar>
                                    {member.is_online && (
                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-semibold text-sm text-gray-900">{member.first_name} {member.last_name}</h4>
                                    {member.role_in_family === 'student' && (
                                        <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                                            Student
                                        </Badge>
                                    )}
                                    {member.role_in_family?.includes('parent') && (
                                        <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                                            Parent
                                        </Badge>
                                    )}
                                    {member.job_title && member.employer && (
                                        <p className="text-xs text-gray-600 flex items-center gap-1 justify-center">
                                            <Building className="w-3 h-3" />
                                            {member.job_title}
                                        </p>
                                    )}
                                    {member.location_city && member.location_state && (
                                        <p className="text-xs text-gray-500 flex items-center gap-1 justify-center">
                                            <MapPin className="w-3 h-3" />
                                            {member.location_city}, {member.location_state}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">The Village is Growing!</h3>
                        <p className="text-gray-600">Complete your profile to see other members and connect.</p>
                    </div>
                )}
                
                {members.length > 0 && (
                    <div className="text-center mt-8">
                        <Link to={createPageUrl("TheVillage")}>
                            <Button variant="outline" size="lg">
                                See All Members
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
