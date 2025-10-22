import React, { useState, useEffect, useCallback } from 'react';
import { Student } from '@/api/entities';
import { ScholarshipMatch } from '@/api/entities';
import { Extracurricular } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Award, Sparkles, Link as LinkIcon, Calendar } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

const ScholarshipCard = ({ scholarship, match, onSave, isSaved }) => {
    return (
        <Card className="flex flex-col h-full shadow-brand card-hover">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{scholarship.title}</CardTitle>
                    <Badge variant="secondary" className="bg-support text-white whitespace-nowrap">{scholarship.award_amount_display}</Badge>
                </div>
                <p className="text-sm text-gray-500">{scholarship.sponsor}</p>
            </CardHeader>
            <CardContent className="flex-grow space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Deadline: {new Date(scholarship.deadline_at).toLocaleDateString()}</span>
                </div>
                <div className="space-y-1 text-xs">
                    <p className="font-semibold">Why it's a match:</p>
                    {match.reason_academic && <p>• {match.reason_academic}</p>}
                    {match.reason_extracurricular && <p>• {match.reason_extracurricular}</p>}
                    {match.reason_narrative && <p>• {match.reason_narrative}</p>}
                </div>
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button size="sm" asChild>
                    <a href={scholarship.link_url} target="_blank" rel="noopener noreferrer">Apply <LinkIcon className="w-3 h-3 ml-1" /></a>
                </Button>
                <Button size="sm" variant="outline" onClick={() => onSave(scholarship, match)} disabled={isSaved}>
                    {isSaved ? 'Saved' : 'Save'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default function MeritScholarshipEngineTab({ user, allScholarships }) {
    const [student, setStudent] = useState(null);
    const [activities, setActivities] = useState([]);
    const [matches, setMatches] = useState([]);
    const [savedMatches, setSavedMatches] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isMatching, setIsMatching] = useState(false);

    const loadInitialData = useCallback(async () => {
        if (!user) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        try {
            const [studentData] = await Student.filter({ user_id: user.id });
            setStudent(studentData);

            if (studentData) {
                const [activityData, savedMatchData] = await Promise.all([
                    Extracurricular.filter({ student_id: studentData.id }),
                    ScholarshipMatch.filter({ student_id: studentData.id })
                ]);
                setActivities(activityData);
                setSavedMatches(savedMatchData);
            }
        } catch (error) {
            console.error("Error loading initial data:", error);
            toast.error("Failed to load your profile data for matching.");
        }
        setIsLoading(false);
    }, [user]);

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    const runMatcher = async () => {
        if (!student) return;
        setIsMatching(true);

        const activityString = activities.map(a => `${a.title} (${a.category}, role: ${a.role})`).join(', ');
        const scholarshipString = allScholarships.map(s => 
            `ID: ${s.id}, Title: ${s.title}, Sponsor: ${s.sponsor}, GPA: ${s.gpa_min}, Majors: ${s.eligible_majors?.join(',')}, Tags: ${s.tags?.join(',')}`
        ).join('\n');

        const prompt = `
            You are a scholarship matching expert. Analyze the student profile against the available scholarships.

            Student Profile:
            - GPA: ${student.gpa}
            - SAT: ${student.sat}
            - Intended Majors: ${student.intended_majors.join(', ')}
            - Narrative Theme: ${student.narrative_theme}
            - Activities: ${activityString}

            Available Scholarships:
            ${scholarshipString}

            Task: Return a JSON array of up to 15 top matches. For each match, provide:
            - scholarship_id
            - fit_score (0-100)
            - reason_academic (string, 25 words max)
            - reason_extracurricular (string, 25 words max)
            - reason_narrative (string, 25 words max)
        `;

        try {
            const results = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            scholarship_id: { type: "string" },
                            fit_score: { type: "number" },
                            reason_academic: { type: "string" },
                            reason_extracurricular: { type: "string" },
                            reason_narrative: { type: "string" }
                        },
                        required: ["scholarship_id", "fit_score"]
                    }
                }
            });
            setMatches(results);
            if (window.analytics) {
                window.analytics.track('scholarship_match_run', { student_id: student.id });
            }
        } catch (error) {
            console.error("Error running scholarship matcher:", error);
            toast.error("The scholarship matcher AI failed. Please try again.");
        }
        setIsMatching(false);
    };

    const handleSaveMatch = async (scholarship, match) => {
        try {
            await ScholarshipMatch.create({
                ...match,
                student_id: student.id,
                scholarship_id: scholarship.id,
                saved: true,
            });
            setSavedMatches(prev => [...prev, { ...match, scholarship_id: scholarship.id, student_id: student.id }]);
            toast.success("Scholarship saved to your list!");
             if (window.analytics) {
                window.analytics.track('scholarship_saved', { student_id: student.id, scholarship_id: scholarship.id });
            }
        } catch (error) {
            console.error("Error saving match:", error);
            toast.error("Failed to save scholarship.");
        }
    };
    
    if (isLoading) {
        return <div className="p-8"><Skeleton className="h-64 w-full" /></div>;
    }
    
    if (!student) {
        return (
            <Card className="text-center p-12 border-dashed">
                <Award className="w-12 h-12 mx-auto text-gray-400 mb-4"/>
                <h3 className="text-xl font-semibold text-gray-800">Student Profile Not Found</h3>
                <p className="text-gray-500 mt-2 mb-4">We couldn't find a student profile to run the matcher. Please complete your family profile.</p>
            </Card>
        );
    }

    const savedScholarshipIds = new Set(savedMatches.map(m => m.scholarship_id));
    const displayedMatches = matches.length > 0 ? matches : savedMatches;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-gray-50 p-6 rounded-lg">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-support to-orange-500 rounded-xl flex items-center justify-center">
                        <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Merit Scholarship Engine</h2>
                        <p className="text-gray-600">Find scholarships that reward your specific achievements.</p>
                    </div>
                </div>
                <Button onClick={runMatcher} disabled={isMatching}>
                    <Sparkles className="w-4 h-4 mr-2" />
                    {isMatching ? 'Finding Matches...' : 'Find My Matches'}
                </Button>
            </div>

            {displayedMatches.length === 0 && !isMatching && (
                 <Card className="text-center p-12 border-dashed">
                    <Award className="w-12 h-12 mx-auto text-gray-400 mb-4"/>
                    <h3 className="text-xl font-semibold text-gray-800">Ready to find scholarships?</h3>
                    <p className="text-gray-500 mt-2 mb-4">Click "Find My Matches" to get a personalized list based on your profile.</p>
                </Card>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedMatches.map(match => {
                    const scholarship = allScholarships.find(s => s.id === match.scholarship_id);
                    if (!scholarship) return null;
                    return (
                        <ScholarshipCard 
                            key={scholarship.id}
                            scholarship={scholarship}
                            match={match}
                            onSave={handleSaveMatch}
                            isSaved={savedScholarshipIds.has(scholarship.id)}
                        />
                    );
                })}
            </div>
        </div>
    );
}