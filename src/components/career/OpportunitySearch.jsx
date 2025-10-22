import React, { useState, useEffect, useMemo } from 'react';
import { Opportunity } from '@/api/entities';
import { OpportunityMatch } from '@/api/entities';
import { ApplicationTracker } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Filter, ExternalLink, Bookmark, BookmarkCheck, Users, MapPin, Calendar, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function OpportunitySearch({ opportunities, careerProfile, student, applications, onApplicationUpdate }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [locationFilter, setLocationFilter] = useState('all');
    const [compensationFilter, setCompensationFilter] = useState('all');
    const [savedOnly, setSavedOnly] = useState(false);

    const filteredOpportunities = useMemo(() => {
        return opportunities.filter(opp => {
            // Search term filter
            if (searchTerm && !opp.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
                !opp.company.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false;
            }

            // Type filter
            if (typeFilter !== 'all' && opp.type !== typeFilter) {
                return false;
            }

            // Location filter
            if (locationFilter === 'remote' && !opp.remote_ok) {
                return false;
            } else if (locationFilter !== 'all' && locationFilter !== 'remote' && !opp.location?.includes(locationFilter)) {
                return false;
            }

            // Compensation filter
            if (compensationFilter === 'paid' && opp.compensation_type !== 'paid') {
                return false;
            }

            // Saved filter
            if (savedOnly && !applications.some(app => app.opportunity_id === opp.id)) {
                return false;
            }

            return true;
        });
    }, [opportunities, searchTerm, typeFilter, locationFilter, compensationFilter, savedOnly, applications]);

    const handleSaveOpportunity = async (opportunity) => {
        try {
            const existingApp = applications.find(app => app.opportunity_id === opportunity.id);
            
            if (existingApp) {
                toast.info("Already saved to your applications!");
                return;
            }

            const newApplication = await ApplicationTracker.create({
                student_id: student.id,
                opportunity_id: opportunity.id,
                status: 'saved'
            });

            onApplicationUpdate(newApplication);
            toast.success("Opportunity saved to your applications!");
        } catch (error) {
            console.error("Error saving opportunity:", error);
            toast.error("Failed to save opportunity. Please try again.");
        }
    };

    const isOpportunitySaved = (opportunityId) => {
        return applications.some(app => app.opportunity_id === opportunityId);
    };

    const getMatchReasons = (opportunity) => {
        const reasons = [];
        
        // Check skill matches
        const skillMatches = opportunity.requirements?.skills?.filter(skill => 
            careerProfile.skills.some(userSkill => 
                userSkill.toLowerCase().includes(skill.toLowerCase()) || 
                skill.toLowerCase().includes(userSkill.toLowerCase())
            )
        ) || [];
        
        if (skillMatches.length > 0) {
            reasons.push(`${skillMatches.length} skill matches`);
        }

        // Check role/industry alignment
        const roleMatch = careerProfile.target_roles.some(role => 
            opportunity.title.toLowerCase().includes(role.toLowerCase())
        );
        if (roleMatch) {
            reasons.push("Role alignment");
        }

        return reasons;
    };

    const OpportunityCard = ({ opportunity }) => {
        const saved = isOpportunitySaved(opportunity.id);
        const matchReasons = getMatchReasons(opportunity);
        const isDeadlineSoon = opportunity.deadline && 
            new Date(opportunity.deadline) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                                <h3 className="font-bold text-lg text-gray-900 mb-1">{opportunity.title}</h3>
                                <p className="text-gray-600 font-medium">{opportunity.company}</p>
                            </div>
                            <Button
                                variant={saved ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleSaveOpportunity(opportunity)}
                                disabled={saved}
                            >
                                {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                                {saved ? "Saved" : "Save"}
                            </Button>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                            <Badge variant="secondary">{opportunity.type}</Badge>
                            <Badge variant="outline">{opportunity.level}</Badge>
                            {opportunity.remote_ok && <Badge className="bg-green-100 text-green-800">Remote OK</Badge>}
                            {opportunity.compensation_type === 'paid' && 
                                <Badge className="bg-blue-100 text-blue-800">Paid</Badge>}
                            {isDeadlineSoon && <Badge variant="destructive">Deadline Soon</Badge>}
                        </div>

                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                            {opportunity.location && (
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    <span>{opportunity.location}</span>
                                </div>
                            )}
                            {opportunity.deadline && (
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>Deadline: {new Date(opportunity.deadline).toLocaleDateString()}</span>
                                </div>
                            )}
                            {opportunity.compensation_type && opportunity.compensation_type !== 'unknown' && (
                                <div className="flex items-center gap-1">
                                    <DollarSign className="w-4 h-4" />
                                    <span className="capitalize">{opportunity.compensation_type}</span>
                                </div>
                            )}
                        </div>

                        {matchReasons.length > 0 && (
                            <div className="mb-4">
                                <div className="flex flex-wrap gap-1">
                                    {matchReasons.map((reason, idx) => (
                                        <Badge key={idx} className="bg-purple-100 text-purple-800 text-xs">
                                            {reason}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                {opportunity.tags?.slice(0, 2).map(tag => (
                                    <Badge key={tag} variant="outline" className="text-xs">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>
                            <Button asChild size="sm">
                                <a href={opportunity.apply_url} target="_blank" rel="noopener noreferrer">
                                    Apply
                                    <ExternalLink className="w-3 h-3 ml-1" />
                                </a>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Search and Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="w-5 h-5" />
                        Find Your Next Opportunity
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div className="md:col-span-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Search companies, roles, or keywords..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="internship">Internships</SelectItem>
                                <SelectItem value="research">Research</SelectItem>
                                <SelectItem value="co-op">Co-ops</SelectItem>
                                <SelectItem value="fulltime">Full-time</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={compensationFilter} onValueChange={setCompensationFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Pay" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                <SelectItem value="paid">Paid Only</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={savedOnly}
                                onChange={(e) => setSavedOnly(e.target.checked)}
                                className="rounded"
                            />
                            <span className="text-sm">Show saved only</span>
                        </label>
                        <div className="text-sm text-gray-500">
                            {filteredOpportunities.length} opportunities found
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Results */}
            <div className="grid md:grid-cols-2 gap-6">
                <AnimatePresence>
                    {filteredOpportunities.map(opportunity => (
                        <OpportunityCard key={opportunity.id} opportunity={opportunity} />
                    ))}
                </AnimatePresence>
            </div>

            {filteredOpportunities.length === 0 && (
                <Card className="p-8 text-center">
                    <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No opportunities found</h3>
                    <p className="text-gray-600">Try adjusting your search terms or filters.</p>
                </Card>
            )}
        </div>
    );
}