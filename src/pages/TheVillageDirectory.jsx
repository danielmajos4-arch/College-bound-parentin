import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Parent } from '@/api/entities';
import { Family } from '@/api/entities';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Search, Filter, Eye, Building2, GraduationCap } from 'lucide-react';
import MemberDetailModal from '../components/community/MemberDetailModal';
import PremiumGuard from '../components/auth/PremiumGuard';

const getMemberInitials = (member) => {
    if (!member) return 'M';
    
    const firstName = member.first_name || '';
    const lastName = member.last_name || '';
    
    if (firstName && lastName) {
        return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    
    if (firstName) return firstName[0].toUpperCase();
    if (lastName) return lastName[0].toUpperCase();
    
    return 'M';
};

function TheVillageDirectoryContent() { 
    const [currentUser, setCurrentUser] = useState(null);
    const [members, setMembers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [isLoading, setIsLoading] = useState(true);
    const [selectedMember, setSelectedMember] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const userData = await User.me();
                setCurrentUser(userData);

                // Fetch all users first to create a valid user ID set
                const allUsers = await User.list();
                const validUserIds = new Set(allUsers.map(u => u.id));

                // Fetch all parents
                const allParents = await Parent.list();
                
                // Filter to show all valid parents except current user
                const visibleParents = allParents.filter(p => {
                    // Skip current user
                    if (p.user_id === userData.id) return false;
                    
                    // Skip if user_id is invalid or missing
                    if (!p.user_id || 
                        p.user_id === 'null' || 
                        p.user_id.startsWith('sample_') ||
                        typeof p.user_id !== 'string' ||
                        p.user_id.trim() === '') {
                        return false;
                    }
                    
                    // Only include if user_id exists in valid users
                    return validUserIds.has(p.user_id);
                });

                // Create a map of users for quick lookup
                const usersMap = new Map(allUsers.map(u => [u.id, u]));
                
                // Get unique family IDs from users who have them
                const familyIds = [...new Set(
                    allUsers
                        .filter(u => u.family_id && typeof u.family_id === 'string' && u.family_id.trim())
                        .map(u => u.family_id)
                )];
                
                // Fetch families one by one with error handling
                const familiesMap = new Map();
                for (const familyId of familyIds) {
                    try {
                        const familyData = await Family.get(familyId);
                        if (familyData) {
                            familiesMap.set(familyId, familyData);
                        }
                    } catch (error) {
                        console.warn(`Could not fetch family ${familyId}:`, error.message);
                    }
                }

                // Enrich parent data with user and family info
                const enrichedParents = visibleParents.map(parent => {
                    const parentUser = usersMap.get(parent.user_id);
                    const familyData = parentUser?.family_id ? familiesMap.get(parentUser.family_id) : null;
                    
                    return {
                        ...parent,
                        full_name: `${parent.first_name || ''} ${parent.last_name || ''}`.trim() || 'Parent',
                        user_role: parentUser?.user_role || 'Parent',
                        city: familyData?.location_city || familyData?.city || '',
                        state: familyData?.location_state || familyData?.state || ''
                    };
                });

                setMembers(enrichedParents);
            } catch (error) {
                console.error('Error loading village members:', error);
            }
            setIsLoading(false);
        };
        loadData();
    }, []);

    const filteredMembers = members.filter(member => {
        const matchesSearch = !searchTerm || 
            (member.first_name && member.first_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (member.last_name && member.last_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (member.email && member.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (member.employer && member.employer.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesRole = roleFilter === 'all' || member.user_role === roleFilter;
        
        return matchesSearch && matchesRole;
    });

    const handleViewProfile = (member) => {
        setSelectedMember(member);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setTimeout(() => setSelectedMember(null), 300);
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">The Village Directory</h1>
                    <p className="text-gray-600">Connect with other parents and families in our community</p>
                </div>
            </div>

            {/* Search and Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search by name, employer, or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Filter by role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Roles</SelectItem>
                                <SelectItem value="Parent">Parents</SelectItem>
                                <SelectItem value="Student">Students</SelectItem>
                                <SelectItem value="Alumni">Alumni</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Members Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMembers.map((member) => {
                    const initials = getMemberInitials(member);
                    const displayName = member.full_name || 'Member';
                    
                    return (
                        <Card key={member.id} className="hover:shadow-lg transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex items-start gap-4">
                                    <Avatar className="w-16 h-16">
                                        <AvatarImage 
                                            src={member.photo_url} 
                                            alt={displayName}
                                        />
                                        <AvatarFallback className="text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-lg text-gray-900 truncate">
                                            {displayName}
                                        </h3>
                                        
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
                                        
                                        {(member.undergraduate_colleges && member.undergraduate_colleges.length > 0) && (
                                            <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                                                <GraduationCap className="w-4 h-4" />
                                                <span className="truncate">{member.undergraduate_colleges[0]}</span>
                                            </div>
                                        )}
                                        
                                        <div className="flex gap-2 mt-3">
                                            <Button
                                                variant="default"
                                                size="sm"
                                                onClick={() => handleViewProfile(member)}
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
                })}
            </div>

            {filteredMembers.length === 0 && (
                <Card>
                    <CardContent className="text-center py-12">
                        <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No members found</h3>
                        <p className="text-gray-600">
                            Try adjusting your search or filters
                        </p>
                    </CardContent>
                </Card>
            )}

            <MemberDetailModal
                member={selectedMember}
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                type="village"
            />
        </div>
    );
}

export default function TheVillageDirectory() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access The Village Directory">
            <TheVillageDirectoryContent />
        </PremiumGuard>
    );
}