import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { School } from 'lucide-react';

const stageConfig = {
    stageId: 'high_school',
    pageId: 'build_college_list',
    title: 'Build College List',
    icon: <School className="w-8 h-8" />,
    defaultIntroText: 'A balanced college list is key to a successful admissions season. Our AI will help you build a list of reach, target, and likely schools based on your profile and preferences.',
};

export default function JourneyHighSchoolCollegeList() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}