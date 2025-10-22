import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Award } from 'lucide-react';

const stageConfig = {
    stageId: 'college_success',
    pageId: 'scholarships',
    title: 'College Scholarships',
    icon: <Award className="w-8 h-8" />,
    defaultIntroText: 'Continue seeking scholarship opportunities throughout your college years to reduce your financial burden and debt.',
};

export default function JourneyCollegeSuccessScholarships() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}