import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { MentorshipTracker as Mentor } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, Edit, Trash2, MoreHorizontal, FileDown } from 'lucide-react';
import MentorForm from './MentorForm';
import { format } from 'date-fns';

export default function MentorshipTracker({ openAddMentor, onAddMentorOpened }) {
    const [user, setUser] = useState(null);
    const [mentors, setMentors] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedMentor, setSelectedMentor] = useState(null);

    const loadData = useCallback(async () => {
        try {
            const userData = await User.me();
            setUser(userData);
            const mentorData = await Mentor.filter({ user_id: userData.id });
            setMentors(mentorData);
        } catch (error) {
            console.error("Error loading mentorship data:", error);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    useEffect(() => {
        if (openAddMentor) {
            handleAddMentor();
            onAddMentorOpened();
        }
    }, [openAddMentor, onAddMentorOpened]);

    const handleAddMentor = () => {
        setSelectedMentor(null);
        setIsFormOpen(true);
    };

    const handleEditMentor = (mentor) => {
        setSelectedMentor(mentor);
        setIsFormOpen(true);
    };

    const handleDeleteMentor = async (mentorId) => {
        if (window.confirm("Are you sure you want to delete this mentor?")) {
            await Mentor.delete(mentorId);
            loadData();
            if (window.analytics) {
                window.analytics.track('mentorship_deleted', { mentor_id: mentorId });
            }
        }
    };

    const handleSaveMentor = async (formData) => {
        const dataToSave = { ...formData, user_id: user.id };
        if (selectedMentor) {
            await Mentor.update(selectedMentor.id, dataToSave);
            if (window.analytics) {
                window.analytics.track('mentorship_updated', { mentor_id: selectedMentor.id });
            }
        } else {
            const newMentor = await Mentor.create(dataToSave);
            if (window.analytics) {
                window.analytics.track('mentorship_added', { mentor_name: newMentor.mentor_name });
            }
        }
        setIsFormOpen(false);
        loadData();
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return format(new Date(dateString), 'PP');
    };

    const exportToCSV = () => {
        const headers = ['Name', 'Role', 'Organization', 'Field', 'Email', 'Phone', 'Last Meeting', 'Next Meeting', 'Notes'];
        const rows = mentors.map(m => [
            m.mentor_name, m.role, m.organization, m.field, m.email, m.phone, 
            m.last_meeting ? formatDate(m.last_meeting) : '',
            m.next_meeting ? formatDate(m.next_meeting) : '',
            `"${m.notes?.replace(/"/g, '""') || ''}"`
        ].join(','));
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "mentorship_tracker.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Mentorship Tracker</CardTitle>
                        <CardDescription>Manage your network of mentors and professional contacts.</CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={exportToCSV}>
                            <FileDown className="w-4 h-4 mr-2"/>
                            Export
                        </Button>
                        <Button size="sm" onClick={handleAddMentor}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Mentor
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Organization</TableHead>
                            <TableHead>Field</TableHead>
                            <TableHead>Last Meeting</TableHead>
                            <TableHead>Next Meeting</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mentors.map(mentor => (
                            <TableRow key={mentor.id}>
                                <TableCell className="font-medium">{mentor.mentor_name}</TableCell>
                                <TableCell>{mentor.role}</TableCell>
                                <TableCell>{mentor.organization || 'N/A'}</TableCell>
                                <TableCell>{mentor.field || 'N/A'}</TableCell>
                                <TableCell>{formatDate(mentor.last_meeting)}</TableCell>
                                <TableCell>{formatDate(mentor.next_meeting)}</TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleEditMentor(mentor)}>
                                                <Edit className="w-4 h-4 mr-2" /> Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleDeleteMentor(mentor.id)} className="text-red-500">
                                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {mentors.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No mentors added yet. Click "Add Mentor" to start.</p>
                )}
            </CardContent>
            <MentorForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSave={handleSaveMentor} mentor={selectedMentor} />
        </Card>
    );
}