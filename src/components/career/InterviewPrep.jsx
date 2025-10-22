
import React, { useState, useEffect, useCallback } from 'react';
import { InterviewPrepKit } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Users, Target, MessageSquare, FileText, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function InterviewPrep({ student, applications }) {
    const [prepKits, setPrepKits] = useState([]);
    const [selectedApp, setSelectedApp] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [practiceResponses, setPracticeResponses] = useState({});

    const loadPrepKits = useCallback(async () => {
        try {
            const kits = await InterviewPrepKit.filter({ student_id: student.id });
            setPrepKits(kits);
        } catch (error) {
            console.error("Error loading prep kits:", error);
        }
    }, [student]); // `student` is a dependency because `student.id` is used inside.

    useEffect(() => {
        loadPrepKits();
    }, [loadPrepKits]);

    const generatePrepKit = async (application) => {
        setIsGenerating(true);
        try {
            const prompt = `
                Create a comprehensive interview preparation kit for this student:
                
                Student Background:
                - Intended Majors: ${student.intended_majors?.join(', ') || 'Not specified'}
                - Current Activities: ${student.activities_tags?.join(', ') || 'Not specified'}
                
                Position Details:
                - Role: ${application.opportunity?.title}
                - Company: ${application.opportunity?.company}
                - Type: ${application.opportunity?.type}
                
                Generate:
                1. Company Brief (1-2 sentences about the company)
                2. Role Brief (key competencies and responsibilities)
                3. 10-12 interview questions likely to be asked
                4. 3-5 STAR method stories the student should prepare
                
                Make it specific and actionable for a ${student.high_school_class_year ? 'college' : 'high school'} student.
            `;

            const kit = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        company_brief: { type: "string" },
                        role_brief: { type: "string" },
                        question_bank: { type: "array", items: { type: "string" } },
                        story_bank: { type: "array", items: { type: "string" } }
                    }
                }
            });

            const prepKit = await InterviewPrepKit.create({
                student_id: student.id,
                opportunity_id: application.opportunity_id,
                ...kit
            });

            setPrepKits(prev => [...prev, prepKit]);
            setSelectedApp(application);
            toast.success("Interview prep kit generated!");
        } catch (error) {
            console.error("Error generating prep kit:", error);
            toast.error("Failed to generate prep kit. Please try again.");
        }
        setIsGenerating(false);
    };

    const savePracticeResponse = (questionIndex, response) => {
        setPracticeResponses(prev => ({
            ...prev,
            [`${selectedApp?.id}-${questionIndex}`]: response
        }));
    };

    const getPrepKit = (opportunityId) => {
        return prepKits.find(kit => kit.opportunity_id === opportunityId);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold">Interview Preparation</h2>
                    <p className="text-gray-600">Get ready for your upcoming interviews with AI-generated prep materials.</p>
                </div>
            </div>

            {applications.length === 0 ? (
                <Card className="p-8 text-center">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No interviews scheduled</h3>
                    <p className="text-gray-600">Once you have applications in the "Interview" stage, prep kits will appear here.</p>
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {applications.map(app => {
                        const prepKit = getPrepKit(app.opportunity_id);
                        
                        return (
                            <motion.div
                                key={app.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <Card className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            {app.opportunity?.title}
                                        </CardTitle>
                                        <p className="text-gray-600">{app.opportunity?.company}</p>
                                        {app.interview_on && (
                                            <Badge variant="outline" className="w-fit">
                                                {new Date(app.interview_on).toLocaleDateString()}
                                            </Badge>
                                        )}
                                    </CardHeader>
                                    <CardContent>
                                        {prepKit ? (
                                            <div className="space-y-3">
                                                <div className="text-sm text-gray-600">
                                                    <strong>Questions:</strong> {prepKit.question_bank?.length || 0}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <strong>Stories:</strong> {prepKit.story_bank?.length || 0}
                                                </div>
                                                <Button 
                                                    onClick={() => setSelectedApp(app)}
                                                    className="w-full"
                                                >
                                                    Practice Interview
                                                </Button>
                                            </div>
                                        ) : (
                                            <Button 
                                                onClick={() => generatePrepKit(app)}
                                                disabled={isGenerating}
                                                className="w-full"
                                            >
                                                <Plus className="w-4 h-4 mr-2" />
                                                {isGenerating ? "Generating..." : "Generate Prep Kit"}
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Selected Interview Prep Detail */}
            {selectedApp && (
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5" />
                            Interview Prep: {selectedApp.opportunity?.title}
                        </CardTitle>
                        <p className="text-gray-600">{selectedApp.opportunity?.company}</p>
                    </CardHeader>
                    <CardContent>
                        {(() => {
                            const kit = getPrepKit(selectedApp.opportunity_id);
                            if (!kit) return <p>No prep kit available.</p>;

                            return (
                                <Tabs defaultValue="overview" className="space-y-4">
                                    <TabsList className="grid w-full grid-cols-4">
                                        <TabsTrigger value="overview">Overview</TabsTrigger>
                                        <TabsTrigger value="questions">Questions</TabsTrigger>
                                        <TabsTrigger value="stories">Stories</TabsTrigger>
                                        <TabsTrigger value="practice">Practice</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="overview" className="space-y-4">
                                        <div>
                                            <h3 className="font-semibold mb-2">Company Brief</h3>
                                            <p className="text-gray-700">{kit.company_brief}</p>
                                        </div>
                                        <div>
                                            <h3 className="font-semibold mb-2">Role Brief</h3>
                                            <p className="text-gray-700">{kit.role_brief}</p>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="questions" className="space-y-4">
                                        <h3 className="font-semibold">Likely Interview Questions</h3>
                                        <div className="space-y-3">
                                            {kit.question_bank?.map((question, idx) => (
                                                <div key={idx} className="p-3 border rounded-lg">
                                                    <div className="flex items-start gap-2">
                                                        <span className="font-medium text-blue-600">Q{idx + 1}:</span>
                                                        <p>{question}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="stories" className="space-y-4">
                                        <h3 className="font-semibold">STAR Stories to Prepare</h3>
                                        <div className="space-y-3">
                                            {kit.story_bank?.map((story, idx) => (
                                                <div key={idx} className="p-3 border rounded-lg">
                                                    <div className="flex items-start gap-2">
                                                        <span className="font-medium text-purple-600">Story {idx + 1}:</span>
                                                        <p>{story}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="practice" className="space-y-4">
                                        <h3 className="font-semibold">Practice Your Responses</h3>
                                        <div className="space-y-4">
                                            {kit.question_bank?.slice(0, 5).map((question, idx) => (
                                                <div key={idx} className="space-y-2">
                                                    <Label className="font-medium">Q{idx + 1}: {question}</Label>
                                                    <Textarea
                                                        placeholder="Practice your response here..."
                                                        value={practiceResponses[`${selectedApp.id}-${idx}`] || ''}
                                                        onChange={(e) => savePracticeResponse(idx, e.target.value)}
                                                        rows={3}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                        
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline">
                                                <FileText className="w-4 h-4 mr-2" />
                                                Export PDF
                                            </Button>
                                            <Button>Save Practice Notes</Button>
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            );
                        })()}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
