import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Crown,
    Search,
    Calendar,
    DollarSign,
    User,
    Mail,
    CreditCard,
    CheckCircle,
    XCircle,
    Loader2,
    AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ManagePremiumUsers() {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        expiringSoon: 0,
        totalRevenue: 0
    });

    useEffect(() => {
        loadPremiumUsers();
    }, []);

    useEffect(() => {
        filterUsers();
    }, [searchQuery, users]);

    const loadPremiumUsers = async () => {
        setIsLoading(true);
        try {
            const allUsers = await base44.entities.User.list();
            
            // Filter for premium users
            const premiumUsers = allUsers.filter(u => u.membership_level === 'premium');
            
            setUsers(premiumUsers);

            // Calculate stats
            const now = new Date();
            const thirtyDaysFromNow = new Date();
            thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

            const expiringSoon = premiumUsers.filter(u => {
                if (!u.premium_expiry_date) return false;
                const expiryDate = new Date(u.premium_expiry_date);
                return expiryDate > now && expiryDate <= thirtyDaysFromNow;
            });

            const totalRevenue = premiumUsers.reduce((sum, u) => {
                return sum + (u.first_payment_amount || 499);
            }, 0);

            setStats({
                total: premiumUsers.length,
                active: premiumUsers.filter(u => {
                    if (!u.premium_expiry_date) return true;
                    return new Date(u.premium_expiry_date) > now;
                }).length,
                expiringSoon: expiringSoon.length,
                totalRevenue
            });
        } catch (error) {
            console.error('Error loading premium users:', error);
            toast.error('Failed to load premium users');
        }
        setIsLoading(false);
    };

    const filterUsers = () => {
        if (!searchQuery.trim()) {
            setFilteredUsers(users);
            return;
        }

        const query = searchQuery.toLowerCase();
        const filtered = users.filter(user => 
            user.full_name?.toLowerCase().includes(query) ||
            user.email?.toLowerCase().includes(query) ||
            user.first_name?.toLowerCase().includes(query) ||
            user.last_name?.toLowerCase().includes(query)
        );
        setFilteredUsers(filtered);
    };

    const isExpiringSoon = (expiryDate) => {
        if (!expiryDate) return false;
        const now = new Date();
        const expiry = new Date(expiryDate);
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
        return expiry > now && expiry <= thirtyDaysFromNow;
    };

    const isExpired = (expiryDate) => {
        if (!expiryDate) return false;
        return new Date(expiryDate) < new Date();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                    <Crown className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Premium Members</h1>
                    <p className="text-gray-600">Manage and monitor premium subscriptions</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="shadow-brand border-0 rounded-brand-lg">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600">Total Premium</span>
                            <Crown className="w-5 h-5 text-amber-500" />
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                    </CardContent>
                </Card>

                <Card className="shadow-brand border-0 rounded-brand-lg">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600">Active</span>
                            <CheckCircle className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{stats.active}</p>
                    </CardContent>
                </Card>

                <Card className="shadow-brand border-0 rounded-brand-lg">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600">Expiring Soon</span>
                            <AlertCircle className="w-5 h-5 text-orange-500" />
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{stats.expiringSoon}</p>
                    </CardContent>
                </Card>

                <Card className="shadow-brand border-0 rounded-brand-lg">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-600">Total Revenue</span>
                            <DollarSign className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="text-3xl font-bold text-gray-900">
                            ${stats.totalRevenue.toLocaleString()}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card className="shadow-brand border-0 rounded-brand-lg">
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 rounded-brand"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Users List */}
            <div className="grid gap-4">
                {filteredUsers.length === 0 ? (
                    <Card className="shadow-brand border-0 rounded-brand-lg">
                        <CardContent className="p-12 text-center">
                            <Crown className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Premium Members Found</h3>
                            <p className="text-gray-600">
                                {searchQuery ? 'Try a different search query' : 'No premium members yet'}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    filteredUsers.map((user) => {
                        const expired = isExpired(user.premium_expiry_date);
                        const expiringSoon = isExpiringSoon(user.premium_expiry_date);

                        return (
                            <Card key={user.id} className="shadow-brand border-0 rounded-brand-lg hover:shadow-xl transition-all">
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                        {/* User Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 flex items-center justify-center text-white font-bold text-lg">
                                                    {(user.first_name?.[0] || user.email[0]).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-semibold text-gray-900">
                                                            {user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'No Name'}
                                                        </h3>
                                                        <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white">
                                                            <Crown className="w-3 h-3 mr-1" />
                                                            Premium
                                                        </Badge>
                                                        {expired && (
                                                            <Badge variant="destructive">
                                                                <XCircle className="w-3 h-3 mr-1" />
                                                                Expired
                                                            </Badge>
                                                        )}
                                                        {expiringSoon && !expired && (
                                                            <Badge className="bg-orange-500 text-white">
                                                                <AlertCircle className="w-3 h-3 mr-1" />
                                                                Expiring Soon
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                                                        <Mail className="w-4 h-4" />
                                                        {user.email}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Membership Details */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="w-4 h-4 text-gray-400" />
                                                    <div>
                                                        <p className="text-xs text-gray-500">Started</p>
                                                        <p className="font-medium text-gray-900">
                                                            {user.premium_start_date 
                                                                ? format(new Date(user.premium_start_date), 'MMM d, yyyy')
                                                                : 'N/A'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="w-4 h-4 text-gray-400" />
                                                    <div>
                                                        <p className="text-xs text-gray-500">Expires</p>
                                                        <p className="font-medium text-gray-900">
                                                            {user.premium_expiry_date 
                                                                ? format(new Date(user.premium_expiry_date), 'MMM d, yyyy')
                                                                : 'N/A'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 text-sm">
                                                    <DollarSign className="w-4 h-4 text-gray-400" />
                                                    <div>
                                                        <p className="text-xs text-gray-500">Payment</p>
                                                        <p className="font-medium text-gray-900">
                                                            ${user.first_payment_amount || 499}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Stripe Info */}
                                            {(user.stripe_customer_id || user.stripe_subscription_id) && (
                                                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                                    <div className="flex items-center gap-2 text-xs text-gray-600">
                                                        <CreditCard className="w-4 h-4" />
                                                        <span>Stripe Customer: {user.stripe_customer_id || 'N/A'}</span>
                                                    </div>
                                                    {user.stripe_subscription_id && (
                                                        <div className="flex items-center gap-2 text-xs text-gray-600 mt-1">
                                                            <CheckCircle className="w-4 h-4" />
                                                            <span>Subscription: {user.stripe_subscription_id}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
}