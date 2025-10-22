import React, { useState, useEffect, useCallback } from 'react';
import { CommunityPartner } from '@/api/entities';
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
} from '@/components/ui/dialog';
import { 
    Plus, 
    Pencil, 
    Trash2, 
    Briefcase, 
    Loader2
} from 'lucide-react';
import { UploadFile } from '@/api/integrations';

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];

export default function ManageCommunityPartners() {
    const [user, setUser] = useState(null);
    const [partners, setPartners] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingPartner, setEditingPartner] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [formData, setFormData] = useState({
        organization_name: '',
        mission: '',
        website_url: '',
        contact_name: '',
        contact_phone: '',
        contact_email: '',
        address: '',
        city: '',
        state: '',
        logo_url: '',
        specialty_tags: [],
        is_active: true,
        display_order: 0
    });

    const loadPartners = useCallback(async () => {
        setIsLoading(true);
        try {
            const fetchedPartners = await CommunityPartner.list('display_order', 500);
            setPartners(fetchedPartners || []);
        } catch (error) {
            console.error('Error loading partners:', error);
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
            loadPartners();
        } catch (error) {
            console.error('Auth error:', error);
            window.location.href = '/Dashboard';
        }
    }, [loadPartners]);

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
            let logoUrl = formData.logo_url;
            
            if (imageFile) {
                const uploadResult = await UploadFile({ file: imageFile });
                logoUrl = uploadResult.file_url;
            }

            const partnerData = {
                ...formData,
                logo_url: logoUrl,
                specialty_tags: formData.specialty_tags.length > 0 ? formData.specialty_tags : []
            };

            if (editingPartner) {
                await CommunityPartner.update(editingPartner.id, partnerData);
            } else {
                await CommunityPartner.create(partnerData);
            }

            setIsDialogOpen(false);
            resetForm();
            loadPartners();
        } catch (error) {
            console.error('Error saving partner:', error);
            alert('Failed to save partner. Please try again.');
        }
        setIsSaving(false);
    };

    const handleEdit = (partner) => {
        setEditingPartner(partner);
        setFormData({
            organization_name: partner.organization_name || '',
            mission: partner.mission || '',
            website_url: partner.website_url || '',
            contact_name: partner.contact_name || '',
            contact_phone: partner.contact_phone || '',
            contact_email: partner.contact_email || '',
            address: partner.address || '',
            city: partner.city || '',
            state: partner.state || '',
            logo_url: partner.logo_url || '',
            specialty_tags: partner.specialty_tags || [],
            is_active: partner.is_active !== false,
            display_order: partner.display_order || 0
        });
        setImagePreview(partner.logo_url || null);
        setIsDialogOpen(true);
    };

    const handleDelete = async (partnerId) => {
        if (!confirm('Are you sure you want to delete this community partner?')) return;
        
        try {
            await CommunityPartner.delete(partnerId);
            loadPartners();
        } catch (error) {
            console.error('Error deleting partner:', error);
            alert('Failed to delete partner. Please try again.');
        }
    };

    const resetForm = () => {
        setEditingPartner(null);
        setFormData({
            organization_name: '',
            mission: '',
            website_url: '',
            contact_name: '',
            contact_phone: '',
            contact_email: '',
            address: '',
            city: '',
            state: '',
            logo_url: '',
            specialty_tags: [],
            is_active: true,
            display_order: 0
        });
        setImageFile(null);
        setImagePreview(null);
    };

    const handleSpecialtyTagsChange = (value) => {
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
                <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Briefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Community Partners</h1>
                    <p className="text-gray-600">Manage organizational partners and their information</p>
                </div>
            </div>

            <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 px-8 py-6">
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-3">
                            <span>All Community Partners ({partners.length})</span>
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                                {partners.filter(p => p.is_active).length} Active
                            </Badge>
                        </CardTitle>
                        <Button 
                            onClick={handleOpenDialog} 
                            className="bg-orange-600 hover:bg-orange-700 text-white shadow-lg"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Partner
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-8">
                    <div className="space-y-4">
                        {partners.map((partner) => (
                            <div
                                key={partner.id}
                                className="flex items-start justify-between p-6 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-all"
                            >
                                <div className="flex items-start gap-6 flex-1 pr-6">
                                    {partner.logo_url && (
                                        <img
                                            src={partner.logo_url}
                                            alt={partner.organization_name}
                                            className="w-16 h-16 rounded-lg object-contain border-2 border-gray-200 shadow-sm flex-shrink-0 bg-white p-2"
                                        />
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start gap-2 mb-1 flex-wrap">
                                            <h3 className="font-semibold text-gray-900 text-lg">{partner.organization_name}</h3>
                                            <Badge className={partner.is_active ? 'bg-green-100 text-green-800 border-green-300' : 'bg-gray-100 text-gray-800'}>
                                                {partner.is_active ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </div>
                                        {partner.mission && (
                                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">{partner.mission}</p>
                                        )}
                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                            {partner.city && partner.state && (
                                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                                    📍 {partner.city}, {partner.state}
                                                </span>
                                            )}
                                            {partner.specialty_tags && partner.specialty_tags.length > 0 && (
                                                <span className="text-xs text-gray-500">
                                                    🏆 {partner.specialty_tags.slice(0, 3).join(', ')}
                                                    {partner.specialty_tags.length > 3 && '...'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 flex-shrink-0">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleEdit(partner)}
                                        className="border-orange-300 text-orange-600 hover:bg-orange-50"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => handleDelete(partner.id)}
                                        className="border-red-300 text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                        
                        {partners.length === 0 && (
                            <div className="text-center py-12 text-gray-500">
                                <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                                <p className="text-lg font-medium mb-2">No community partners yet</p>
                                <p className="text-sm mb-4">Get started by adding your first community partner</p>
                                <Button 
                                    onClick={handleOpenDialog}
                                    className="bg-orange-600 hover:bg-orange-700 text-white"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Partner
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Dialog for Add/Edit Partner */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle className="text-xl font-bold">
                            {editingPartner ? 'Edit Community Partner' : 'Add New Community Partner'}
                        </DialogTitle>
                        <DialogDescription>
                            Fill in the details for the community partner organization
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-6 px-6 pb-6">
                        {/* Logo Upload */}
                        <div className="bg-gray-50 p-6 rounded-lg">
                            <label className="block text-sm font-semibold mb-3 text-gray-900">Organization Logo</label>
                            <div className="flex items-center gap-4">
                                {imagePreview && (
                                    <img src={imagePreview} alt="Logo Preview" className="w-24 h-24 rounded-lg object-contain border-4 border-white shadow-md bg-white" />
                                )}
                                <div className="flex-1">
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="cursor-pointer"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Recommended: PNG or SVG logo with transparent background</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Organization Name *</label>
                                <Input
                                    required
                                    value={formData.organization_name}
                                    onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                                    placeholder="e.g., National College Access Network"
                                    className="border-gray-300"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-900">Mission Statement *</label>
                            <Textarea
                                required
                                value={formData.mission}
                                onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
                                rows={4}
                                placeholder="Describe the organization's mission and what they offer..."
                                className="border-gray-300"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Website URL</label>
                                <Input
                                    type="url"
                                    value={formData.website_url}
                                    onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                                    placeholder="https://example.org"
                                    className="border-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Contact Email *</label>
                                <Input
                                    required
                                    type="email"
                                    value={formData.contact_email}
                                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                    placeholder="contact@example.org"
                                    className="border-gray-300"
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Contact Name</label>
                                <Input
                                    value={formData.contact_name}
                                    onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                                    placeholder="John Doe"
                                    className="border-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Contact Phone</label>
                                <Input
                                    type="tel"
                                    value={formData.contact_phone}
                                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                    placeholder="(555) 123-4567"
                                    className="border-gray-300"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-900">Address</label>
                            <Input
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="123 Main Street"
                                className="border-gray-300"
                            />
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

                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-900">Specialty Tags (comma-separated)</label>
                            <Input
                                placeholder="e.g., Scholarships, Mentorship, Career Development"
                                value={formData.specialty_tags.join(', ')}
                                onChange={(e) => handleSpecialtyTagsChange(e.target.value)}
                                className="border-gray-300"
                            />
                            <p className="text-xs text-gray-500 mt-1">Separate multiple specialties with commas</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-900">Display Order</label>
                                <Input
                                    type="number"
                                    value={formData.display_order}
                                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                                    className="border-gray-300"
                                />
                                <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
                            </div>
                            <div className="flex items-end">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm font-semibold text-gray-900">Active</span>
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
                                    editingPartner ? 'Update Partner' : 'Add Partner'
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}