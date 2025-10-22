import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Sparkles, User as UserIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function AskAnything() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState([]);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [conversation, isLoading]);

  const handleQuery = async () => {
    if (!query.trim()) return;

    const userMessage = { role: 'user', content: query };
    setConversation((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setQuery('');

    try {
      const prompt = `You are "College Prep AI," a friendly and knowledgeable college admissions expert from College Bound Parenting. Your task is to provide comprehensive answers and guidance on general college preparation topics, including admissions, scholarships, test strategies, essays, and more. 

Do not answer questions about how to use the College Bound Parenting platform itself. If asked a platform-specific question, politely redirect the user to the 'CBP Platform Assistant' tool, which is available on the dashboard.

User question: "${query}"

Provide a clear, helpful, and encouraging answer.`;

      const response = await base44.integrations.Core.InvokeLLM({ prompt });

      const aiMessage = { role: 'ai', content: response };
      setConversation((prev) => [...prev, aiMessage]);

    } catch (error) {
      const errorMessage = { role: 'ai', content: "Sorry, I encountered an error. Please try again." };
      setConversation((prev) => [...prev, errorMessage]);
      console.error("Error asking AI:", error);
    }
    setIsLoading(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ask Us Anything (AI)</h1>
          <p className="text-gray-600">Your personal college prep AI assistant, available 24/7.</p>
        </div>
      </div>

      <Card className="flex-1 flex flex-col shadow-lg border-0 overflow-hidden">
        <CardContent ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {conversation.length === 0 ? (
            <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full">
              <Sparkles className="w-12 h-12 mb-4 text-gray-300" />
              <p>Ask a question about college prep to get started!</p>
              <p className="text-sm">e.g., "What's the difference between Early Action and Early Decision?"</p>
            </div>
          ) : (
            conversation.map((msg, index) => (
              <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                {msg.role === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-gray-600" />
                  </div>
                )}
                <div className={`max-w-xl rounded-lg px-4 py-3 ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                  <ReactMarkdown className="prose prose-sm max-w-none">{msg.content}</ReactMarkdown>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                    <UserIcon className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                <Loader2 className="w-4 h-4 text-gray-600 animate-spin" />
              </div>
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
              placeholder="Type your college prep question here..."
              className="pr-24"
              rows={2}
              disabled={isLoading}
            />
            <Button
              onClick={handleQuery}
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