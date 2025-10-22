import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Sun } from 'lucide-react';

const stageConfig = {
    stageId: 'high_school',
    pageId: 'summer_strategies',
    title: 'Summer Strategies',
    icon: <Sun className="w-8 h-8" />,
    defaultIntroText: 'Summer is a golden opportunity to deepen your interests, show initiative, and build your narrative. This tool helps you find pre-college programs, internships, or design your own project.',
};

export default function JourneyHighSchoolSummer() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}