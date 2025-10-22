import React from 'react';
import { Search } from 'lucide-react';
import ScholarshipBrowser from '../components/scholarships/ScholarshipBrowser';
import AuthGuard from '../components/auth/AuthGuard';

// Scholarship Search is now available to ALL authenticated users
// Premium Guard REMOVED - all users can search scholarships

function ScholarshipSearchContent() {
    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center">
                    <Search className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Scholarship Search</h1>
                    <p className="text-gray-600">Browse and search through our curated scholarship database</p>
                </div>
            </div>

            <ScholarshipBrowser />
        </div>
    );
}

export default function ScholarshipSearch() {
    return (
        <AuthGuard>
            <ScholarshipSearchContent />
        </AuthGuard>
    );
}