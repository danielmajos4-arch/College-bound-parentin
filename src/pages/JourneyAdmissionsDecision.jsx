import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { PartyPopper } from 'lucide-react';

const stageConfig = {
    stageId: 'admissions',
    pageId: 'decision_time',
    title: 'Decision Time!',
    icon: <PartyPopper className="w-8 h-8" />,
    defaultIntroText: 'Congratulations on your acceptances! This is an exciting time. This tool helps you navigate your options, celebrate your wins, and plan your next steps.',
};

export default function JourneyAdmissionsDecision() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}