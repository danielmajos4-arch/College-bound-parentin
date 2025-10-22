
import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Users,
    UserCog,
    ShieldCheck,
    Pencil,
    Trash2,
    Search,
    Loader2,
    AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';

import FamilyStructureTab from '../components/admin/FamilyStructureTab';
import RolesAccessTab from '../components/admin/RolesAccessTab';

export default function UserAndFamilyManagement() {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'users';
    const [currentAdmin, setCurrentAdmin] = useState(null);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    // All Users tab state
    const [users, setUsers] = useState([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [membershipFilter, setMembershipFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);

    // Edit user panel state
    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [isSavingUser, setIsSavingUser] = useState(false);

    // Delete user modal state
    const [deletingUser, setDeletingUser] = useState(null);
    const [deleteConfirmEmail, setDeleteConfirmEmail] = useState('');
    const [isDeletingUser, setIsDeletingUser] = useState(false);

    useEffect(() => {
        checkAdminAuth();
    }, []);

    useEffect(() => {
        if (currentAdmin && activeTab === 'users') {
            loadUsers();
        }
    }, [currentAdmin, activeTab, searchQuery, roleFilter, membershipFilter, currentPage, pageSize]);

    const checkAdminAuth = async () => {
        setIsLoadingAuth(true);
        try {
            const admin = await base44.auth.me();
            // Assuming `base44.auth.me()` returns an object with a 'role' property for built-in roles
            if (admin.role !== 'admin') {
                toast.error('Unauthorized: Admin access required');
                window.location.href = '/Dashboard';
                return;
            }
            setCurrentAdmin(admin);
        } catch (error) {
            console.error('Auth error:', error);
            toast.error('Authentication failed');
            window.location.href = '/Dashboard';
        }
        setIsLoadingAuth(false);
    };

    const loadUsers = async () => {
        setIsLoadingUsers(true);
        try {
            // Assuming base44.entities.User is available through base44Client
            let allUsers = await base44.entities.User.filter({});

            // Apply filters
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                allUsers = allUsers.filter(u =>
                    u.full_name?.toLowerCase().includes(query) ||
                    u.email?.toLowerCase().includes(query)
                );
            }

            if (roleFilter !== 'all') {
                allUsers = allUsers.filter(u => u.user_role === roleFilter);
            }

            if (membershipFilter !== 'all') {
                allUsers = allUsers.filter(u => u.membership_level === membershipFilter);
            }

            // Sort by created_date descending
            allUsers.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

            // Pagination
            const start = (currentPage - 1) * pageSize;
            const paginatedUsers = allUsers.slice(start, start + pageSize);

            setUsers(paginatedUsers);
        } catch (error) {
            console.error('Error loading users:', error);
            toast.error('Failed to load users');
        }
        setIsLoadingUsers(false);
    };

    const handleTabChange = (newTab) => {
        setSearchParams({ tab: newTab });
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setEditForm({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            email: user.email || '',
            phone: user.phone || '',
            user_role: user.user_role || 'Parent',
            membership_level: user.membership_level || 'free',
        });
    };

    const handleSaveUser = async () => {
        if (!editingUser) return;

        // Validation
        if (!editForm.first_name?.trim() || !editForm.last_name?.trim()) {
            toast.error('First and last name are required');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(editForm.email)) {
            toast.error('Invalid email format');
            return;
        }

        // Determine the target built-in role based on the application-specific user_role
        const adminRoles = ['Admin', 'SuperAdmin']; // Define which app roles map to built-in 'admin'
        const targetBuiltinRole = adminRoles.includes(editForm.user_role) ? 'admin' : 'user';

        // Prevent demoting the last admin (checks against built-in 'role' property)
        if (editingUser.role === 'admin' && targetBuiltinRole !== 'admin') {
            const allUsers = await base44.entities.User.filter({});
            const adminCount = allUsers.filter(u => u.role === 'admin').length; // Assuming 'role' property exists for built-in role
            if (adminCount <= 1) {
                toast.error("You're attempting to remove the last Admin. Add another Admin first.");
                return;
            }
        }

        // Prevent self-demotion (checks against current admin's ID and built-in 'role' property)
        if (editingUser.id === currentAdmin.id && editingUser.role === 'admin' && targetBuiltinRole !== 'admin') {
            toast.error('You cannot demote yourself from Admin role');
            return;
        }

        setIsSavingUser(true);
        try {
            // Step 1: Update the User entity's custom properties
            await base44.entities.User.update(editingUser.id, {
                first_name: editForm.first_name,
                last_name: editForm.last_name,
                email: editForm.email,
                phone: editForm.phone,
                user_role: editForm.user_role,
                membership_level: editForm.membership_level,
            });
            
            // Step 2: Invoke the cloud function to synchronize built-in roles
            const syncResponse = await base44.functions.invoke('syncUserRole', {
                user_id: editingUser.id,
                builtInRole: targetBuiltinRole, // The desired built-in role (admin/user)
                userRole: editForm.user_role, // The application-specific role (Admin/Parent/Student)
                sync_reason: 'user_edit_panel_save'
            });

            if (syncResponse && syncResponse.data && syncResponse.data.success) {
                toast.success('User updated and roles synced successfully');
                // If the current admin's own role was changed, refresh their session and local state
                if (editingUser.id === currentAdmin.id) {
                    await base44.auth.refreshSession();
                    const updatedMe = await base44.auth.me();
                    setCurrentAdmin(updatedMe);
                }
            } else {
                // If the user entity update succeeded but role sync failed
                const errorMessage = syncResponse?.data?.error || 'Unknown error during role synchronization.';
                toast.warning(`User data updated, but role synchronization failed: ${errorMessage}`);
            }
            
            setEditingUser(null);
            loadUsers(); // Reload users to reflect changes
        } catch (error) {
            console.error('Error updating user or syncing roles:', error);
            let errorMsg = 'Failed to update user or synchronize roles';
            if (error.response?.data?.details) {
                errorMsg += `: ${error.response.data.details}`;
            } else if (error.message) {
                errorMsg += `: ${error.message}`;
            }
            toast.error(errorMsg);
        }
        setIsSavingUser(false);
    };

    const handleViewFamily = (user) => {
        if (!user.family_id) {
            toast.error('User has no associated family');
            return;
        }
        setSearchParams({ tab: 'family', familyId: user.family_id });
    };

    const handleDeleteUser = (user) => {
        // Prevent self-deletion
        if (user.id === currentAdmin.id) {
            toast.error('You cannot delete yourself');
            return;
        }

        setDeletingUser(user);
        setDeleteConfirmEmail('');
    };

    const confirmDeleteUser = async () => {
        if (!deletingUser) return;

        if (deleteConfirmEmail !== deletingUser.email) {
            toast.error('Email does not match. Deletion cancelled.');
            return;
        }

        setIsDeletingUser(true);
        try {
            // Deleting the User entity; assume Base44 handles cascading role cleanup
            await base44.entities.User.delete(deletingUser.id);
            toast.success('User deleted successfully');
            
            setDeletingUser(null);
            setDeleteConfirmEmail('');
            loadUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
            toast.error('Failed to delete user');
        }
        setIsDeletingUser(false);
    };

    if (isLoadingAuth) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                    <UserCog className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">User & Family Management</h1>
                    <p className="text-gray-600">Search, edit, and audit users, families, and roles in one place</p>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={handleTabChange}>
                <TabsList className="grid w-full grid-cols-3 max-w-2xl">
                    <TabsTrigger value="users">
                        <Users className="w-4 h-4 mr-2" />
                        All Users
                    </TabsTrigger>
                    <TabsTrigger value="family">
                        <Users className="w-4 h-4 mr-2" />
                        Family Structure
                    </TabsTrigger>
                    <TabsTrigger value="roles">
                        <ShieldCheck className="w-4 h-4 mr-2" />
                        Roles & Access
                    </TabsTrigger>
                </TabsList>

                {/* Tab 1: All Users */}
                <TabsContent value="users" className="mt-6 space-y-6">
                    <Card>
                        <CardContent className="pt-6">
                            {/* Search and Filters */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="md:col-span-2">
                                    <Label htmlFor="search">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            id="search"
                                            placeholder="Search by name or email..."
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="role-filter">Role</Label>
                                    <Select value={roleFilter} onValueChange={(val) => { setRoleFilter(val); setCurrentPage(1); }}>
                                        <SelectTrigger id="role-filter">
                                            <SelectValue placeholder="All Roles" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Roles</SelectItem>
                                            <SelectItem value="Admin">Admin</SelectItem>
                                            <SelectItem value="Parent">Parent</SelectItem>
                                            <SelectItem value="Student">Student</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="membership-filter">Membership</Label>
                                    <Select value={membershipFilter} onValueChange={(val) => { setMembershipFilter(val); setCurrentPage(1); }}>
                                        <SelectTrigger id="membership-filter">
                                            <SelectValue placeholder="All Levels" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Levels</SelectItem>
                                            <SelectItem value="free">Free</SelectItem>
                                            <SelectItem value="premium">Premium</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                            {/* Users Table */}
                            {isLoadingUsers ? (
                                <div className="flex justify-center items-center py-12">
                                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                                </div>
                            ) : users.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                    <p className="font-medium">No users found</p>
                                    <p className="text-sm">Adjust filters or clear the search.</p>
                                </div>
                            ) : (
                                <Card>
                                    <CardContent className="p-0">
                                        <div className="border rounded-lg overflow-hidden">
                                            <table className="w-full">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Membership</th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {users.map((user) => (
                                                        <tr key={user.id} className="hover:bg-gray-50">
                                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                                                {user.full_name || `${user.first_name} ${user.last_name}` || 'Unknown'}
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                                                            <td className="px-4 py-3 text-sm">
                                                                <Badge variant="outline">{user.user_role || 'N/A'}</Badge>
                                                            </td>
                                                            <td className="px-4 py-3 text-sm">
                                                                <Badge className={user.membership_level === 'premium' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-800'}>
                                                                    {user.membership_level || 'free'}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                                {new Date(user.created_date).toLocaleDateString()}
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-right">
                                                                <div className="flex justify-end gap-2">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => handleEditUser(user)}
                                                                    >
                                                                        <Pencil className="w-4 h-4" />
                                                                    </Button>
                                                                    {user.family_id && (
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => handleViewFamily(user)}
                                                                        >
                                                                            <Users className="w-4 h-4" />
                                                                        </Button>
                                                                    )}
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteUser(user)}
                                                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Pagination */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Label htmlFor="page-size">Rows per page:</Label>
                                    <Select value={String(pageSize)} onValueChange={(val) => { setPageSize(Number(val)); setCurrentPage(1); }}>
                                        <SelectTrigger id="page-size" className="w-20">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="25">25</SelectItem>
                                            <SelectItem value="50">50</SelectItem>
                                            <SelectItem value="100">100</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage(p => p - 1)}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={users.length < pageSize}
                                        onClick={() => setCurrentPage(p => p + 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                </TabsContent>

                {/* Tab 2: Family Structure */}
                <TabsContent value="family" className="mt-6">
                    <FamilyStructureTab familyIdFromUrl={searchParams.get('familyId')} />
                </TabsContent>

                {/* Tab 3: Roles & Access */}
                <TabsContent value="roles" className="mt-6">
                    <RolesAccessTab onOpenRoleAssignment={() => handleTabChange('users')} />
                </TabsContent>
            </Tabs>

            {/* Edit User Panel */}
            <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
                <DialogContent className="max-w-2xl"> {/* Increased max-width */}
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update user information and permissions
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="edit-first-name">First Name *</Label>
                                <Input
                                    id="edit-first-name"
                                    value={editForm.first_name || ''}
                                    onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-last-name">Last Name *</Label>
                                <Input
                                    id="edit-last-name"
                                    value={editForm.last_name || ''}
                                    onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="edit-email">Email *</Label>
                            <Input
                                id="edit-email"
                                type="email"
                                value={editForm.email || ''}
                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                            />
                        </div>

                        <div>
                            <Label htmlFor="edit-phone">Phone</Label>
                            <Input
                                id="edit-phone"
                                type="tel"
                                value={editForm.phone || ''}
                                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                            />
                        </div>

                        <div>
                            <Label htmlFor="edit-role">Role</Label>
                            <Select
                                value={editForm.user_role || 'Parent'}
                                onValueChange={(val) => setEditForm({ ...editForm, user_role: val })}
                            >
                                <SelectTrigger id="edit-role">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Admin">Admin</SelectItem>
                                    <SelectItem value="Parent">Parent</SelectItem>
                                    <SelectItem value="Student">Student</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label htmlFor="edit-membership">Membership Level</Label>
                            <Select
                                value={editForm.membership_level || 'free'}
                                onValueChange={(val) => setEditForm({ ...editForm, membership_level: val })}
                            >
                                <SelectTrigger id="edit-membership">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="free">Free</SelectItem>
                                    <SelectItem value="premium">Premium</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingUser(null)}>
                            Cancel
                        </Button>
                        <Button 
                            onClick={handleSaveUser} 
                            disabled={isSavingUser}
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                        >
                            {isSavingUser ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete User Modal */}
            <Dialog open={!!deletingUser} onOpenChange={() => setDeletingUser(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <AlertTriangle className="w-5 h-5" />
                            Delete this user?
                        </DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. Type the user's email to confirm deletion.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm font-medium text-gray-900">
                                {deletingUser?.full_name || `${deletingUser?.first_name} ${deletingUser?.last_name}`}
                            </p>
                            <p className="text-sm text-gray-600">{deletingUser?.email}</p>
                        </div>

                        <div>
                            <Label htmlFor="delete-confirm">Type email to confirm</Label>
                            <Input
                                id="delete-confirm"
                                type="email"
                                value={deleteConfirmEmail}
                                onChange={(e) => setDeleteConfirmEmail(e.target.value)}
                                placeholder={deletingUser?.email}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingUser(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDeleteUser}
                            disabled={isDeletingUser || deleteConfirmEmail !== deletingUser?.email}
                        >
                            {isDeletingUser ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            Delete User
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
