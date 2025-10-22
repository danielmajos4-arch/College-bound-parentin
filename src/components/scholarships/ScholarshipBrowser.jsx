import React, { useState, useEffect, useCallback } from 'react';
import { Scholarship } from '@/api/entities';
import { UserScholarship } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ChevronLeft, ChevronRight, Loader2, ExternalLink, Bookmark, BookmarkCheck, Calendar, DollarSign } from 'lucide-react';
import { format, isAfter } from 'date-fns';

export default function ScholarshipBrowser() {
    const [user, setUser] = useState(null);
    const [scholarships, setScholarships] = useState([]);
    const [filteredScholarships, setFilteredScholarships] = useState([]);
    const [savedScholarshipIds, setSavedScholarshipIds] = useState(new Set());
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [gradeFilter, setGradeFilter] = useState('all');
    const [interestFilter, setInterestFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [userData, allScholarships] = await Promise.all([
                User.me().catch(() => null),
                Scholarship.filter({ is_active: true }, '-priority')
            ]);
            
            setUser(userData);
            
            // Filter out expired scholarships
            const now = new Date();
            const activeScholarships = allScholarships.filter(s => 
                s.deadline_at && isAfter(new Date(s.deadline_at), now)
            );
            
            setScholarships(activeScholarships);

            // Load saved scholarships for this user
            if (userData) {
                const saved = await UserScholarship.filter({ user_id: userData.id });
                setSavedScholarshipIds(new Set(saved.map(us => us.scholarship_id)));
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
        setIsLoading(false);
    };

    const filterScholarships = useCallback(() => {
        let filtered = [...scholarships];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(s => 
                s.title?.toLowerCase().includes(query) ||
                s.sponsor?.toLowerCase().includes(query) ||
                s.description?.toLowerCase().includes(query)
            );
        }

        // Grade level filter
        if (gradeFilter !== 'all') {
            filtered = filtered.filter(s => 
                s.grade_levels?.includes(gradeFilter) || 
                s.grade_levels?.includes('all')
            );
        }

        // Interest filter
        if (interestFilter !== 'all') {
            filtered = filtered.filter(s => 
                s.academic_interests?.includes(interestFilter)
            );
        }

        setFilteredScholarships(filtered);
        setCurrentPage(1);
    }, [scholarships, searchQuery, gradeFilter, interestFilter]);

    useEffect(() => {
        filterScholarships();
    }, [filterScholarships]);

    const handleSaveToggle = async (scholarship) => {
        if (!user) {
            alert('Please log in to save scholarships.');
            return;
        }

        const isSaved = savedScholarshipIds.has(scholarship.id);

        try {
            if (isSaved) {
                // Find and delete the saved scholarship
                const saved = await UserScholarship.filter({ 
                    user_id: user.id, 
                    scholarship_id: scholarship.id 
                });
                if (saved.length > 0) {
                    await UserScholarship.delete(saved[0].id);
                    setSavedScholarshipIds(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(scholarship.id);
                        return newSet;
                    });
                }
            } else {
                // Save the scholarship
                await UserScholarship.create({
                    user_id: user.id,
                    scholarship_id: scholarship.id,
                    status: 'saved'
                });
                setSavedScholarshipIds(prev => new Set([...prev, scholarship.id]));
            }
        } catch (error) {
            console.error('Error toggling save:', error);
            alert('Failed to save/unsave scholarship. Please try again.');
        }
    };

    // Get unique interests for filter
    const allInterests = [...new Set(scholarships.flatMap(s => s.academic_interests || []))].sort();

    // Pagination
    const totalPages = Math.ceil(filteredScholarships.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentScholarships = filteredScholarships.slice(startIndex, endIndex);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Search and Filters */}
            <Card className="border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="w-5 h-5" />
                        Search & Filter Scholarships
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                        Showing {filteredScholarships.length} of {scholarships.length} active scholarships
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Search scholarships..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        
                        <Select value={gradeFilter} onValueChange={setGradeFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by grade level" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Grade Levels</SelectItem>
                                <SelectItem value="freshman">Freshman</SelectItem>
                                <SelectItem value="sophomore">Sophomore</SelectItem>
                                <SelectItem value="junior">Junior</SelectItem>
                                <SelectItem value="senior">Senior</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={interestFilter} onValueChange={setInterestFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by interest" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Interests</SelectItem>
                                {allInterests.map(interest => (
                                    <SelectItem key={interest} value={interest}>
                                        {interest}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Scholarships Grid */}
            {currentScholarships.length === 0 ? (
                <Card className="border-0 shadow-lg">
                    <CardContent className="text-center py-12 text-gray-500">
                        No scholarships found matching your filters.
                    </CardContent>
                </Card>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {currentScholarships.map((scholarship) => {
                            const isSaved = savedScholarshipIds.has(scholarship.id);
                            
                            return (
                                <Card key={scholarship.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                                    <CardHeader>
                                        <div className="flex justify-between items-start mb-2">
                                            <Badge className="bg-emerald-100 text-emerald-800">
                                                {scholarship.award_amount_display}
                                            </Badge>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleSaveToggle(scholarship)}
                                                className={isSaved ? 'text-orange-500' : 'text-gray-400'}
                                            >
                                                {isSaved ? (
                                                    <BookmarkCheck className="w-5 h-5" />
                                                ) : (
                                                    <Bookmark className="w-5 h-5" />
                                                )}
                                            </Button>
                                        </div>
                                        <CardTitle className="text-lg line-clamp-2">
                                            {scholarship.title}
                                        </CardTitle>
                                        {scholarship.sponsor && (
                                            <p className="text-sm text-gray-600">
                                                By {scholarship.sponsor}
                                            </p>
                                        )}
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {scholarship.description && (
                                            <p className="text-sm text-gray-600 line-clamp-3">
                                                {scholarship.description}
                                            </p>
                                        )}

                                        {scholarship.grade_levels && scholarship.grade_levels.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {scholarship.grade_levels.map(grade => (
                                                    <Badge key={grade} variant="secondary" className="text-xs">
                                                        {grade}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}

                                        {scholarship.academic_interests && scholarship.academic_interests.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {scholarship.academic_interests.slice(0, 3).map(interest => (
                                                    <Badge key={interest} variant="outline" className="text-xs">
                                                        {interest}
                                                    </Badge>
                                                ))}
                                                {scholarship.academic_interests.length > 3 && (
                                                    <Badge variant="outline" className="text-xs">
                                                        +{scholarship.academic_interests.length - 3} more
                                                    </Badge>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex items-center gap-2 text-sm text-gray-500 pt-2 border-t">
                                            <Calendar className="w-4 h-4" />
                                            <span>Due: {format(new Date(scholarship.deadline_at), 'MMM d, yyyy')}</span>
                                        </div>

                                        {scholarship.link_url && (
                                            <a
                                                href={scholarship.link_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block w-full"
                                            >
                                                <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                                                    Apply Now
                                                    <ExternalLink className="w-4 h-4 ml-2" />
                                                </Button>
                                            </a>
                                        )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <Card className="border-0 shadow-lg">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-gray-600">
                                        Showing {startIndex + 1}-{Math.min(endIndex, filteredScholarships.length)} of{' '}
                                        {filteredScholarships.length}
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                        </Button>
                                        <div className="flex items-center px-3 text-sm">
                                            Page {currentPage} of {totalPages}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </>
            )}
        </div>
    );
}