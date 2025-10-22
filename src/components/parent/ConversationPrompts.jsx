import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Copy, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const SAMPLE_PROMPTS = [
    {
        topic: 'academic',
        prompt_text: "What's been the most interesting thing you've learned in your classes lately?",
        length: 'short',
        tags: ['curiosity', 'learning']
    },
    {
        topic: 'engagement',
        prompt_text: "Tell me about something you're excited about in your clubs or activities.",
        length: 'short',
        tags: ['involvement', 'passion']
    },
    {
        topic: 'wellness',
        prompt_text: "What helps you feel most at home on campus?",
        length: 'short',
        tags: ['belonging', 'support']
    },
    {
        topic: 'financial',
        prompt_text: "Do you need any help planning for next semester's expenses?",
        length: 'short',
        tags: ['planning', 'support']
    }
];

export default function ConversationPrompts({ prompts, student, snapshot }) {
    const [selectedPrompts, setSelectedPrompts] = useState([]);
    const [currentSet, setCurrentSet] = useState(0);

    useEffect(() => {
        // Select contextual prompts based on student data
        const availablePrompts = prompts.length > 0 ? prompts : SAMPLE_PROMPTS;
        
        // For now, show a rotating set of 3 prompts
        const startIndex = currentSet * 3;
        const selectedSet = availablePrompts.slice(startIndex, startIndex + 3);
        
        if (selectedSet.length === 0 && availablePrompts.length > 0) {
            setSelectedPrompts(availablePrompts.slice(0, 3));
        } else {
            setSelectedPrompts(selectedSet);
        }
    }, [prompts, currentSet]);

    const handleCopy = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success("Prompt copied to clipboard!");
        } catch (error) {
            toast.error("Failed to copy prompt");
        }
    };

    const rotatePrompts = () => {
        const availablePrompts = prompts.length > 0 ? prompts : SAMPLE_PROMPTS;
        const maxSets = Math.ceil(availablePrompts.length / 3);
        setCurrentSet((prev) => (prev + 1) % maxSets);
    };

    const getTopicColor = (topic) => {
        const colors = {
            academic: 'bg-blue-100 text-blue-800',
            engagement: 'bg-green-100 text-green-800',
            wellness: 'bg-purple-100 text-purple-800',
            financial: 'bg-orange-100 text-orange-800'
        };
        return colors[topic] || 'bg-gray-100 text-gray-800';
    };

    const getTopicIcon = (topic) => {
        // You could add specific icons for each topic
        return <MessageCircle className="w-4 h-4" />;
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <MessageCircle className="w-5 h-5" />
                            Conversation Starters
                        </CardTitle>
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={rotatePrompts}
                        >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            New Suggestions
                        </Button>
                    </div>
                    <p className="text-gray-600">
                        Thoughtful questions to stay connected with {student?.first_name || 'your student'} 
                        without being intrusive.
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <AnimatePresence mode="wait">
                        {selectedPrompts.map((prompt, index) => (
                            <motion.div
                                key={`${currentSet}-${index}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card className="bg-gray-50 border-l-4 border-l-blue-500">
                                    <CardContent className="p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    {getTopicIcon(prompt.topic)}
                                                    <Badge className={getTopicColor(prompt.topic)}>
                                                        {prompt.topic}
                                                    </Badge>
                                                    {prompt.tags && prompt.tags.map(tag => (
                                                        <Badge key={tag} variant="outline" className="text-xs">
                                                            {tag}
                                                        </Badge>
                                                    ))}
                                                </div>
                                                <p className="text-gray-900 font-medium">
                                                    "{prompt.prompt_text}"
                                                </p>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleCopy(prompt.prompt_text)}
                                                className="shrink-0"
                                            >
                                                <Copy className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </CardContent>
            </Card>

            {/* Tips for Parents */}
            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="text-blue-900">Tips for Meaningful Conversations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
                        <div>
                            <h4 className="font-medium mb-1">✅ Do:</h4>
                            <ul className="space-y-1 text-blue-700">
                                <li>• Ask open-ended questions</li>
                                <li>• Listen more than you speak</li>
                                <li>• Celebrate their achievements</li>
                                <li>• Respect their independence</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-medium mb-1">❌ Avoid:</h4>
                            <ul className="space-y-1 text-blue-700">
                                <li>• Interrogating about grades</li>
                                <li>• Offering unsolicited advice</li>
                                <li>• Comparing to other students</li>
                                <li>• Bringing up every concern at once</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}