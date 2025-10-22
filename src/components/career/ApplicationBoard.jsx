import React, { useState, useMemo } from 'react';
import { ApplicationTracker } from '@/api/entities';
import { Opportunity } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Calendar, MapPin, Building, ExternalLink, Plus, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const STATUS_COLUMNS = [
    { id: 'saved', title: 'Saved', color: 'bg-gray-100 text-gray-800' },
    { id: 'applied', title: 'Applied', color: 'bg-blue-100 text-blue-800' },
    { id: 'interview', title: 'Interview', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'offer', title: 'Offer', color: 'bg-green-100 text-green-800' },
    { id: 'rejected', title: 'Not Selected', color: 'bg-red-100 text-red-800' }
];

export default function ApplicationBoard({ applications, opportunities, onApplicationUpdate }) {
    const [editingApp, setEditingApp] = useState(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

    const applicationsByStatus = useMemo(() => {
        const grouped = {};
        STATUS_COLUMNS.forEach(col => {
            grouped[col.id] = applications.filter(app => app.status === col.id);
        });
        return grouped;
    }, [applications]);

    const getOpportunity = (opportunityId) => {
        return opportunities.find(opp => opp.id === opportunityId);
    };

    const handleStatusChange = async (application, newStatus) => {
        try {
            const updateData = { 
                ...application, 
                status: newStatus 
            };

            // Add timestamp for certain status changes
            if (newStatus === 'applied' && !application.applied_on) {
                updateData.applied_on = new Date().toISOString().split('T')[0];
            } else if (newStatus === 'interview' && !application.interview_on) {
                updateData.interview_on = new Date().toISOString().split('T')[0];
            } else if (newStatus === 'offer' && !application.offer_on) {
                updateData.offer_on = new Date().toISOString().split('T')[0];
            }

            const updated = await ApplicationTracker.update(application.id, updateData);
            onApplicationUpdate(updated);
            toast.success("Application status updated!");
        } catch (error) {
            console.error("Error updating application:", error);
            toast.error("Failed to update application status.");
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const updated = await ApplicationTracker.update(editingApp.id, editingApp);
            onApplicationUpdate(updated);
            setIsEditDialogOpen(false);
            setEditingApp(null);
            toast.success("Application updated!");
        } catch (error) {
            console.error("Error updating application:", error);
            toast.error("Failed to update application.");
        }
    };

    const ApplicationCard = ({ application }) => {
        const opportunity = getOpportunity(application.opportunity_id);
        if (!opportunity) return null;

        return (
            <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -2 }}
                className="mb-3"
            >
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                                <h4 className="font-semibold text-sm line-clamp-2">{opportunity.title}</h4>
                                <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                                    <Building className="w-3 h-3" />
                                    {opportunity.company}
                                </p>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setEditingApp(application);
                                    setIsEditDialogOpen(true);
                                }}
                            >
                                <Edit2 className="w-3 h-3" />
                            </Button>
                        </div>

                        <div className="space-y-2 text-xs text-gray-500">
                            {opportunity.location && (
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    <span>{opportunity.location}</span>
                                </div>
                            )}
                            {application.applied_on && (
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    <span>Applied: {new Date(application.applied_on).toLocaleDateString()}</span>
                                </div>
                            )}
                            {application.next_action_label && (
                                <div className="text-orange-600 font-medium">
                                    Next: {application.next_action_label}
                                    {application.next_action_due && ` (${new Date(application.next_action_due).toLocaleDateString()})`}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between items-center mt-3">
                            <div className="flex gap-1">
                                <Badge variant="outline" className="text-xs">
                                    {opportunity.type}
                                </Badge>
                            </div>
                            <a href={opportunity.apply_url} target="_blank" rel="noopener noreferrer">
                                <Button variant="ghost" size="sm">
                                    <ExternalLink className="w-3 h-3" />
                                </Button>
                            </a>
                        </div>

                        {/* Status Change Buttons */}
                        <div className="flex gap-1 mt-3">
                            {STATUS_COLUMNS.map(col => (
                                col.id !== application.status && (
                                    <Button
                                        key={col.id}
                                        variant="outline"
                                        size="sm"
                                        className="text-xs px-2 py-1 h-auto"
                                        onClick={() => handleStatusChange(application, col.id)}
                                    >
                                        → {col.title}
                                    </Button>
                                )
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Application Pipeline</h2>
                <div className="text-sm text-gray-600">
                    {applications.length} total applications
                </div>
            </div>

            {/* Kanban Board */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {STATUS_COLUMNS.map(column => (
                    <div key={column.id} className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-sm">{column.title}</h3>
                            <Badge className={`text-xs ${column.color}`}>
                                {applicationsByStatus[column.id]?.length || 0}
                            </Badge>
                        </div>
                        
                        <div className="min-h-[400px] space-y-3">
                            {applicationsByStatus[column.id]?.map(app => (
                                <ApplicationCard key={app.id} application={app} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {applications.length === 0 && (
                <Card className="p-8 text-center">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No applications yet</h3>
                    <p className="text-gray-600 mb-4">Start by searching and saving opportunities you're interested in.</p>
                    <Button>Find Opportunities</Button>
                </Card>
            )}

            {/* Edit Application Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Application</DialogTitle>
                    </DialogHeader>
                    {editingApp && (
                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="applied_on">Applied Date</Label>
                                    <Input
                                        id="applied_on"
                                        type="date"
                                        value={editingApp.applied_on || ''}
                                        onChange={(e) => setEditingApp(prev => ({ ...prev, applied_on: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="interview_on">Interview Date</Label>
                                    <Input
                                        id="interview_on"
                                        type="date"
                                        value={editingApp.interview_on || ''}
                                        onChange={(e) => setEditingApp(prev => ({ ...prev, interview_on: e.target.value }))}
                                    />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="next_action">Next Action</Label>
                                    <Input
                                        id="next_action"
                                        placeholder="e.g., Follow up with recruiter"
                                        value={editingApp.next_action_label || ''}
                                        onChange={(e) => setEditingApp(prev => ({ ...prev, next_action_label: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="next_due">Due Date</Label>
                                    <Input
                                        id="next_due"
                                        type="date"
                                        value={editingApp.next_action_due || ''}
                                        onChange={(e) => setEditingApp(prev => ({ ...prev, next_action_due: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    placeholder="Interview feedback, recruiter contacts, etc."
                                    value={editingApp.notes || ''}
                                    onChange={(e) => setEditingApp(prev => ({ ...prev, notes: e.target.value }))}
                                />
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit">Save Changes</Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}