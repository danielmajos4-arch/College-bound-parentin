import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Heart } from 'lucide-react';

const stageConfig = {
    stageId: 'middle_school',
    pageId: 'values',
    title: 'Values',
    icon: <Heart className="w-8 h-8" />,
    defaultIntroText: 'Understanding your core values is essential for making authentic choices throughout your college journey. This foundation will guide your decisions about activities, schools, and career paths.',
};

export default function JourneyMiddleSchoolValues() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}