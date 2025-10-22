import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ReviewStep({ data, onSave, isSubmitting, showSuccessButton }) {
    const { family, parent1, parent2 } = data;

    const renderParentDetails = (parent, title) => {
        if (!parent || !parent.first_name) return null;

        return (
            <div className="p-4 border rounded-lg space-y-3">
                <h3 className="font-semibold text-lg mb-2">{title}: {parent.first_name} {parent.last_name}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    {parent.email && (
                        <div>
                            <span className="font-medium text-gray-700">Email:</span>
                            <span className="ml-2 text-gray-600">{parent.email}</span>
                        </div>
                    )}
                    
                    {parent.phone && (
                        <div>
                            <span className="font-medium text-gray-700">Phone:</span>
                            <span className="ml-2 text-gray-600">{parent.phone}</span>
                        </div>
                    )}
                    
                    {parent.employer && (
                        <div>
                            <span className="font-medium text-gray-700">Employer:</span>
                            <span className="ml-2 text-gray-600">{parent.employer}</span>
                        </div>
                    )}
                    
                    {parent.title && (
                        <div>
                            <span className="font-medium text-gray-700">Job Title:</span>
                            <span className="ml-2 text-gray-600">{parent.title}</span>
                        </div>
                    )}
                </div>

                {parent.undergraduate_colleges && parent.undergraduate_colleges.length > 0 && (
                    <div>
                        <span className="font-medium text-gray-700 block mb-2">Undergraduate College(s):</span>
                        <div className="flex flex-wrap gap-2">
                            {parent.undergraduate_colleges.map((college, index) => (
                                <Badge key={index} variant="secondary">{college}</Badge>
                            ))}
                        </div>
                    </div>
                )}

                {parent.graduate_schools && parent.graduate_schools.length > 0 && (
                    <div>
                        <span className="font-medium text-gray-700 block mb-2">Graduate School(s):</span>
                        <div className="flex flex-wrap gap-2">
                            {parent.graduate_schools.map((school, index) => (
                                <Badge key={index} variant="secondary">{school}</Badge>
                            ))}
                        </div>
                    </div>
                )}

                {parent.professional_organizations && parent.professional_organizations.length > 0 && (
                    <div>
                        <span className="font-medium text-gray-700 block mb-2">Professional Organizations:</span>
                        <div className="flex flex-wrap gap-2">
                            {parent.professional_organizations.map((org, index) => (
                                <Badge key={index} variant="outline">{org}</Badge>
                            ))}
                        </div>
                    </div>
                )}

                {parent.linkedin_url && (
                    <div>
                        <span className="font-medium text-gray-700">LinkedIn:</span>
                        <a href={parent.linkedin_url} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-600 hover:underline text-sm">
                            View Profile
                        </a>
                    </div>
                )}

                {parent.insights_and_resources && (
                    <div>
                        <span className="font-medium text-gray-700 block mb-1">What I can bring to The Village:</span>
                        <p className="text-sm text-gray-600 italic">{parent.insights_and_resources}</p>
                    </div>
                )}

                {parent.willing_to_be_contacted && (
                    <div>
                        <span className="font-medium text-gray-700 block mb-1">Open to Connections:</span>
                        <p className="text-sm text-gray-600">Yes - willing to be contacted</p>
                        {parent.preferred_contact_methods && parent.preferred_contact_methods.length > 0 && (
                            <div className="mt-1">
                                <span className="text-sm text-gray-600">Preferred methods: </span>
                                {parent.preferred_contact_methods.join(', ')}
                            </div>
                        )}
                    </div>
                )}

                {parent.visibility_to_members && (
                    <div>
                        <span className="font-medium text-gray-700">Village Visibility:</span>
                        <span className="ml-2 text-gray-600 text-sm">{parent.visibility_to_members}</span>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-center">Review Your Family Profile</h2>

            {/* Family Info */}
            <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Family: {family.household_name || 'Your Family'}</h3>
            </div>

            {/* Parent 1 Info */}
            {renderParentDetails(parent1, 'Parent/Guardian 1')}

            {/* Parent 2 Info */}
            {renderParentDetails(parent2, 'Parent/Guardian 2')}

            {!showSuccessButton && (
                <div className="flex flex-col items-center gap-4 pt-6">
                    <Button
                        onClick={onSave}
                        disabled={isSubmitting}
                        size="lg"
                        className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700"
                    >
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Review and Save Family Profile
                    </Button>
                    
                    <p className="text-center text-sm text-gray-500">
                        After saving, you can add your student(s) from the dashboard to generate personalized roadmaps.
                    </p>
                </div>
            )}

            {showSuccessButton && (
                <div className="flex justify-end pt-6">
                    <Button
                        asChild
                        size="lg"
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                        <Link to={createPageUrl('Dashboard')}>
                            Go to Dashboard - Step 2
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </div>
            )}
        </div>
    );
}