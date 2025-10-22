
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

// New component created to hold the original content of CBPCollegeExpertsPage
function CBPCollegeExpertsContent() {
    const { getByCategory, isLoading, error, getSpecialties } = useTeamMembers();
    
    const [filteredExperts, setFilteredExperts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [stateFilter, setStateFilter] = useState('all');
    const [specialtyFilter, setSpecialtyFilter] = useState('all');

    const teamCategories = ["College Prep Expert", "Scholarship Coach", "Financial Coach", "Test Prep Coach"];
    const allExperts = getByCategory(teamCategories);
    const availableSpecialties = getSpecialties();

    const applyFilters = useCallback(() => {
        let filtered = [...allExperts];
        
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(expert => {
                const searchText = `${expert.name || ''} ${expert.title || ''} ${expert.bio || ''} ${(expert.specialty_tags || []).join(' ')}`.toLowerCase();
                return searchText.includes(query);
            });
        }
        
        if (stateFilter !== 'all') {
            filtered = filtered.filter(expert => expert.state === stateFilter);
        }
        
        if (specialtyFilter !== 'all') {
            filtered = filtered.filter(expert => 
                expert.specialty_tags && expert.specialty_tags.includes(specialtyFilter)
            );
        }
        
        setFilteredExperts(filtered);
    }, [allExperts, searchQuery, stateFilter, specialtyFilter]);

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
                    <p className="text-red-800">Unable to load experts at this time. Please try again later.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">CBP College Prep Experts</h1>
                <p className="text-gray-600">
                    Our incredible team of college prep experts and experienced families who understand your journey because they've walked it themselves.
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
                    Showing {filteredExperts.length} of {allExperts.length} experts
                </div>
            </div>

            <MemberDisplaySection
                members={filteredExperts}
                type="team"
            />
        </div>
    );
}

export default function CBPCollegeExpertsPage() {
    return (
        <PremiumGuard redirectMessage="Upgrade to connect with College Prep Experts">
            <CBPCollegeExpertsContent />
        </PremiumGuard>
    );
}
