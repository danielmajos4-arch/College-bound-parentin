import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function PlatformAssistantWidget() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    // Navigate to Platform AI Assistant with the query as a parameter
    const url = `${createPageUrl("PlatformAIAssistant")}?query=${encodeURIComponent(query.trim())}`;
    navigate(url);
    setQuery(""); // Clear the input
  };

  return (
    <Card className="shadow-brand border-0 rounded-brand-lg bg-gradient-to-r from-gray-50 to-slate-50">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Bot className="w-5 h-5 text-gray-600" />
                    CBP Platform Assistant
                </CardTitle>
                <p className="text-sm text-gray-600">Need help navigating the platform? I can help!</p>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., Where can I find the 9 Pillars?"
            className="flex-1" />

                    <Button
            type="submit"
            disabled={!query.trim()}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4">

                        <ArrowRight className="w-4 h-4" />
                    </Button>
                </form>
            </CardContent>
        </Card>);

}