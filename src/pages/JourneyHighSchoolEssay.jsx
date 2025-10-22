import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { FileText } from 'lucide-react';

const stageConfig = {
    stageId: 'high_school',
    pageId: 'personal_essay',
    title: 'Personal Essay (Create Your Narrative)',
    icon: <FileText className="w-8 h-8" />,
    defaultIntroText: 'Your personal essay is your chance to speak directly to the admissions committee. This tool helps you brainstorm topics, outline your story, and refine your writing.',
};

export default function JourneyHighSchoolEssay() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}