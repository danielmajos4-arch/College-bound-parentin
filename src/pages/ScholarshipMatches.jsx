
import React, { useState, useEffect, useCallback } from 'react';
import { Scholarship } from '@/api/entities';
import { User } from '@/api/entities';
import ScholarshipCard from '../components/scholarships/ScholarshipCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Award, Search, SlidersHorizontal, BarChart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { differenceInDays } from 'date-fns';

// --- Start of matchmaking logic ---
const SCORE_WEIGHTS = {
    GPA: 25,
    MAJOR: 20,
    ACTIVITIES: 20,
    DEADLINE: 15,
    NEED: 10,
    AMOUNT: 10,
};

const BOOSTERS = {
    EDITORS_PICK: 5,
    RECENTLY_UPDATED: 3,
};

function checkEligibility(user, scholarship) {
    const gradeMap = {
        '10th': 'HS_SOPHOMORE', '11th': 'HS_JUNIOR', '12th': 'HS_SENIOR',
        'College Freshman': 'COLLEGE_FR', 'College Sophomore': 'COLLEGE_SO',
        'College Junior': 'COLLEGE_JR', 'College Senior': 'COLLEGE_SR'
    };
    const userClassYear = gradeMap[user.grade_level];
    if (scholarship.class_years && scholarship.class_years.length > 0 && !scholarship.class_years.includes(userClassYear)) {
        return { isEligible: false, reason: 'Class year mismatch' };
    }

    if (scholarship.eligibility_states && scholarship.eligibility_states.length > 0 && !scholarship.eligibility_states.includes(user.state_of_residence)) {
        return { isEligible: false, reason: 'State residency mismatch' };
    }

    if (scholarship.citizenship_requirements && scholarship.citizenship_requirements.length > 0 && !scholarship.citizenship_requirements.includes(user.citizenship_status)) {
        return { isEligible: false, reason: 'Citizenship status mismatch' };
    }

    return { isEligible: true, reason: 'Eligible' };
}

const gpaComponent = (userGpa, scholGpaMin) => {
    if (!scholGpaMin || !userGpa) return { score: SCORE_WEIGHTS.GPA / 2, reason: "GPA not specified for comparison." };
    if (userGpa >= scholGpaMin) return { score: SCORE_WEIGHTS.GPA, reason: `Your GPA (${userGpa}) meets the minimum (${scholGpaMin}).` };
    
    const diff = scholGpaMin - userGpa;
    if (diff <= 0.2) {
        const partialScore = SCORE_WEIGHTS.GPA * (1 - (diff / 0.2) * 0.6);
        return { score: partialScore, reason: `Your GPA (${userGpa}) is slightly below the minimum (${scholGpaMin}).` };
    }
    
    return { score: 0, reason: `Your GPA (${userGpa}) is below the minimum (${scholGpaMin}).` };
};

const majorComponent = (userMajors, scholMajors) => {
    if (!userMajors || userMajors.length === 0 || !scholMajors || scholMajors.length === 0) {
        return { score: SCORE_WEIGHTS.MAJOR / 2, reason: "Major interests provide a partial match." };
    }
    const intersection = userMajors.filter(m => scholMajors.includes(m));
    if (intersection.length > 0) {
        return { score: SCORE_WEIGHTS.MAJOR, reason: `Matches your interest in ${intersection.join(', ')}.` };
    }
    return { score: 0, reason: "Does not match your specified major interests." };
};

const activitiesComponent = (userActivities, scholActivities) => {
    if (!userActivities || userActivities.length === 0 || !scholActivities || scholActivities.length === 0) {
        return { score: SCORE_WEIGHTS.ACTIVITIES / 3, reason: "Activities provide a partial match." };
    }
    const intersection = userActivities.filter(a => scholActivities.includes(a));
    const score = (intersection.length / scholActivities.length) * SCORE_WEIGHTS.ACTIVITIES;
    if (intersection.length > 0) {
        return { score: Math.min(score, SCORE_WEIGHTS.ACTIVITIES), reason: `Includes your activity: ${intersection.join(', ')}.` };
    }
    return { score: 0, reason: "Does not align with your listed activities." };
};

const deadlineComponent = (userWindowDays, scholDeadline) => {
    if (!scholDeadline) return { score: 0, reason: "No deadline specified." };
    const daysUntil = differenceInDays(new Date(scholDeadline), new Date());
    if (daysUntil < 0) return { score: 0, reason: "Deadline has passed." };
    if (daysUntil <= userWindowDays) {
        const proximityBonus = (1 - (daysUntil / userWindowDays)) * SCORE_WEIGHTS.DEADLINE;
        return { score: Math.min(proximityBonus, SCORE_WEIGHTS.DEADLINE), reason: `Deadline in ${daysUntil} days (within your ${userWindowDays}-day window).` };
    }
    return { score: 0, reason: `Deadline is outside your preferred window.` };
};

const needComponent = (userNeedInterest, scholIsNeedBased) => {
    if (userNeedInterest && scholIsNeedBased) {
        return { score: SCORE_WEIGHTS.NEED, reason: "Matches your interest in need-based aid." };
    }
    if (!userNeedInterest && !scholIsNeedBased) {
        return { score: SCORE_WEIGHTS.NEED / 2, reason: "Aligns with non-need-based preference." };
    }
    return { score: 0, reason: "" };
};

const amountComponent = (scholAmountMax) => {
    if (!scholAmountMax) return { score: 0 };
    const score = Math.min((scholAmountMax / 20000) * SCORE_WEIGHTS.AMOUNT, SCORE_WEIGHTS.AMOUNT);
    return { score, reason: `Award amount of $${scholAmountMax} considered.` };
};

