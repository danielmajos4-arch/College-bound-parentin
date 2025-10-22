
import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
    Linkedin, 
    Mail, 
    Building2, 
    GraduationCap, 
    MapPin, 
    Award,
    Globe,
    Briefcase,
    Phone,
    MessageSquare,
    MessageCircle
} from 'lucide-react';

const getMemberInitials = (member) => {
    if (!member) return 'M';
    
    const fullName = member.full_name || member.name;
    
    if (fullName && typeof fullName === 'string' && fullName.trim()) {
        try {
            const parts = fullName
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
            console.error('Error generating initials:', error);
        }
    }
    
    return 'M';
};

export default function MemberDetailModal({ member, isOpen, onClose, type = 'village' }) {
    if (!member) return null;

    const initials = getMemberInitials(member);
    
    // Determine member type
    const isTeamMember = type === 'team';
    const isVillageMember = type === 'village';
    const isCommunityPartner = type === 'community-partner';
    
    const displayName = isCommunityPartner 
        ? member.organization_name 
        : (member.full_name || member.name || `${member.first_name || ''} ${member.last_name || ''}`.trim() || 'Member');
    
    const imageUrl = isCommunityPartner 
        ? member.logo_url 
        : (member.avatar_url || member.photo_url || member.image);
    
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="px-8 pt-8">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-6 flex-1">
                            {isCommunityPartner ? (
                                <div className="w-24 h-24 rounded-xl border-4 border-blue-100 shadow-lg flex items-center justify-center bg-white overflow-hidden flex-shrink-0">
                                    {imageUrl ? (
                                        <img src={imageUrl} alt={displayName} className="w-full h-full object-contain p-3" />
                                    ) : (
                                        <Briefcase className="w-12 h-12 text-gray-400" />
                                    )}
                                </div>
                            ) : (
                                <Avatar className="w-24 h-24 border-4 border-blue-100 shadow-lg">
                                    <AvatarImage 
                                        src={imageUrl} 
                                        alt={displayName}
                                    />
                                    <AvatarFallback className="text-3xl font-semibold bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                            )}
                            
                            <div className="flex-1">
                                <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
                                    {displayName}
                                </DialogTitle>
                                <DialogDescription className="text-lg mb-3">
                                    {isCommunityPartner 
                                        ? (member.contact_name || 'Community Partner') 
                                        : (isTeamMember ? member.title : member.user_role || 'Member')}
                                </DialogDescription>
                                
                                {/* Category Badge for Team Members */}
                                {isTeamMember && member.team_category && (
                                    <Badge className="bg-blue-100 text-blue-800 text-sm px-3 py-1">
                                        {member.team_category}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <Separator className="my-6" />

                <div className="space-y-8 px-8 pb-8">
                    {/* COMMUNITY PARTNER SPECIFIC FIELDS */}
                    {isCommunityPartner && (
                        <>
                            {/* Mission */}
                            {member.mission && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Award className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">Mission</h3>
                                        <p className="text-gray-700 whitespace-pre-wrap text-base leading-relaxed">
                                            {member.mission}
                                        </p>
                                    </div>
                                </div>
                            )}
                            
                            {/* Address */}
                            {member.address && (
                                <div className="flex items-start gap-6 pl-6">
                                    <MapPin className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">Address</h3>
                                        <p className="text-gray-700 text-base">{member.address}</p>
                                        {(member.city || member.state) && (
                                            <p className="text-gray-700 text-base">
                                                {member.city}{member.city && member.state && ', '}{member.state}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                            
                            {/* Specialties */}
                            {member.specialty_tags && member.specialty_tags.length > 0 && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Award className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-lg">Services & Specialties</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {member.specialty_tags.map((tag, index) => (
                                                <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-700 px-3 py-1 text-sm">
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* VILLAGE MEMBER SPECIFIC FIELDS */}
                    {isVillageMember && (
                        <>
                            {/* Employer */}
                            {member.employer && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Building2 className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">Employer</h3>
                                        <p className="text-gray-700 text-base">{member.employer}</p>
                                    </div>
                                </div>
                            )}

                            {/* Location */}
                            {(member.city || member.state || member.location_city || member.location_state) && (
                                <div className="flex items-start gap-6 pl-6">
                                    <MapPin className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">Location</h3>
                                        <p className="text-gray-700 text-base">
                                            {member.city || member.location_city}
                                            {(member.city || member.location_city) && (member.state || member.location_state) && ', '}
                                            {member.state || member.location_state}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Bio/Description */}
                            {(member.bio || member.description) && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Award className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">About</h3>
                                        <p className="text-gray-700 whitespace-pre-wrap text-base leading-relaxed">
                                            {member.bio || member.description}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Undergraduate Colleges */}
                            {member.undergraduate_colleges && member.undergraduate_colleges.length > 0 && (
                                <div className="flex items-start gap-6 pl-6">
                                    <GraduationCap className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-lg">Undergraduate College(s)</h3>
                                        <div className="space-y-2">
                                            {member.undergraduate_colleges.map((school, index) => (
                                                <p key={index} className="text-gray-700 text-base">{school}</p>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Graduate Schools */}
                            {member.graduate_schools && member.graduate_schools.length > 0 && (
                                <div className="flex items-start gap-6 pl-6">
                                    <GraduationCap className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-lg">Graduate School(s)</h3>
                                        <div className="space-y-2">
                                            {member.graduate_schools.map((school, index) => (
                                                <p key={index} className="text-gray-700 text-base">{school}</p>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Professional Organizations */}
                            {member.professional_organizations && member.professional_organizations.length > 0 && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Briefcase className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-lg">Professional Organizations</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {member.professional_organizations.map((org, index) => (
                                                <Badge key={index} variant="secondary" className="bg-indigo-50 text-indigo-700 px-3 py-1 text-sm">
                                                    {org}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* What I Can Contribute */}
                            {member.insights_and_resources && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Globe className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">What I Can Contribute to The Village</h3>
                                        <p className="text-gray-600 text-sm italic mb-2">
                                            e.g., "I can help students with internships at my employer in healthcare"
                                        </p>
                                        <p className="text-gray-700 whitespace-pre-wrap text-base leading-relaxed">
                                            {member.insights_and_resources}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* TEAM MEMBER SPECIFIC FIELDS */}
                    {isTeamMember && (
                        <>
                            {/* Location */}
                            {(member.city || member.state) && (
                                <div className="flex items-start gap-6 pl-6">
                                    <MapPin className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">Location</h3>
                                        <p className="text-gray-700 text-base">
                                            {member.city}{member.city && member.state && ', '}{member.state}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Bio */}
                            {member.bio && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Award className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-2 text-lg">Bio</h3>
                                        <p className="text-gray-700 whitespace-pre-wrap text-base leading-relaxed">
                                            {member.bio}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Specialties */}
                            {member.specialty_tags && member.specialty_tags.length > 0 && (
                                <div className="flex items-start gap-6 pl-6">
                                    <Award className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-lg">Specialties</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {member.specialty_tags.map((tag, index) => (
                                                <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-700 px-3 py-1 text-sm">
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <Separator className="my-6" />

                    {/* Connect Actions */}
                    <div className="pl-6">
                        <h3 className="font-semibold text-gray-900 mb-4 text-lg">Connect</h3>
                        
                        {/* Village member willing to be contacted */}
                        {isVillageMember && member.willing_to_be_contacted && (
                            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-green-800 font-medium mb-2">✓ Open to being contacted</p>
                                {member.preferred_contact_methods && member.preferred_contact_methods.length > 0 && (
                                    <p className="text-green-700 text-sm">
                                        Preferred methods: {member.preferred_contact_methods.join(', ')}
                                    </p>
                                )}
                            </div>
                        )}
                        
                        <div className="flex flex-wrap gap-4">
                            {/* Community Partner - Website */}
                            {isCommunityPartner && member.website_url && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a href={member.website_url} target="_blank" rel="noopener noreferrer">
                                        <Globe className="w-5 h-5 mr-2" />
                                        Visit Website
                                    </a>
                                </Button>
                            )}

                            {/* Community Partner - Email */}
                            {isCommunityPartner && member.contact_email && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a href={`mailto:${member.contact_email}`}>
                                        <Mail className="w-5 h-5 mr-2" />
                                        Email
                                    </a>
                                </Button>
                            )}

                            {/* Community Partner - Phone */}
                            {isCommunityPartner && member.contact_phone && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a href={`tel:${member.contact_phone}`}>
                                        <Phone className="w-5 h-5 mr-2" />
                                        Call
                                    </a>
                                </Button>
                            )}

                            {/* Village Member - Email */}
                            {isVillageMember && member.email && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a href={`mailto:${member.email}`}>
                                        <Mail className="w-5 h-5 mr-2" />
                                        Email
                                    </a>
                                </Button>
                            )}

                            {/* Village Member - Phone (if willing to be contacted by phone) */}
                            {isVillageMember && member.phone && member.preferred_contact_methods?.includes('Phone') && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a href={`tel:${member.phone}`}>
                                        <Phone className="w-5 h-5 mr-2" />
                                        Call
                                    </a>
                                </Button>
                            )}

                            {/* Village Member - Text/SMS (if willing to be contacted by text) */}
                            {isVillageMember && member.phone && member.preferred_contact_methods?.includes('Text') && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a href={`sms:${member.phone}`}>
                                        <MessageSquare className="w-5 h-5 mr-2" />
                                        Text
                                    </a>
                                </Button>
                            )}

                            {/* Team Member - LinkedIn or Connection URL */}
                            {isTeamMember && (member.linkedin_url || member.linkedin) && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a 
                                        href={
                                            member.connection_type === 'email' && member.linkedin
                                                ? `mailto:${member.linkedin}`
                                                : member.linkedin_url || member.linkedin
                                        } 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                    >
                                        {member.connection_type === 'email' ? (
                                            <>
                                                <Mail className="w-5 h-5 mr-2" />
                                                Email
                                            </>
                                        ) : member.connection_type === 'website' ? (
                                            <>
                                                <Globe className="w-5 h-5 mr-2" />
                                                Website
                                            </>
                                        ) : (
                                            <>
                                                <Linkedin className="w-5 h-5 mr-2" />
                                                LinkedIn
                                            </>
                                        )}
                                    </a>
                                </Button>
                            )}

                            {/* Village Member - LinkedIn */}
                            {isVillageMember && member.linkedin_url && (
                                <Button
                                    asChild
                                    className="flex-1 min-w-[160px] bg-orange-500 hover:bg-orange-600 text-white py-6 text-base"
                                >
                                    <a href={member.linkedin_url} target="_blank" rel="noopener noreferrer">
                                        <Linkedin className="w-5 h-5 mr-2" />
                                        LinkedIn
                                    </a>
                                </Button>
                            )}
                        </div>

                        {isVillageMember && !member.willing_to_be_contacted && (
                            <p className="text-sm text-gray-500 mt-4 italic">
                                This member has limited their connection preferences.
                            </p>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
