import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { CBPTeamMember } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Award, Heart, Linkedin, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const TeamMemberCard = ({ member, icon: Icon, color }) => {
    const getConnectUrl = (m) => m.connection_type === 'email' ? `mailto:${m.linkedin}` : m.linkedin;
    
    return (
        <div className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-all">
            <div className="flex items-start gap-3">
                <div className="relative">
                    <img 
                        src={member.image || 'https://via.placeholder.com/48'} 
                        alt={member.name || 'Team member'}
                        className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${color} rounded-full flex items-center justify-center`}>
                        <Icon className="w-3 h-3 text-white" />
                    </div>
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm truncate">{member.name || 'Team Member'}</h4>
                    <p className="text-xs text-gray-600 truncate">{member.title || ''}</p>
                    {member.linkedin && (
                        <a 
                            href={getConnectUrl(member)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-2"
                        >
                            <Linkedin className="w-3 h-3" />
                            Connect
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
};

const VillageMemberCard = ({ member }) => {
    const getMemberInitials = () => {
        if (!member || !member.full_name) return 'U';
        
        try {
            const name = String(member.full_name || '').trim();
            if (!name) return 'U';
            
            const parts = name.split(' ').filter(p => p && p.length > 0);
            if (parts.length === 0) return 'U';
            
            const initials = parts
                .slice(0, 2)
                .map(n => n && n.length > 0 ? n[0].toUpperCase() : '')
                .filter(i => i)
                .join('');
            
            return initials || 'U';
        } catch (error) {
            console.error('Error generating initials:', error);
            return 'U';
        }
    };

    return (
        <div className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-all">
            <div className="flex items-start gap-3">
                <Avatar className="w-12 h-12">
                    <AvatarImage src={member?.avatar_url} alt={member?.full_name || 'Member'} />
                    <AvatarFallback className="text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                        {getMemberInitials()}
                    </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm truncate">{member?.full_name || 'Village Member'}</h4>
                    <p className="text-xs text-gray-600 truncate">{member?.user_role || 'Member'}</p>
                    {member?.location && (
                        <p className="text-xs text-gray-500 truncate mt-1">{member.location}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default function FeaturedCommunityMembersWidget({ user }) {
    const [teamMembers, setTeamMembers] = useState([]);
    const [villageMembers, setVillageMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadCommunityMembers();
    }, [user?.id, user?.family_id]);

    const loadCommunityMembers = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Load team members directly
            const allTeamMembers = await CBPTeamMember.filter({ status: 'active' }, 'order', 50);
            setTeamMembers(allTeamMembers || []);

            // Load village members if user has family_id
            if (user?.family_id) {
                try {
                    const users = await User.list();
                    const visible = users.filter(u => 
                        u.id !== user.id && 
                        u.open_to_connect !== false &&
                        u.family_id !== user.family_id
                    );
                    setVillageMembers(visible.slice(0, 4));
                } catch (error) {
                    console.error('Error loading village members:', error);
                    setVillageMembers([]);
                }
            }
        } catch (err) {
            console.error('Error loading community members:', err);
            setError('Unable to load community members at this time.');
        }

        setIsLoading(false);
    };

    const getByCategory = (categories) => {
        if (!Array.isArray(categories)) {
            categories = [categories];
        }
        return teamMembers.filter(member => 
            categories.includes(member.team_category)
        );
    };

    const featuredExperts = getByCategory(['College Prep Expert']).slice(0, 2);
    const featuredMoms = getByCategory(['CBP Mom']).slice(0, 2);

    if (isLoading) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-purple-600" />
                        The Village
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-purple-600" />
                            The Village
                        </CardTitle>
                        <Link to={createPageUrl('CommunityPage')}>
                            <Button variant="ghost" size="sm" className="text-purple-600">
                                Explore All
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-4 text-sm text-gray-500">
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                        <p>{error}</p>
                    </div>
                    <Link to={createPageUrl('CommunityPage')}>
                        <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 mt-4">
                            <Users className="w-4 h-4 mr-2" />
                            Explore The Village
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-purple-600" />
                        The Village
                    </CardTitle>
                    <Link to={createPageUrl('CommunityPage')}>
                        <Button variant="ghost" size="sm" className="text-purple-600">
                            Explore All
                            <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {featuredExperts.length > 0 && (
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Award className="w-4 h-4 text-blue-600" />
                            <h4 className="font-semibold text-gray-900 text-sm">College Prep Experts</h4>
                        </div>
                        <div className="space-y-2">
                            {featuredExperts.map(expert => (
                                <TeamMemberCard 
                                    key={expert.id} 
                                    member={expert} 
                                    icon={Award}
                                    color="bg-blue-500"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {featuredMoms.length > 0 && (
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Heart className="w-4 h-4 text-pink-600" />
                            <h4 className="font-semibold text-gray-900 text-sm">CBP Moms</h4>
                        </div>
                        <div className="space-y-2">
                            {featuredMoms.map(mom => (
                                <TeamMemberCard 
                                    key={mom.id} 
                                    member={mom} 
                                    icon={Heart}
                                    color="bg-pink-500"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {villageMembers.length > 0 && (
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Users className="w-4 h-4 text-purple-600" />
                            <h4 className="font-semibold text-gray-900 text-sm">Community Members</h4>
                        </div>
                        <div className="space-y-2">
                            {villageMembers.map(member => (
                                <VillageMemberCard key={member.id} member={member} />
                            ))}
                        </div>
                    </div>
                )}

                <Link to={createPageUrl('CommunityPage')}>
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600">
                        <Users className="w-4 h-4 mr-2" />
                        Explore The Village
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
}