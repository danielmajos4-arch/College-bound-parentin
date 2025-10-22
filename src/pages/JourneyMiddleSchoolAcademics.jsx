import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { BookOpen } from 'lucide-react';

const stageConfig = {
    stageId: 'middle_school',
    pageId: 'academics',
    title: 'Middle School Academics',
    icon: <BookOpen className="w-8 h-8" />,
    defaultIntroText: 'Building a strong academic foundation in middle school sets you up for success in high school and beyond.',
};

export default function JourneyMiddleSchoolAcademics() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}