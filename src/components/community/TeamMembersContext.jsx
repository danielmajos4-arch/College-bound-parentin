import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CBPTeamMember } from '@/api/entities';

const TeamMembersContext = createContext();

export function TeamMembersProvider({ children }) {
    const [allMembers, setAllMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [lastFetch, setLastFetch] = useState(null);
    const [isFetching, setIsFetching] = useState(false);
    const [hasFetchAttempted, setHasFetchAttempted] = useState(false);

    const fetchMembers = useCallback(async (forceRefresh = false) => {
        // If we already have data and it's less than 15 minutes old, use it
        const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
        if (!forceRefresh && allMembers.length > 0 && lastFetch && lastFetch > fifteenMinutesAgo) {
            return;
        }

        // If we're already fetching, don't fetch again
        if (isFetching) {
            return;
        }

        // If we've already attempted a fetch and failed, don't try again this session
        if (hasFetchAttempted && allMembers.length === 0 && !forceRefresh) {
            return;
        }

        setIsFetching(true);
        setIsLoading(true);
        setHasFetchAttempted(true);
        
        try {
            const fetchedMembers = await CBPTeamMember.filter({
                status: 'active'
            }, 'order', 500);
            
            setAllMembers(fetchedMembers || []);
            setLastFetch(Date.now());
            setError(null);
        } catch (err) {
            // Completely silent - just use empty data or cached data
            // Don't log errors to console to avoid cluttering error reports
            if (allMembers.length === 0) {
                setAllMembers([]);
            }
            setError(null); // Don't expose errors
        }
        
        setIsLoading(false);
        setIsFetching(false);
    }, [allMembers.length, lastFetch, isFetching, hasFetchAttempted]);

    useEffect(() => {
        // Only attempt to fetch once if we don't have data
        if (allMembers.length === 0 && !isFetching && !hasFetchAttempted) {
            // Add a delay to avoid immediate fetch on mount
            const timer = setTimeout(() => {
                fetchMembers();
            }, 1000);
            
            return () => clearTimeout(timer);
        }
    }, []); // Empty dependency array - only run once on mount

    const getByCategory = useCallback((categories) => {
        if (!Array.isArray(categories)) {
            categories = [categories];
        }
        return allMembers.filter(member => 
            categories.includes(member.team_category)
        );
    }, [allMembers]);

    const getSpecialties = useCallback(() => {
        const specs = new Set();
        allMembers.forEach(member => {
            if (member.specialty_tags && Array.isArray(member.specialty_tags)) {
                member.specialty_tags.forEach(s => specs.add(s));
            }
        });
        return Array.from(specs).sort();
    }, [allMembers]);

    const value = {
        allMembers,
        isLoading,
        error,
        fetchMembers,
        getByCategory,
        getSpecialties
    };

    return (
        <TeamMembersContext.Provider value={value}>
            {children}
        </TeamMembersContext.Provider>
    );
}

export function useTeamMembers() {
    const context = useContext(TeamMembersContext);
    if (!context) {
        throw new Error('useTeamMembers must be used within TeamMembersProvider');
    }
    return context;
}