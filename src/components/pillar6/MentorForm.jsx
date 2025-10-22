import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';

export default function MentorForm({ isOpen, onClose, onSave, mentor }) {
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (mentor) {
            // Format dates for input fields
            const formattedMentor = { ...mentor };
            if (mentor.last_meeting) {
                formattedMentor.last_meeting = new Date(mentor.last_meeting).toISOString().slice(0, 16);
            }
            if (mentor.next_meeting) {
                formattedMentor.next_meeting = new Date(mentor.next_meeting).toISOString().slice(0, 16);
            }
            setFormData(formattedMentor);
        } else {
            setFormData({
                mentor_name: '',
                role: '',
                organization: '',
                email: '',
                phone: '',
                field: '',
                notes: '',
                last_meeting: '',
                next_meeting: '',
            });
        }
    }, [mentor, isOpen]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSave = () => {
        const dataToSave = { ...formData };
        // Convert dates back to proper format if they exist
        if (dataToSave.last_meeting) {
            dataToSave.last_meeting = new Date(dataToSave.last_meeting).toISOString();
        }
        if (dataToSave.next_meeting) {
            dataToSave.next_meeting = new Date(dataToSave.next_meeting).toISOString();
        }
        onSave(dataToSave);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{mentor ? 'Edit Mentor' : 'Add New Mentor'}</DialogTitle>
                    <DialogDescription>
                        Track your professional connections and mentors here.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="mentor_name" className="text-right">Name</Label>
                        <Input id="mentor_name" value={formData.mentor_name || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="role" className="text-right">Role</Label>
                        <Input id="role" value={formData.role || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="organization" className="text-right">Organization</Label>
                        <Input id="organization" value={formData.organization || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">Email</Label>
                        <Input id="email" type="email" value={formData.email || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="phone" className="text-right">Phone</Label>
                        <Input id="phone" value={formData.phone || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="field" className="text-right">Field</Label>
                        <Input id="field" value={formData.field || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="last_meeting" className="text-right">Last Meeting</Label>
                        <Input id="last_meeting" type="datetime-local" value={formData.last_meeting || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="next_meeting" className="text-right">Next Meeting</Label>
                        <Input id="next_meeting" type="datetime-local" value={formData.next_meeting || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="notes" className="text-right mt-2">Notes</Label>
                        <Textarea id="notes" value={formData.notes || ''} onChange={handleChange} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="button" onClick={handleSave}>Save Mentor</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}