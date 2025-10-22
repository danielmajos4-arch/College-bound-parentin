import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * AuthGuard Component
 * 
 * Ensures user is authenticated before rendering protected content.
 * Redirects to login if user is not authenticated.
 */
export default function AuthGuard({ children }) {
    const [isChecking, setIsChecking] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const currentUser = await base44.auth.me();
            
            if (!currentUser) {
                // Not authenticated - redirect to login
                console.log('[AuthGuard] User not authenticated, redirecting to login');
                await base44.auth.redirectToLogin(window.location.pathname);
                return;
            }
            
            // User is authenticated
            console.log('[AuthGuard] User authenticated:', currentUser.email);
            setIsAuthenticated(true);
        } catch (error) {
            console.error('[AuthGuard] Error checking authentication:', error);
            // On error, redirect to login
            await base44.auth.redirectToLogin(window.location.pathname);
        } finally {
            setIsChecking(false);
        }
    };

    if (isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
                    <p className="text-gray-600 font-medium">Loading...</p>
                </motion.div>
            </div>
        );
    }

    return isAuthenticated ? <>{children}</> : null;
}

/**
 * Custom hook for checking authentication status
 */
export function useAuth() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const currentUser = await base44.auth.me();
            setUser(currentUser);
        } catch (err) {
            console.error('[useAuth] Error checking authentication:', err);
            setError(err);
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    const refresh = () => {
        setIsLoading(true);
        checkAuth();
    };

    return { 
        user,
        isAuthenticated: !!user,
        isLoading,
        error,
        refresh
    };
}