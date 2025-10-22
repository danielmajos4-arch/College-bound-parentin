import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Scale } from 'lucide-react';

const stageConfig = {
    stageId: 'admissions',
    pageId: 'aid_comparison',
    title: 'College & Financial Aid Comparison',
    icon: <Scale className="w-8 h-8" />,
    defaultIntroText: 'Understanding financial aid letters can be tricky. This tool allows you to upload your aid letters, compare offers side-by-side, and calculate the true net cost of each college.',
};

export default function JourneyAdmissionsAidComparison() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}