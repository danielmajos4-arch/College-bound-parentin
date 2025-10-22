import React from 'react';
import JourneyStagePage from '../../components/journey/JourneyStagePage';
import { Building2 } from 'lucide-react';

const stageConfig = {
    stageId: 'college_success',
    pageId: 'campus_resources',
    title: 'Campus Resources',
    icon: <Building2 className="w-8 h-8" />,
    defaultIntroText: 'Your college has many resources to help you succeed. Learn how to leverage academic support, career services, and wellness programs.',
};

export default function JourneyCollegeSuccessCampusResources() {
    return <JourneyStagePage stageConfig={stageConfig} />;
}