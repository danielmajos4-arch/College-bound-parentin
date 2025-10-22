import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, GraduationCap, MapPin, Eye, Briefcase } from 'lucide-react';
import MemberDetailModal from './MemberDetailModal';

const getMemberInitials = (member) => {
    if (!member) return 'M';
    
    if (member.full_name && typeof member.full_name === 'string' && member.full_name.trim()) {
        try {
            const parts = member.full_name
                .trim()
                .split(' ')
                .filter(p => p && typeof p === 'string' && p.length > 0);
            
            if (parts.length === 0) return 'M';
            
            const initials = parts
                .slice(0, 2)
                .map(n => {
                    if (!n || typeof n !== 'string' || n.length === 0) return '';
                    return n[0].toUpperCase();
                })
                .join('');
            
            return initials || 'M';
        } catch (error) {
            console.error('Error generating initials from full_name:', error);
        }
    }
    
    const firstName = member.first_name;
    const lastName = member.last_name;
    
    if (firstName && typeof firstName === 'string' && firstName.length > 0) {
        const firstInitial = firstName[0].toUpperCase();
        if (lastName && typeof lastName === 'string' && lastName.length > 0) {
            return firstInitial + lastName[0].toUpperCase();
        }
        return firstInitial;
    }
    
    if (member.name && typeof member.name === 'string' && member.name.length > 0) {
        try {
            const parts = member.name
                .trim()
                .split(' ')
                .filter(p => p && typeof p === 'string' && p.length > 0);
            
            if (parts.length > 0) {
                const initials = parts
                    .slice(0, 2)
                    .map(n => {
                        if (!n || typeof n !== 'string' || n.length === 0) return '';
                        return n[0].toUpperCase();
                    })
                    .join('');
                
                return initials || 'M';
            }
        } catch (error) {
            console.error('Error generating initials from name:', error);
        }
    }
    
    // For organizations
    if (member.organization_name && typeof member.organization_name === 'string' && member.organization_name.length > 0) {
        return member.organization_name[0].toUpperCase();
    }
    
    return 'M';
};

const MemberCard = ({ member, type = 'village', onViewProfile }) => {
    const initials = getMemberInitials(member);
    
    // Handle different member types
    const isCommunityPartner = type === 'community-partner';
    const displayName = isCommunityPartner 
        ? member.organization_name 
        : (member.full_name || member.name || `${member.first_name || ''} ${member.last_name || ''}`.trim() || 'Member');
    
    const imageUrl = isCommunityPartner 
        ? member.logo_url 
        : (member.avatar_url || member.photo_url || member.image);
    
    return (
        <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-start gap-4">
                    {isCommunityPartner ? (
                        <div className="w-16 h-16 rounded-lg border-2 border-gray-200 flex items-center justify-center bg-white overflow-hidden flex-shrink-0">
                            {imageUrl ? (
                                <img src={imageUrl} alt={displayName} className="w-full h-full object-contain p-2" />
                            ) : (
                                <Briefcase className="w-8 h-8 text-gray-400" />
                            )}
                        </div>
                    ) : (
                        <Avatar className="w-16 h-16">
                            <AvatarImage 
                                src={imageUrl} 
                                alt={displayName}
                            />
                            <AvatarFallback className="text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                    )}
                    
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg text-gray-900 truncate">
                            {displayName}
                        </h3>
                        
                        {type === 'village' && (
                            <>
                                {member.user_role && (
                                    <Badge variant="outline" className="mt-1">
                                        {member.user_role}
                                    </Badge>
                                )}
                                
                                {member.employer && (
                                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                                        <Building2 className="w-4 h-4" />
                                        <span className="truncate">{member.employer}</span>
                                    </div>
                                )}
                                
                                {member.undergraduate_colleges && member.undergraduate_colleges.length > 0 && (
                                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                                        <GraduationCap className="w-4 h-4" />
                                        <span className="truncate">{member.undergraduate_colleges[0]}</span>
                                    </div>
                                )}
                            </>
                        )}
                        
                        {type === 'team' && (
                            <>
                                {member.title && (
                                    <p className="text-sm text-gray-600 mt-1">{member.title}</p>
                                )}
                                {(member.city || member.state) && (
                                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                                        <MapPin className="w-4 h-4" />
                                        <span className="truncate">
                                            {member.city}{member.city && member.state && ', '}{member.state}
                                        </span>
                                    </div>
                                )}
                                {member.specialty_tags && member.specialty_tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {member.specialty_tags.slice(0, 2).map((tag, index) => (
                                            <Badge key={index} variant="secondary" className="text-xs">
                                                {tag}
                                            </Badge>
                                        ))}
                                        {member.specialty_tags.length > 2 && (
                                            <Badge variant="secondary" className="text-xs">
                                                +{member.specialty_tags.length - 2}
                                            </Badge>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                        
                        {type === 'community-partner' && (
                            <>
                                {member.mission && (
                                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{member.mission}</p>
                                )}
                                {(member.city || member.state) && (
                                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                                        <MapPin className="w-4 h-4" />
                                        <span className="truncate">
                                            {member.city}{member.city && member.state && ', '}{member.state}
                                        </span>
                                    </div>
                                )}
                                {member.specialty_tags && member.specialty_tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {member.specialty_tags.slice(0, 2).map((tag, index) => (
                                            <Badge key={index} variant="secondary" className="text-xs">
                                                {tag}
                                            </Badge>
                                        ))}
                                        {member.specialty_tags.length > 2 && (
                                            <Badge variant="secondary" className="text-xs">
                                                +{member.specialty_tags.length - 2}
                                            </Badge>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                        
                        <div className="flex gap-2 mt-3">
                            <Button
                                variant="default"
                                size="sm"
                                onClick={() => onViewProfile(member)}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Eye className="w-4 h-4 mr-1" />
                                View Profile
                            </Button>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default function MemberDisplaySection({ members = [], type = 'village', title }) {
    const [selectedMember, setSelectedMember] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleViewProfile = (member) => {
        setSelectedMember(member);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setTimeout(() => setSelectedMember(null), 300);
    };

    if (!members || members.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500">
                <p>No members to display</p>
            </div>
        );
    }
    
    return (
        <>
            <div className="space-y-4">
                {title && (
                    <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                )}
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {members.map((member, index) => (
                        <MemberCard 
                            key={member.id || member.user_id || index} 
                            member={member} 
                            type={type}
                            onViewProfile={handleViewProfile}
                        />
                    ))}
                </div>
            </div>

            <MemberDetailModal
                member={selectedMember}
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                type={type}
            />
        </>
    );
}