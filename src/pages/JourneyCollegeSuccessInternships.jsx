import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Briefcase } from 'lucide-react';

const stageConfig = {
    stageId: 'college_success',
    pageId: 'internships',
    title: 'Internships',
    icon: <Briefcase className="w-8 h-8" />,
    defaultIntroText: 'Building professional experience through internships is crucial for career success. Learn how to find, apply for, and secure meaningful internship opportunities.',
};

export default function JourneyCollegeSuccessInternships() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}