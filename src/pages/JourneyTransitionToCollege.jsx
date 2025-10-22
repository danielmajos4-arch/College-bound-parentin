import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Flag } from 'lucide-react';

const stageConfig = {
    stageId: 'college_success',
    pageId: 'transition_to_college',
    title: 'Transition to College',
    icon: <Flag className="w-8 h-8" />,
    defaultIntroText: 'The summer before college is a critical transition period. This tool provides checklists for housing, course registration, and mental wellness to ensure you arrive on campus ready to succeed.',
};

export default function JourneyTransitionToCollege() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}