
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { InvokeLLM } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Bot, User as UserIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import PremiumGuard from '../components/auth/PremiumGuard';

function PlatformAIAssistantContent() {
    const location = useLocation();
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [conversation, setConversation] = useState([]);
    const chatContainerRef = useRef(null);
    const hasHandledInitialQuery = useRef(false);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [conversation, isLoading]);
    
    const handleQuery = useCallback(async (initialQuery = null) => {
        const currentQuery = initialQuery || query;
        if (!currentQuery.trim()) return;

        const userMessage = { role: 'user', content: currentQuery };
        setConversation(prev => [...prev, userMessage]);
        setIsLoading(true);
        if (!initialQuery) {
            setQuery('');
        }

        try {
            const prompt = `You are the 'CBP Platform Assistant', a helpful AI guide for the College Bound Parenting application. Your primary role is to answer questions ONLY about how to use this platform, where to find features, and common FAQs about the app's functionalities.

Examples of questions you should answer:
- "How do I update my profile?"
- "Where is the 9 Pillars content?"
- "What is the Roadmap AI?"

If a user asks a general college preparation question (e.g., about admissions, scholarships, essays, test strategies), you MUST politely redirect them to the 'College Prep AI' tool. Do not answer the college prep question yourself.

Example of a redirect: "That's a great question about college prep! For those kinds of topics, please use the 'College Prep AI' tool, which you can find in the main navigation menu. It's specifically designed to help with that. I'm here to help with any questions about using the platform itself."

Now, answer the following user question about the platform:
User question: "${currentQuery}"`;

            const response = await InvokeLLM({ prompt });
            
            const aiMessage = { role: 'ai', content: response };
            setConversation(prev => [...prev, aiMessage]);

        } catch (error) {
            const errorMessage = { role: 'ai', content: "Sorry, I encountered an error. Please try again." };
            setConversation(prev => [...prev, errorMessage]);
            console.error("Error asking AI:", error);
        }
        setIsLoading(false);
    }, [query]);

    useEffect(() => {
        if (!hasHandledInitialQuery.current) {
            const searchParams = new URLSearchParams(location.search);
            const initialQuery = searchParams.get('query');
            if (initialQuery) {
                hasHandledInitialQuery.current = true;
                handleQuery(initialQuery);
            }
        }
    }, [location.search, handleQuery]);

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto flex flex-col h-[calc(100vh-4rem)]">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-gray-500 to-gray-700 rounded-xl flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">CBP Platform Assistant</h1>
                    <p className="text-gray-600">Your guide to navigating the College Bound Parenting app.</p>
                </div>
            </div>

            <Card className="flex-1 flex flex-col shadow-lg border-0 overflow-hidden">
                <CardContent ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {conversation.length === 0 && !isLoading ? (
                        <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full">
                            <Bot className="w-12 h-12 mb-4 text-gray-300"/>
                            <p>Ask a question to get started!</p>
                            <p className="text-sm">e.g., "Where can I find my upcoming events?"</p>
                        </div>
                    ) : (
                        conversation.map((msg, index) => (
                            <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                {msg.role === 'ai' && <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0"><Bot className="w-4 h-4 text-gray-600" /></div>}
                                <div className={`max-w-xl rounded-lg px-4 py-3 ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                    <ReactMarkdown className="prose prose-sm max-w-none">{msg.content}</ReactMarkdown>
                                </div>
                                {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0"><UserIcon className="w-4 h-4 text-white" /></div>}
                            </div>
                        ))
                    )}
                     {isLoading && (
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0"><Loader2 className="w-4 h-4 text-gray-600 animate-spin" /></div>
                            <div className="max-w-xl rounded-lg px-4 py-3 bg-gray-100 text-gray-800">
                                Thinking...
                            </div>
                        </div>
                    )}
                </CardContent>
                <div className="p-4 border-t bg-white rounded-b-lg">
                    <div className="relative">
                        <Textarea
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleQuery()}
                            placeholder="Type your question about the platform..."
                            className="pr-24"
                            rows={2}
                            disabled={isLoading}
                        />
                        <Button
                            onClick={() => handleQuery()}
                            disabled={isLoading || !query.trim()}
                            className="absolute right-2 bottom-2"
                        >
                            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Ask'}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}

export default function PlatformAIAssistant() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access the Platform AI Assistant">
            <PlatformAIAssistantContent />
        </PremiumGuard>
    );
}
