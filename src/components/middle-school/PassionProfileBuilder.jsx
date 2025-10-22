import React, { useState } from 'react';
import { InvokeLLM } from '@/api/integrations';
import { Student } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, PartyPopper } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const QUIZ_QUESTIONS = [
    {
        key: 'problem_to_solve',
        question: "If you could solve one big problem in the world, what would it be and why?",
        placeholder: "e.g., Climate change because I love animals and nature."
    },
    {
        key: 'free_time',
        question: "What's something you find yourself reading about or watching videos on just for fun?",
        placeholder: "e.g., How video games are made, ancient Roman history..."
    },
    {
        key: 'proud_of',
        question: "Think about a project or accomplishment you're really proud of. What was it and what did you enjoy about it?",
        placeholder: "e.g., My science fair project on volcanoes. I loved building the model and explaining it."
    },
    {
        key: 'subjects',
        question: "What are your favorite subjects in school, and what specifically do you like about them?",
        placeholder: "e.g., Math, because it's like solving puzzles."
    }
];

export default function PassionProfileBuilder({ student, onComplete }) {
    const [answers, setAnswers] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const handleAnswerChange = (key, value) => {
        setAnswers(prev => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            const prompt = `Based on the following answers from a middle school student, analyze their responses and generate a "Passion Profile". The profile should identify their core interests, potential strengths, and underlying values.

            **Student's Answers:**
            1. Problem to solve: ${answers.problem_to_solve}
            2. Fun research topic: ${answers.free_time}
            3. Proud accomplishment: ${answers.proud_of}
            4. Favorite subjects: ${answers.subjects}

            Your response MUST be a JSON object with the following structure:
            {
                "interests": ["List 3-5 specific interests, e.g., 'Environmental Science', 'Video Game Design', 'Storytelling'"],
                "strengths": ["List 3-5 potential strengths, e.g., 'Problem-Solving', 'Creativity', 'Research Skills'"],
                "values": ["List 2-3 core values, e.g., 'Helping Others', 'Innovation', 'Learning'"]
            }`;

            const profileData = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        interests: { type: "array", items: { type: "string" } },
                        strengths: { type: "array", items: { type: "string" } },
                        values: { type: "array", items: { type: "string" } }
                    }
                }
            });

            const fullProfile = {
                ...profileData,
                problem_to_solve: answers.problem_to_solve // Also save the direct answer
            };

            // Save the profile to the student record
            await Student.update(student.id, { 
                passion_profile: fullProfile,
                middle_school_foundation_completed: true 
            });
            
            onComplete(); // Notify parent component

        } catch (error) {
            console.error("Error generating passion profile:", error);
        }
        setIsLoading(false);
    };
    
    if (student?.middle_school_foundation_completed) {
        return (
            <Alert variant="default" className="bg-green-50 border-green-200">
                <PartyPopper className="h-5 w-5 text-green-600" />
                <AlertTitle className="font-bold text-green-800">Profile Complete!</AlertTitle>
                <AlertDescription className="text-green-700">
                    You've successfully built your passion profile! Now, check out your personalized activity plan below.
                </AlertDescription>
            </Alert>
        );
    }

    return (
        <div className="space-y-6">
            <p className="text-gray-600">Answer these questions to help us understand what you're passionate about. Your responses will be used to create a personalized activity plan.</p>
            {QUIZ_QUESTIONS.map(({ key, question, placeholder }) => (
                <div key={key} className="space-y-2">
                    <Label htmlFor={key} className="font-semibold text-gray-800">{question}</Label>
                    <Textarea
                        id={key}
                        value={answers[key] || ''}
                        onChange={(e) => handleAnswerChange(key, e.target.value)}
                        placeholder={placeholder}
                        rows={3}
                        className="bg-white"
                        disabled={isLoading}
                    />
                </div>
            ))}
            <div className="text-right">
                <Button onClick={handleSubmit} disabled={isLoading || Object.values(answers).some(a => !a)}>
                    {isLoading ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                        </>
                    ) : (
                        'Generate My Profile'
                    )}
                </Button>
            </div>
        </div>
    );
}