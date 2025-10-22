
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Checklist from '../components/pillar6/Checklist';
import ResourceLinks from '../components/pillar6/ResourceLinks';
import MentorshipTracker from '../components/pillar6/MentorshipTracker';
import { Handshake } from 'lucide-react';
import PremiumGuard from '../components/auth/PremiumGuard'; // Added import for PremiumGuard

// Renamed the original component to Pillar6MentorshipContent
function Pillar6MentorshipContent() {
    const location = useLocation();
    const [openAddMentor, setOpenAddMentor] = useState(false);
    
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        if (params.get('action') === 'add_mentor') {
            setOpenAddMentor(true);
        }
    }, [location.search]);

    const handleAddMentorOpened = () => {
        setOpenAddMentor(false);
        // Optional: clean up URL
        window.history.replaceState({}, '', location.pathname);
    };
    
    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
            <div className="space-y-3">
                 <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
                        <Handshake className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Pillar 6: Get Mentorship</h1>
                    </div>
                </div>
                <p className="text-lg text-gray-600">
                    Mentorship is a powerful tool for personal and professional growth. For high school and college students, a good mentor can provide invaluable guidance, support, and connections, helping to navigate academic challenges and launch a successful career.
                </p>
            </div>
            
            <Checklist />
            
            <ResourceLinks />
            
            <MentorshipTracker openAddMentor={openAddMentor} onAddMentorOpened={handleAddMentorOpened} />
        </div>
    );
}

// Export default function Pillar6Mentorship now wraps the content with PremiumGuard
export default function Pillar6Mentorship() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access Pillar 6: Mentorship">
            <Pillar6MentorshipContent />
        </PremiumGuard>
    );
}
