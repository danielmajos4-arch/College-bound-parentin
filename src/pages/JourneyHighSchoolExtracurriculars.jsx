import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Activity } from 'lucide-react';

const stageConfig = {
    stageId: 'high_school',
    pageId: 'extracurriculars',
    title: 'Extracurricular Suggestions & Audit',
    icon: <Activity className="w-8 h-8" />,
    defaultIntroText: 'Colleges want to see depth and impact in your activities. Use this tool to audit your current extracurriculars and get AI-powered suggestions for how to level them up.',
};

export default function JourneyHighSchoolExtracurriculars() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}