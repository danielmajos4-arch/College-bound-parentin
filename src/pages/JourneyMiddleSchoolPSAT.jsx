import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { createPageUrl } from '@/utils';
import { Target, BarChart } from 'lucide-react';

const stageConfig = {
    stageId: 'middle_school',
    title: 'PSAT Prep',
    icon: <Target className="w-8 h-8" />,
    introText: 'Getting an early start on the PSAT/NMSQT can reduce stress and open up scholarship opportunities later. This is about familiarity, not high scores, at this stage.',
    tasks: [
        { slug: 'psat-format', title: 'Learn the PSAT Format', description: 'Understand the sections, timing, and types of questions on the PSAT 8/9.' },
        { slug: 'read-every-day', title: 'Read for 30 Minutes Daily', description: 'Reading challenging material is the single best way to prepare for the verbal sections.' },
        { slug: 'khan-academy-practice', title: 'Link Your College Board Account', description: 'Connect to Khan Academy for free, personalized practice questions.' },
    ],
    aiWidget: {
        title: 'AI Early Readiness Plan',
        icon: <BarChart className="w-5 h-5 text-green-500" />,
    },
    resourceLinks: [
        { title: 'Official PSAT Info', url: 'https://satsuite.collegeboard.org/psat-8-9', external: true },
        { title: 'Khan Academy SAT Prep', url: 'https://www.khanacademy.org/SAT', external: true },
    ],
};

export default function JourneyMiddleSchoolPSAT() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}