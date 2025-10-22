import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Sparkles } from 'lucide-react';

const stageConfig = {
    stageId: 'middle_school',
    pageId: 'explore_passions',
    title: 'Explore Passions',
    icon: <Sparkles className="w-8 h-8" />,
    defaultIntroText: 'This is the time for exploration. Discover what you love, what problems you want to solve, and what makes you curious. This foundation will guide your entire high school journey.',
};

export default function JourneyMiddleSchoolPassions() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}