import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { BookCheck } from 'lucide-react';

const stageConfig = {
    stageId: 'high_school',
    pageId: 'test_prep_strategy',
    title: 'Test Prep Strategy',
    icon: <BookCheck className="w-8 h-8" />,
    defaultIntroText: 'A strong test score can be a significant boost to your application. Our AI will help you decide between the SAT and ACT and create a personalized study plan.',
};

export default function JourneyHighSchoolTestPrep() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}