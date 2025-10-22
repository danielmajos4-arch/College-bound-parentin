import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { BookOpen } from 'lucide-react';

const stageConfig = {
    stageId: 'high_school',
    pageId: 'course_selection',
    title: 'High School Course Selection',
    icon: <BookOpen className="w-8 h-8" />,
    defaultIntroText: 'Your high school transcript is the most important part of your college application. This tool helps you choose courses that are both challenging and aligned with your interests.',
};

export default function JourneyHighSchoolCourses() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}