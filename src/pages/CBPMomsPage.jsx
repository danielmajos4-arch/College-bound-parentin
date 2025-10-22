
import React, { useState, useEffect, useCallback } from 'react';
import MemberDisplaySection from '../components/community/MemberDisplaySection';
import { useTeamMembers } from '../components/community/TeamMembersContext';
import { Loader2, Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import PremiumGuard from '../components/auth/PremiumGuard'; // Added import for PremiumGuard

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];

// Extracted the original content of CBPMomsPage into a new component
function CBPMomsContent() {
    const { getByCategory, isLoading, error, getSpecialties } = useTeamMembers();
    
    const [filteredMoms, setFilteredMoms] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [stateFilter, setStateFilter] = useState('all');
    const [specialtyFilter, setSpecialtyFilter] = useState('all');

    const allMoms = getByCategory('CBP Mom');
    const availableSpecialties = getSpecialties();

    const applyFilters = useCallback(() => {
        let filtered = [...allMoms];
        
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(mom => {
                const searchText = `${mom.name || ''} ${mom.title || ''} ${mom.bio || ''} ${(mom.specialty_tags || []).join(' ')}`.toLowerCase();
                return searchText.includes(query);
            });
        }
        
        if (stateFilter !== 'all') {
            filtered = filtered.filter(mom => mom.state === stateFilter);
        }
        
        if (specialtyFilter !== 'all') {
            filtered = filtered.filter(mom => 
                mom.specialty_tags && mom.specialty_tags.includes(specialtyFilter)
            );
        }
        
        setFilteredMoms(filtered);
    }, [allMoms, searchQuery, stateFilter, specialtyFilter]);

    useEffect(() => {
        applyFilters();
    }, [applyFilters]);

    const clearFilters = () => {
        setSearchQuery('');
        setStateFilter('all');
        setSpecialtyFilter('all');
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto p-4 md:p-8">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-800">Unable to load CBP Moms at this time. Please try again later.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">CBP Moms</h1>
                <p className="text-gray-600">
                    Connect with experienced moms who have walked this journey. They are an invaluable resource for advice, support, and encouragement.
                </p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border space-y-4">
                <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5 text-gray-500" />
                    <h3 className="font-semibold text-gray-900">Filters</h3>
                    {(searchQuery || stateFilter !== 'all' || specialtyFilter !== 'all') && (
                        <Button variant="ghost" size="sm" onClick={clearFilters}>
                            Clear all
                        </Button>
                    )}
                </div>
                
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search name, specialty..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    
                    <Select value={stateFilter} onValueChange={setStateFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="All States" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All States</SelectItem>
                            {US_STATES.map(state => (
                                <SelectItem key={state} value={state}>{state}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    
                    <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Specialties" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Specialties</SelectItem>
                            {availableSpecialties.map(spec => (
                                <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="text-sm text-gray-600">
                    Showing {filteredMoms.length} of {allMoms.length} moms
                </div>
            </div>

            <MemberDisplaySection
                members={filteredMoms}
                type="team"
            />
        </div>
    );
}

export default function CBPMomsPage() {
    return (
        <PremiumGuard redirectMessage="Upgrade to connect with CBP Moms">
            <CBPMomsContent />
        </PremiumGuard>
    );
}
