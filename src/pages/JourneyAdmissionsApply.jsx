import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Send } from 'lucide-react';

const stageConfig = {
    stageId: 'admissions',
    pageId: 'apply_to_college',
    title: 'Apply to College',
    icon: <Send className="w-8 h-8" />,
    defaultIntroText: 'Application season is a marathon, not a sprint. This tool helps you manage deadlines, track requirements, and ensure every part of your application is polished and submitted on time.',
};

export default function JourneyAdmissionsApply() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}