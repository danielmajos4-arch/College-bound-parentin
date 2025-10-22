import React, { useState, useEffect, useCallback } from 'react';
import { Scholarship } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Search, Edit, Trash2, Star, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import ScholarshipForm from './ScholarshipForm';

export default function ScholarshipList() {
    const [scholarships, setScholarships] = useState([]);
    const [filteredScholarships, setFilteredScholarships] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [featuredFilter, setFeaturedFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [editingScholarship, setEditingScholarship] = useState(null);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const itemsPerPage = 10;

    const loadScholarships = async () => {
        setIsLoading(true);
        try {
            const allScholarships = await Scholarship.list('-created_date');
            setScholarships(allScholarships);
        } catch (error) {
            console.error('Error loading scholarships:', error);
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

        // Status filter
        if (statusFilter !== 'all') {
            const isActive = statusFilter === 'active';
            filtered = filtered.filter(s => s.is_active === isActive);
        }

        // Featured filter
        if (featuredFilter !== 'all') {
            const isFeatured = featuredFilter === 'featured';
            filtered = filtered.filter(s => s.is_featured === isFeatured);
        }

        setFilteredScholarships(filtered);
        setCurrentPage(1);
    }, [scholarships, searchQuery, statusFilter, featuredFilter]);

    useEffect(() => {
        loadScholarships();
    }, []);

    useEffect(() => {
        filterScholarships();
    }, [filterScholarships]);

    const handleEdit = (scholarship) => {
        setEditingScholarship(scholarship);
        setShowEditDialog(true);
    };

    const handleEditSuccess = async () => {
        setShowEditDialog(false);
        setEditingScholarship(null);
        await loadScholarships();
    };

    const handleDelete = async (scholarship) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${scholarship.title}"? This action cannot be undone.`
        );
        
        if (confirmed) {
            try {
                await Scholarship.delete(scholarship.id);
                await loadScholarships();
            } catch (error) {
                console.error('Error deleting scholarship:', error);
                alert('Failed to delete scholarship. Please try again.');
            }
        }
    };

    const toggleFeatured = async (scholarship) => {
        try {
            await Scholarship.update(scholarship.id, {
                is_featured: !scholarship.is_featured
            });
            await loadScholarships();
        } catch (error) {
            console.error('Error toggling featured status:', error);
        }
    };

    // Pagination
    const totalPages = Math.ceil(filteredScholarships.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentScholarships = filteredScholarships.slice(startIndex, endIndex);

    if (isLoading) {
        return (
            <Card className="border-0 shadow-lg">
                <CardContent className="p-12 flex justify-center items-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </CardContent>
            </Card>
        );
    }

    return (
        <>
            <Card className="border-0 shadow-lg">
                <CardHeader>
                    <CardTitle>Manage Scholarships Database</CardTitle>
                    <p className="text-sm text-gray-600">
                        Total Scholarships: {scholarships.length} | Showing: {filteredScholarships.length}
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Search and Filters */}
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
                        
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active Only</SelectItem>
                                <SelectItem value="inactive">Inactive Only</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={featuredFilter} onValueChange={setFeaturedFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by featured" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Scholarships</SelectItem>
                                <SelectItem value="featured">Featured Only</SelectItem>
                                <SelectItem value="not-featured">Not Featured</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Scholarships Table */}
                    {currentScholarships.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            No scholarships found matching your filters.
                        </div>
                    ) : (
                        <>
                            <div className="border rounded-lg overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12"></TableHead>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Sponsor</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Deadline</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {currentScholarships.map((scholarship) => (
                                            <TableRow key={scholarship.id}>
                                                <TableCell>
                                                    <button
                                                        onClick={() => toggleFeatured(scholarship)}
                                                        className="hover:opacity-70 transition-opacity"
                                                    >
                                                        <Star
                                                            className={`w-5 h-5 ${
                                                                scholarship.is_featured
                                                                    ? 'fill-yellow-400 text-yellow-400'
                                                                    : 'text-gray-300'
                                                            }`}
                                                        />
                                                    </button>
                                                </TableCell>
                                                <TableCell className="font-medium max-w-xs">
                                                    <div className="line-clamp-2">{scholarship.title}</div>
                                                </TableCell>
                                                <TableCell>{scholarship.sponsor || 'N/A'}</TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary">
                                                        {scholarship.award_amount_display}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {scholarship.deadline_at
                                                        ? format(new Date(scholarship.deadline_at), 'MMM d, yyyy')
                                                        : 'N/A'}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={scholarship.is_active ? 'default' : 'secondary'}
                                                        className={
                                                            scholarship.is_active
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-gray-100 text-gray-600'
                                                        }
                                                    >
                                                        {scholarship.is_active ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex gap-2 justify-end">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleEdit(scholarship)}
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => handleDelete(scholarship)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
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
                            )}
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Scholarship</DialogTitle>
                        <DialogDescription>
                            Make changes to the scholarship details below.
                        </DialogDescription>
                    </DialogHeader>
                    {editingScholarship && (
                        <ScholarshipForm
                            scholarship={editingScholarship}
                            onSuccess={handleEditSuccess}
                            onCancel={() => setShowEditDialog(false)}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}