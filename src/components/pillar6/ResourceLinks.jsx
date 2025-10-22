import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

const RESOURCES = [
    { title: "LinkedIn Mentorship/Networking", url: "https://www.linkedin.com", description: "Find and connect with professionals and alumni in your desired field." },
    { title: "Mentor.org", url: "https://www.mentoring.org", description: "A national organization providing resources and program directories for mentoring." },
    { title: "Big Brothers Big Sisters", url: "https://www.bbbs.org", description: "A leading organization in one-on-one youth mentoring." },
    { title: "College Alumni Networks", url: null, description: "Check the websites of your target colleges for official alumni mentoring programs." },
];

export default function ResourceLinks() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Mentorship Resources</CardTitle>
                <CardDescription>Explore these platforms to find mentors and opportunities.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
                {RESOURCES.map(resource => (
                    <div key={resource.title} className="p-4 border rounded-lg flex flex-col justify-between">
                        <div>
                            <h3 className="font-semibold">{resource.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{resource.description}</p>
                        </div>
                        {resource.url && (
                            <Button variant="outline" size="sm" asChild className="mt-4 w-fit">
                                <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                    Visit Site <ExternalLink className="w-3 h-3 ml-2" />
                                </a>
                            </Button>
                        )}
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}