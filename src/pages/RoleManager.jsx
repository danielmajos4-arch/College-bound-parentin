import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, Search, RefreshCw, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function RoleManager() {
    const [user, setUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        setLoading(true);
        try {
            // Check if user is authenticated
            const isAuth = await base44.auth.isAuthenticated();
            if (!isAuth) {
                console.log('User not authenticated, redirecting to login');
                await base44.auth.redirectToLogin(window.location.pathname);
                return;
            }

            // Get current user
            const currentUser = await base44.auth.me();
            
            if (!currentUser) {
                console.error('No user data returned despite being authenticated');
                toast.error('Unable to load user data. Please try logging out and back in.');
                return;
            }

            console.log('Current user loaded:', { id: currentUser.id, role: currentUser.role });

            // Check if user is admin
            if (currentUser.role !== 'admin') {
                console.warn('User is not admin:', currentUser.role);
                toast.error('Unauthorized: Admin access required');
                window.location.href = '/Dashboard';
                return;
            }

            setUser(currentUser);
            await loadUsers();
        } catch (error) {
            console.error('Error loading user:', error);
            
            // Handle specific error types
            if (error.response?.status === 401 || error.message?.includes('401')) {
                console.log('Authentication error detected, redirecting to login');
                toast.error('Your session has expired. Please log in again.');
                await base44.auth.redirectToLogin(window.location.pathname);
            } else if (error.response?.status === 403) {
                toast.error('Access denied. Admin privileges required.');
                window.location.href = '/Dashboard';
            } else {
                toast.error(`Error loading user: ${error.message || 'Unknown error'}`);
                // Don't redirect on general errors, let user try again
            }
        } finally {
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        try {
            const allUsers = await base44.asServiceRole.entities.User.list('-created_date', 1000);
            console.log('Loaded users:', allUsers.length);
            setUsers(allUsers || []);
        } catch (error) {
            console.error('Error loading users:', error);
            toast.error(`Failed to load users: ${error.message}`);
            setUsers([]);
        }
    };

    const syncRole = async (targetUser, builtInRole, userRole) => {
        setSyncing(targetUser.id);
        try {
            console.log('Syncing role for user:', {
                user_id: targetUser.id,
                builtInRole,
                userRole
            });

            const response = await base44.functions.invoke('syncUserRole', {
                user_id: targetUser.id,
                builtInRole,
                userRole,
                sync_reason: 'role_manager'
            });

            console.log('Sync response:', response.data);

            if (!response.data.success) {
                throw new Error(response.data.error || 'Failed to sync role');
            }

            // Update local state
            setUsers(prev => prev.map(u => 
                u.id === targetUser.id 
                    ? { ...u, role: builtInRole, user_role: userRole, last_synced_at: new Date().toISOString() }
                    : u
            ));

            // If we just modified our own role, refresh the session
            if (targetUser.id === user.id) {
                console.log('Refreshing own session after role change');
                // Reload the page to get fresh permissions
                window.location.reload();
                return;
            }

            toast.success(`Role updated for ${targetUser.full_name || targetUser.email}`);
        } catch (error) {
            console.error('Error syncing role:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
            const errorDetails = error.response?.data?.details;
            toast.error(`Failed to sync role: ${errorMessage}${errorDetails ? ` - ${errorDetails}` : ''}`);
        } finally {
            setSyncing(null);
        }
    };

    const makeAdmin = (u) => syncRole(u, 'admin', 'Admin');
    const revokeAdmin = (u) => syncRole(u, 'user', u.user_role === 'Admin' ? 'Parent' : (u.user_role || 'Parent'));

    const filteredUsers = users.filter(u => {
        if (!searchTerm) return true;
        const search = searchTerm.toLowerCase();
        return (
            u.full_name?.toLowerCase().includes(search) ||
            u.email?.toLowerCase().includes(search) ||
            u.user_role?.toLowerCase().includes(search)
        );
    });

    const isRoleOutOfSync = (u) => {
        const adminRoles = ['Admin', 'SuperAdmin'];
        const shouldBeAdmin = adminRoles.includes(u.user_role);
        const isAdmin = u.role === 'admin';
        return shouldBeAdmin !== isAdmin;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
                    <p className="text-gray-600">Loading Role Manager...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex items-center justify-center min-h-screen p-4">
                <Card className="max-w-md">
                    <CardContent className="p-6">
                        <div className="text-center">
                            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                            <h2 className="text-xl font-bold mb-2">Unable to Load Page</h2>
                            <p className="text-gray-600 mb-4">
                                There was an error loading your user session. Please try refreshing the page.
                            </p>
                            <Button onClick={() => window.location.reload()}>
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Refresh Page
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen gradient-bg p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                            <Shield className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Role Manager</h1>
                            <p className="text-gray-600">Manage user roles and permissions</p>
                        </div>
                    </div>
                    <Button variant="outline" onClick={loadUsers}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh
                    </Button>
                </div>

                {/* Warning Banner */}
                <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Important:</strong> Changing roles affects user permissions immediately. 
                        The built-in 'role' controls platform access (admin/user), while 'user_role' 
                        controls application-specific permissions.
                    </AlertDescription>
                </Alert>

                {/* Search */}
                <Card>
                    <CardContent className="p-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Search by name, email, or role..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Users Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Users ({filteredUsers.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">User</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Built-in Role</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Custom Role</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Last Synced</th>
                                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((u) => {
                                        const outOfSync = isRoleOutOfSync(u);
                                        const isSyncing = syncing === u.id;
                                        
                                        return (
                                            <tr key={u.id} className="border-b hover:bg-gray-50">
                                                <td className="py-3 px-4">
                                                    <div>
                                                        <div className="font-medium text-gray-900">
                                                            {u.full_name || 'No name'}
                                                        </div>
                                                        <div className="text-xs text-gray-500">{u.email}</div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
                                                        {u.role || 'user'}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline">
                                                            {u.user_role || 'Parent'}
                                                        </Badge>
                                                        {outOfSync && (
                                                            <Badge variant="destructive" className="text-xs">
                                                                Out of sync
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-xs text-gray-500">
                                                    {u.last_synced_at 
                                                        ? new Date(u.last_synced_at).toLocaleDateString()
                                                        : 'Never'
                                                    }
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex justify-end gap-2">
                                                        {u.role !== 'admin' && (
                                                            <Button
                                                                size="sm"
                                                                onClick={() => makeAdmin(u)}
                                                                disabled={isSyncing}
                                                                className="bg-indigo-600 hover:bg-indigo-700"
                                                            >
                                                                {isSyncing ? (
                                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                                ) : (
                                                                    'Make Admin'
                                                                )}
                                                            </Button>
                                                        )}
                                                        {u.role === 'admin' && (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => revokeAdmin(u)}
                                                                disabled={isSyncing}
                                                            >
                                                                {isSyncing ? (
                                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                                ) : (
                                                                    'Revoke Admin'
                                                                )}
                                                            </Button>
                                                        )}
                                                        {outOfSync && (
                                                            <Button
                                                                size="sm"
                                                                variant="secondary"
                                                                onClick={() => {
                                                                    const adminRoles = ['Admin', 'SuperAdmin'];
                                                                    const shouldBeAdmin = adminRoles.includes(u.user_role);
                                                                    syncRole(u, shouldBeAdmin ? 'admin' : 'user', u.user_role);
                                                                }}
                                                                disabled={isSyncing}
                                                            >
                                                                Sync Now
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {filteredUsers.length === 0 && (
                            <div className="text-center py-12 text-gray-500">
                                <p>No users found matching your search.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}