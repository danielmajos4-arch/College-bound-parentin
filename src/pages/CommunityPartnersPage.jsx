
import React, { useState, useEffect, useCallback } from 'react';
import { CommunityPartner } from '@/api/entities';
import MemberDisplaySection from '../components/community/MemberDisplaySection';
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
import PremiumGuard from '../components/auth/PremiumGuard';

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];

function CommunityPartnersContent() {
    const [allPartners, setAllPartners] = useState([]);
    const [filteredPartners, setFilteredPartners] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [stateFilter, setStateFilter] = useState('all');
    const [specialtyFilter, setSpecialtyFilter] = useState('all');
    const [availableSpecialties, setAvailableSpecialties] = useState([]);

    useEffect(() => {
        const loadPartners = async () => {
            setIsLoading(true);
            try {
                const partners = await CommunityPartner.filter({ is_active: true }, 'display_order', 500);
                setAllPartners(partners || []);
                
                // Extract unique specialties
                const specs = new Set();
                (partners || []).forEach(partner => {
                    if (partner.specialty_tags && Array.isArray(partner.specialty_tags)) {
                        partner.specialty_tags.forEach(s => specs.add(s));
                    }
                });
                setAvailableSpecialties(Array.from(specs).sort());
                
                setError(null);
            } catch (err) {
                console.error("Error loading community partners:", err);
                setError('Unable to load partners at this time. Please try again later.');
            }
            setIsLoading(false);
        };
        loadPartners();
    }, []);

    const applyFilters = useCallback(() => {
        let filtered = [...allPartners];
        
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(partner => {
                const searchText = `${partner.organization_name || ''} ${partner.mission || ''} ${(partner.specialty_tags || []).join(' ')}`.toLowerCase();
                return searchText.includes(query);
            });
        }
        
        if (stateFilter !== 'all') {
            filtered = filtered.filter(partner => partner.state === stateFilter);
        }
        
        if (specialtyFilter !== 'all') {
            filtered = filtered.filter(partner => 
                partner.specialty_tags && partner.specialty_tags.includes(specialtyFilter)
            );
        }
        
        setFilteredPartners(filtered);
    }, [allPartners, searchQuery, stateFilter, specialtyFilter]);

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
                    <p className="text-red-800">Unable to load partners at this time. Please try again later.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Community Partners</h1>
                <p className="text-gray-600">
                    Explore our network of trusted partner organizations that provide additional resources and opportunities for our families.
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
                            placeholder="Search organization, specialty..."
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
                    Showing {filteredPartners.length} of {allPartners.length} partners
                </div>
            </div>

            <MemberDisplaySection
                members={filteredPartners}
                type="community-partner"
            />
        </div>
    );
}

export default function CommunityPartnersPage() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Community Partners">
            <CommunityPartnersContent />
        </PremiumGuard>
    );
}
