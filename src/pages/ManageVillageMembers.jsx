
import React, { useState, useEffect, useCallback } from 'react';
import { CBPTeamMember } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { 
    Plus, 
    Pencil, 
    Trash2, 
    Users, 
    Loader2,
    Upload
} from 'lucide-react';
import { UploadFile } from '@/api/integrations';

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];

const TEAM_CATEGORIES = ["College Prep Expert", "CBP Mom", "Scholarship Coach", "Financial Coach", "Test Prep Coach"];

export default function ManageVillageMembers() {
    const [user, setUser] = useState(null);
    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingMember, setEditingMember] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        title: '',
        bio: '',
        team_category: 'CBP Mom',
        linkedin: '',
        image: '',
        order: 0,
        status: 'active',
        is_featured: false,
        connection_type: 'linkedin',
        state: '',
        city: '',
        specialty_tags: []
    });

    const loadMembers = useCallback(async () => {
        setIsLoading(true);
        try {
            const fetchedMembers = await CBPTeamMember.list('order', 500);
            setMembers(fetchedMembers || []);
        } catch (error) {
            console.error('Error loading members:', error);
        }
        setIsLoading(false);
    }, []);

    const checkAuth = useCallback(async () => {
        try {
            const currentUser = await User.me();
            if (currentUser.role !== 'admin') {
                window.location.href = '/Dashboard';
                return;
            }
            setUser(currentUser);
            loadMembers();
        } catch (error) {
            console.error('Auth error:', error);
            window.location.href = '/Dashboard';
        }
    }, [loadMembers]);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            let imageUrl = formData.image;
            
            // Upload image if a new one was selected
            if (imageFile) {
                const uploadResult = await UploadFile({ file: imageFile });
                imageUrl = uploadResult.file_url;
            }

            const memberData = {
                ...formData,
                image: imageUrl,
                specialty_tags: formData.specialty_tags.length > 0 ? formData.specialty_tags : []
            };

            if (editingMember) {
                await CBPTeamMember.update(editingMember.id, memberData);
            } else {
                await CBPTeamMember.create(memberData);
            }

            setIsDialogOpen(false);
            resetForm();
            loadMembers();
        } catch (error) {
            console.error('Error saving member:', error);
            alert('Failed to save member. Please try again.');
        }
        setIsSaving(false);
    };

    const handleEdit = (member) => {
        setEditingMember(member);
        setFormData({
            name: member.name || '',
            title: member.title || '',
            bio: member.bio || '',
            team_category: member.team_category || 'CBP Mom',
            linkedin: member.linkedin || '',
            image: member.image || '',
            order: member.order || 0,
            status: member.status || 'active',
            is_featured: member.is_featured || false,
            connection_type: member.connection_type || 'linkedin',
            state: member.state || '',
            city: member.city || '',
            specialty_tags: member.specialty_tags || []
        });
        setImagePreview(member.image || null);
        setIsDialogOpen(true);
    };

    const handleDelete = async (memberId) => {
        if (!confirm('Are you sure you want to delete this member?')) return;
        
        try {
            await CBPTeamMember.delete(memberId);
            loadMembers();
        } catch (error) {
            console.error('Error deleting member:', error);
            alert('Failed to delete member. Please try again.');
        }
    };

    const resetForm = () => {
        setEditingMember(null);
        setFormData({
            name: '',
            title: '',
            bio: '',
            team_category: 'CBP Mom',
            linkedin: '',
            image: '',
            order: 0,
            status: 'active',
            is_featured: false,
            connection_type: 'linkedin',
            state: '',
            city: '',
            specialty_tags: []
        });
        setImageFile(null);
        setImagePreview(null);
    };

    const handleSpecialtyTagsChange = (value) => {
        // Convert comma-separated string to array
        const tags = value.split(',').map(t => t.trim()).filter(Boolean);
        setFormData({ ...formData, specialty_tags: tags });
    };

    const handleOpenDialog = () => {
        resetForm();
        setIsDialogOpen(true);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-6">
            <div className="flex items-center gap-3 px-2">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-600 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Village Members</h1>
                    <p className="text-gray-600">Manage team members, experts, moms, and partners</p>
                </div>
            </div>

            <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 px-8 py-6">
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-3">
                            <span>All Members ({members.length})</span>
                            <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                                {members.filter(m => m.status === 'active').length} Active
                            </Badge>
                        </CardTitle>
                        <Button 
                            onClick={handleOpenDialog}
                            className="bg-orange-600 hover:bg-orange-700 text-white shadow-lg"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Member
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-8">
                    <div className="space-y-4">
                        {members.map((member) => (
                            <div
                                key={member.id}
                                className="flex items-start justify-between p-6 border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 transition-all"
                            >
                                <div className="flex items-start gap-6 flex-1 pr-6">
                                    <img
                                        src={member.image || 'https://via.placeholder.com/64'}
                                        alt={member.name}
                                        className="w-16 h-16 rounded-full object-cover border-2 border-orange-200 shadow-sm flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start gap-2 mb-1 flex-wrap">
                                            <h3 className="font-semibold text-gray-900 text-lg">{member.name}</h3>
                                            {member.is_featured && (
                                                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">Featured</Badge>
                                            )}
                                            <Badge className={member.status === 'active' ? 'bg-green-100 text-green-800 border-green-300' : 'bg-gray-100 text-gray-800'}>
                                                {member.status}
                                            </Badge>
                                        </div>
                                        {member.title && (
                                            <p className="text-sm text-gray-600 mb-2">{member.title}</p>
                                        )}
                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                            <Badge variant="outline" className="border-orange-300 text-orange-700">{member.team_category}</Badge>
                                            {member.state && (
                                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                                    📍 {member.city && `${member.city}, `}{member.state}
                                                </span>
                                            )}
                                            {member.specialty_tags && member.specialty_tags.length > 0 && (
                                                <span className="text-xs text-gray-500">
                                                    🏆 {member.specialty_tags.slice(0, 3).join(', ')}
                                                    {member.specialty_tags.length > 3 && '...'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 flex-shrink-0">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleEdit(member)}
                                        className="border-orange-300 text-orange-600 hover:bg-orange-50"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleDelete(member.id)}
                                        className="border-red-300 text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                        
                        {members.length === 0 && (
                            <div className="text-center py-12 text-gray-500">
                                <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                                <p className="text-lg font-medium mb-2">No members yet</p>
                                <p className="text-sm mb-4">Get started by adding your first village member</p>
                                <Button 
                                    onClick={handleOpenDialog}
                                    className="bg-orange-600 hover:bg-orange-700 text-white"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Member
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Dialog for Add/Edit Member */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader className="px-6 pt-6">
                            <DialogTitle className="text-xl font-bold">
                                {editingMember ? 'Edit Member' : 'Add New Member'}
                            </DialogTitle>
                            <DialogDescription>
                                Fill in the details for the village member
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-6 px-6 pb-6">
                            {/* Image Upload */}
                            <div className="bg-gray-50 p-6 rounded-lg">
                                <label className="block text-sm font-semibold mb-3 text-gray-900">Profile Photo</label>
                                <div className="flex items-center gap-4">
                                    {imagePreview && (
                                        <img src={imagePreview} alt="Preview" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                                    )}
                                    <div className="flex-1">
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="cursor-pointer"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Recommended: Square image, at least 400x400px</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">Name *</label>
                                    <Input
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="John Doe"
                                        className="border-gray-300"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">Title</label>
                                    <Input
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="Senior College Admissions Consultant"
                                        className="border-gray-300"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Bio</label>
                                <Textarea
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    rows={4}
                                    placeholder="Tell us about this member's background and expertise..."
                                    className="border-gray-300"
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">Category *</label>
                                    <Select
                                        value={formData.team_category}
                                        onValueChange={(value) => setFormData({ ...formData, team_category: value })}
                                    >
                                        <SelectTrigger className="border-gray-300">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TEAM_CATEGORIES.map(cat => (
                                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">State</label>
                                    <Select
                                        value={formData.state}
                                        onValueChange={(value) => setFormData({ ...formData, state: value })}
                                    >
                                        <SelectTrigger className="border-gray-300">
                                            <SelectValue placeholder="Select state" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {US_STATES.map(state => (
                                                <SelectItem key={state} value={state}>{state}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">City</label>
                                    <Input
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        placeholder="Chicago"
                                        className="border-gray-300"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">Connection Type</label>
                                    <Select
                                        value={formData.connection_type}
                                        onValueChange={(value) => setFormData({ ...formData, connection_type: value })}
                                    >
                                        <SelectTrigger className="border-gray-300">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="linkedin">LinkedIn</SelectItem>
                                            <SelectItem value="website">Website</SelectItem>
                                            <SelectItem value="email">Email</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Connection URL</label>
                                <Input
                                    type="url"
                                    placeholder="https://linkedin.com/in/username or email@example.com"
                                    value={formData.linkedin}
                                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                                    className="border-gray-300"
                                />
                                <p className="text-xs text-gray-500 mt-1">LinkedIn profile, website URL, or mailto: link</p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Specialty Tags (comma-separated)</label>
                                <Input
                                    placeholder="e.g., FAFSA, Essays, STEM, HBCUs, Financial Aid"
                                    value={formData.specialty_tags.join(', ')}
                                    onChange={(e) => handleSpecialtyTagsChange(e.target.value)}
                                    className="border-gray-300"
                                />
                                <p className="text-xs text-gray-500 mt-1">Separate multiple specialties with commas</p>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">Display Order</label>
                                    <Input
                                        type="number"
                                        value={formData.order}
                                        onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                                        className="border-gray-300"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2 text-gray-900">Status</label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(value) => setFormData({ ...formData, status: value })}
                                    >
                                        <SelectTrigger className="border-gray-300">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-end">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_featured}
                                            onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                                            className="w-4 h-4"
                                        />
                                        <span className="text-sm font-semibold text-gray-900">Featured</span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-6 border-t mt-6">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsDialogOpen(false)}
                                    className="border-gray-300 px-6"
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    disabled={isSaving}
                                    className="bg-orange-600 hover:bg-orange-700 text-white min-w-[140px] shadow-lg px-6"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        editingMember ? 'Update Member' : 'Add Member'
                                    )}
                                </Button>
                            </div>
                        </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
