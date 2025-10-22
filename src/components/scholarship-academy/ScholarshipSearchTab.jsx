
import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, DollarSign, GraduationCap, ArrowUpDown, Frown } from 'lucide-react';
import ScholarshipCard from '../scholarships/ScholarshipCard';
import { debounce } from 'lodash';

export default function ScholarshipSearchTab({ allScholarships, user, savedScholarshipIds, onSaveToggle }) {
    // Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [amountFilter, setAmountFilter] = useState('0');
    const [gradeLevelFilter, setGradeLevelFilter] = useState('all');
    const [sortBy, setSortBy] = useState('deadline_at');

    const debouncedSetSearchTerm = useMemo(() => debounce(setDebouncedSearchTerm, 300), []);

    const filteredScholarships = useMemo(() => {
        let scholarships = [...allScholarships];

        if (debouncedSearchTerm) {
            scholarships = scholarships.filter(s =>
                s.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                s.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                s.sponsor?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
            );
        }

        if (amountFilter !== '0') {
            scholarships = scholarships.filter(s => s.amount_max >= parseInt(amountFilter));
        }

        if (gradeLevelFilter !== 'all') {
            scholarships = scholarships.filter(s =>
                s.grade_levels?.includes(gradeLevelFilter) || s.grade_levels?.includes('all')
            );
        }

        scholarships.sort((a, b) => {
            if (sortBy === 'deadline_at') {
                return new Date(a.deadline_at) - new Date(b.deadline_at);
            }
            if (sortBy === 'amount_max') {
                return (b.amount_max || 0) - (a.amount_max || 0);
            }
            if (sortBy === 'title') {
                return a.title.localeCompare(b.title);
            }
            return 0;
        });

        return scholarships;
    }, [allScholarships, debouncedSearchTerm, amountFilter, gradeLevelFilter, sortBy]);
    
    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        debouncedSetSearchTerm(e.target.value);
    };

    return (
        <div className="space-y-6">
            <Card className="border-0 shadow-lg sticky top-0 z-10 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4 md:p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="lg:col-span-2 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                value={searchTerm}
                                onChange={handleSearchChange}
                                placeholder="Search by keyword, sponsor..."
                                className="pl-10"
                            />
                        </div>
                        <Select value={amountFilter} onValueChange={setAmountFilter}>
                            <SelectTrigger><DollarSign className="w-4 h-4 mr-2" /> <SelectValue placeholder="Award Amount" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="0">Any Amount</SelectItem>
                                <SelectItem value="1000">$1,000+</SelectItem>
                                <SelectItem value="2500">$2,500+</SelectItem>
                                <SelectItem value="5000">$5,000+</SelectItem>
                                <SelectItem value="10000">$10,000+</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={gradeLevelFilter} onValueChange={setGradeLevelFilter}>
                            <SelectTrigger><GraduationCap className="w-4 h-4 mr-2" /> <SelectValue placeholder="Grade Level" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Any Grade</SelectItem>
                                <SelectItem value="freshman">High School Freshman</SelectItem>
                                <SelectItem value="sophomore">High School Sophomore</SelectItem>
                                <SelectItem value="junior">High School Junior</SelectItem>
                                <SelectItem value="senior">High School Senior</SelectItem>
                                <SelectItem value="freshman_undergraduate">Freshman Undergraduate</SelectItem>
                                <SelectItem value="sophomore_undergraduate">Sophomore Undergraduate</SelectItem>
                                <SelectItem value="junior_undergraduate">Junior Undergraduate</SelectItem>
                                <SelectItem value="senior_undergraduate">Senior Undergraduate</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger><ArrowUpDown className="w-4 h-4 mr-2" /> <SelectValue placeholder="Sort By" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="deadline_at">Deadline</SelectItem>
                                <SelectItem value="amount_max">Amount (High to Low)</SelectItem>
                                <SelectItem value="title">Title (A-Z)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>
            
            <div className="text-sm text-gray-600 font-medium">
                Found {filteredScholarships.length} scholarships
            </div>

            {filteredScholarships.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredScholarships.map(scholarship => (
                        <ScholarshipCard 
                            key={scholarship.id} 
                            scholarship={scholarship} 
                            user={user} 
                            isSaved={savedScholarshipIds.has(scholarship.id)}
                            onSaveToggle={onSaveToggle} 
                        />
                    ))}
                </div>
            ) : (
                <Card className="border-0 shadow-lg">
                    <CardContent className="p-12 text-center">
                        <Frown className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Scholarships Found</h3>
                        <p className="text-gray-600">Try adjusting your search filters to find more results.</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
