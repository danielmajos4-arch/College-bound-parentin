import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { RecommendationRequest } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Plus, Users, MoreVertical, Edit, Trash2, Loader2, Gift } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Calendar } from "@/components/ui/calendar";
import { format } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';

export default function RecommendationTracker() {
    const [requests, setRequests] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingRequest, setEditingRequest] = useState(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            setUser(currentUser);
            const userRequests = await RecommendationRequest.filter({ user_id: currentUser.id }, '-due_date');
            setRequests(userRequests);
        } catch (error) {
            console.error("Error loading recommendation requests:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleFormSubmit = async (formData) => {
        if (!user) return;

        try {
            if (editingRequest) {
                await RecommendationRequest.update(editingRequest.id, { ...formData, user_id: user.id });
            } else {
                await RecommendationRequest.create({ ...formData, user_id: user.id });
            }
            setEditingRequest(null);
            setIsDialogOpen(false);
            await loadData();
        } catch (error) {
            console.error("Error saving request:", error);
        }
    };
    
    const handleEdit = (request) => {
        setEditingRequest(request);
        setIsDialogOpen(true);
    };

    const handleDelete = async (requestId) => {
        if (window.confirm("Are you sure you want to delete this request?")) {
            try {
                await RecommendationRequest.delete(requestId);
                await loadData();
            } catch (error) {
                console.error("Error deleting request:", error);
            }
        }
    };
    
    const handleThankYouToggle = async (request) => {
        try {
            await RecommendationRequest.update(request.id, { thank_you_sent: !request.thank_you_sent });
            await loadData();
        } catch(error) {
            console.error("Error updating thank you status", error);
        }
    };
    
    const AddEditRequestForm = ({ onSubmit, initialData }) => {
        const [formData, setFormData] = useState(initialData || {
            recommender_name: '',
            recommender_email: '',
            recommender_title: '',
            associated_application: '',
            due_date: '',
            status: 'Planning',
            thank_you_sent: false
        });
        const [isSubmitting, setIsSubmitting] = useState(false);

        const handleChange = (field, value) => {
            setFormData(prev => ({ ...prev, [field]: value }));
        };

        const handleSubmit = async (e) => {
            e.preventDefault();
            setIsSubmitting(true);
            await onSubmit(formData);
            setIsSubmitting(false);
        };

        return (
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label htmlFor="recommender_name">Recommender Name</Label>
                        <Input id="recommender_name" value={formData.recommender_name} onChange={e => handleChange('recommender_name', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="recommender_title">Title / Subject</Label>
                        <Input id="recommender_title" value={formData.recommender_title} onChange={e => handleChange('recommender_title', e.target.value)} />
                    </div>
                </div>
                <div className="space-y-1">
                    <Label htmlFor="recommender_email">Recommender Email</Label>
                    <Input id="recommender_email" type="email" value={formData.recommender_email} onChange={e => handleChange('recommender_email', e.target.value)} />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="associated_application">For College/Scholarship</Label>
                    <Input id="associated_application" value={formData.associated_application} onChange={e => handleChange('associated_application', e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label>Due Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start text-left font-normal">
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {formData.due_date ? format(new Date(formData.due_date), 'PPP') : 'Pick a date'}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar mode="single" selected={formData.due_date ? new Date(formData.due_date) : null} onSelect={date => handleChange('due_date', date)} initialFocus />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-1">
                        <Label>Status</Label>
                        <Select value={formData.status} onValueChange={value => handleChange('status', value)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Planning">Planning</SelectItem>
                                <SelectItem value="Requested">Requested</SelectItem>
                                <SelectItem value="Submitted">Submitted</SelectItem>
                                <SelectItem value="Cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingRequest ? 'Save Changes' : 'Add Request')}
                    </Button>
                </DialogFooter>
            </form>
        );
    };

    const statusColors = {
        Planning: "bg-gray-100 text-gray-800",
        Requested: "bg-blue-100 text-blue-800",
        Submitted: "bg-green-100 text-green-800",
        Cancelled: "bg-red-100 text-red-800",
    };

    return (
        <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Recommendation Requests</CardTitle>
                <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setEditingRequest(null); }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" /> Add Request
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingRequest ? 'Edit' : 'Add'} Recommendation Request</DialogTitle>
                        </DialogHeader>
                        <AddEditRequestForm onSubmit={handleFormSubmit} initialData={editingRequest} />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                     <div className="text-center p-8"><Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" /><p className="text-gray-500 mt-2">Loading requests...</p></div>
                ) : requests.length === 0 ? (
                    <div className="text-center p-8 border-2 border-dashed rounded-lg">
                        <Users className="w-12 h-12 text-gray-300 mx-auto" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">Track your recommendation letters</h3>
                        <p className="mt-1 text-sm text-gray-500">Add requests to stay organized and follow up on time.</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Recommender</TableHead>
                                <TableHead>For</TableHead>
                                <TableHead>Due Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Thank You Sent</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {requests.map((req) => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-medium">
                                        <div>{req.recommender_name}</div>
                                        <div className="text-xs text-gray-500">{req.recommender_title}</div>
                                    </TableCell>
                                    <TableCell>{req.associated_application}</TableCell>
                                    <TableCell>{format(new Date(req.due_date), 'MMM d, yyyy')}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className={statusColors[req.status]}>{req.status}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Checkbox checked={req.thank_you_sent} onCheckedChange={() => handleThankYouToggle(req)} />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onClick={() => handleEdit(req)}><Edit className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleThankYouToggle(req)}><Gift className="w-4 h-4 mr-2" /> Toggle Thank You</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDelete(req.id)} className="text-red-600"><Trash2 className="w-4 h-4 mr-2" /> Delete</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}