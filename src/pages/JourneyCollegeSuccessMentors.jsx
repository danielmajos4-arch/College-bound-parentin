import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Users } from 'lucide-react';

const stageConfig = {
    stageId: 'college_success',
    pageId: 'mentors',
    title: 'Mentors',
    icon: <Users className="w-8 h-8" />,
    defaultIntroText: 'Building relationships with mentors—both faculty and professionals—can significantly impact your college and career success.',
};

export default function JourneyCollegeSuccessMentors() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}