import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function Timeline() {
    const navigate = useNavigate();

    useEffect(() => {
        // Redirect to Parent Dashboard with Journey tab active
        navigate(createPageUrl('ParentDashboard') + '?tab=journey');
    }, [navigate]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            <p className="text-gray-600">Redirecting to Journey & Plan...</p>
        </div>
    );
}