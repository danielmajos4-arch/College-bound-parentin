import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Handshake } from 'lucide-react';

const stageConfig = {
    stageId: 'high_school',
    pageId: 'letters_of_rec',
    title: 'Letters of Recommendation',
    icon: <Handshake className="w-8 h-8" />,
    defaultIntroText: 'Strong letters of recommendation come from teachers who know you well. This tool helps you identify the right teachers and provide them with a "brag sheet" to make their job easier.',
};

export default function JourneyHighSchoolRecommendations() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}