const boosterComponent = (scholarship) => {
    let score = 0;
    let reasons = [];
    if (scholarship.is_editors_pick) {
        score += BOOSTERS.EDITORS_PICK;
        reasons.push("Editor's Pick");
    }
    if (differenceInDays(new Date(), new Date(scholarship.updated_date)) <= 14) {
        score += BOOSTERS.RECENTLY_UPDATED;
        reasons.push("Recently Updated");
    }
    return { score, reason: reasons.join(' & ') };
};

function calculateMatchScore(user, scholarship) {
    const eligibility = checkEligibility(user, scholarship);
    if (!eligibility.isEligible) {
        return { score: 0, isEligible: false, breakdown: { eligibility: eligibility.reason } };
    }

    const components = {
        gpa: gpaComponent(user.gpa, scholarship.gpa_min),
        major: majorComponent(user.intended_majors, scholarship.eligible_majors),
        activities: activitiesComponent(user.activities, scholarship.activity_tags),
        deadline: deadlineComponent(user.deadline_window_days, scholarship.deadline_at),
        need: needComponent(user.need_based_interest, scholarship.need_based),
        amount: amountComponent(scholarship.amount_max),
        booster: boosterComponent(scholarship),
    };

    const totalScore = Object.values(components).reduce((sum, { score }) => sum + score, 0);

    const reasons = Object.entries(components)
        .filter(([, { reason }]) => reason)
        .map(([key, { reason }]) => reason);

    return {
        score: Math.min(100, Math.round(totalScore)),
        isEligible: true,
        reasons,
        breakdown: components,
    };
}
// --- End of matchmaking logic ---

export default function ScholarshipMatches() {
    const [user, setUser] = useState(null);
    const [allScholarships, setAllScholarships] = useState([]);
    const [matches, setMatches] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState({
        scoreRange: 'all',
        deadlineWindow: 'all',
        amount: 'all',
        major: 'all',
        sort: 'score_desc'
    });

    const loadAndMatchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [userData, scholarshipsData] = await Promise.all([
                User.me(),
                Scholarship.filter({ is_active: true })
            ]);
            setUser(userData);
            setAllScholarships(scholarshipsData);

            const calculatedMatches = scholarshipsData
                .map(scholarship => ({
                    scholarship,
                    matchInfo: calculateMatchScore(userData, scholarship)
                }))
                .filter(item => item.matchInfo.isEligible);

            setMatches(calculatedMatches);
        } catch (error) {
            console.error("Error loading or matching scholarships:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadAndMatchData();
    }, [loadAndMatchData]);

    const applyFiltersAndSort = (items) => {
        return items
            .filter(item => {
                // Apply filters here based on `filters` state
                return true; // Placeholder
            })
            .sort((a, b) => {
                switch (filters.sort) {
                    case 'deadline_asc':
                        return new Date(a.scholarship.deadline_at) - new Date(b.scholarship.deadline_at);
                    case 'amount_desc':
                        return (b.scholarship.amount_max || 0) - (a.scholarship.amount_max || 0);
                    default: // score_desc
                        return b.matchInfo.score - a.matchInfo.score;
                }
            });
    };
    
    const filteredMatches = applyFiltersAndSort(matches);

    const topMatches = filteredMatches.filter(m => m.matchInfo.score >= 70);
    const goodMatches = filteredMatches.filter(m => m.matchInfo.score >= 50 && m.matchInfo.score < 70);
    const exploreMatches = filteredMatches.filter(m => m.matchInfo.score < 50);

    const renderMatches = (matchList, title) => (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">{title} ({matchList.length})</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                    {matchList.map(({ scholarship, matchInfo }) => (
                        <motion.div
                            key={scholarship.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <ScholarshipCard
                                scholarship={scholarship}
                                showSaveButton={true}
                                matchInfo={matchInfo} // Pass match info to the card
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                 <Skeleton className="h-12 w-1/3" />
                 <Skeleton className="h-24 w-full" />
                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
                 </div>
            </div>
        );
    }
    
    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            <Card className="bg-gradient-to-r from-blue-50 to-teal-50 border-0">
                <CardContent className="p-8">
                    <div className="flex items-center gap-4">
                        <Award className="w-12 h-12 text-blue-600" />
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Your Scholarship Matches</h1>
                            <p className="text-gray-600">Based on your profile, here are the scholarships you have the best chance of winning.</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Filter Bar */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><SlidersHorizontal className="w-5 h-5"/> Filter & Sort</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                     <Select value={filters.sort} onValueChange={val => setFilters(f => ({...f, sort: val}))}>
                        <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="score_desc">Sort by Match Score</SelectItem>
                            <SelectItem value="deadline_asc">Sort by Deadline</SelectItem>
                            <SelectItem value="amount_desc">Sort by Amount</SelectItem>
                        </SelectContent>
                    </Select>
                    {/* Add other filters here */}
                </CardContent>
            </Card>

            {/* Match Sections */}
            {topMatches.length > 0 && renderMatches(topMatches, "🏆 Top Matches")}
            {goodMatches.length > 0 && renderMatches(goodMatches, "👍 Good Matches")}
            {exploreMatches.length > 0 && renderMatches(exploreMatches, "🧭 Explore More")}
            
            {filteredMatches.length === 0 && (
                <Card className="text-center p-12">
                     <h3 className="text-xl font-semibold">No Matches Found</h3>
                     <p className="text-gray-500 mt-2">Try adjusting your filters or updating your matching quiz.</p>
                     <Button className="mt-4">Update My Quiz</Button>
                </Card>
            )}
        </div>
    );
}
