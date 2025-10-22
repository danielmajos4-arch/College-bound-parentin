import React from 'react';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { MessageSquare, Zap, Target } from 'lucide-react';

const toolkitItems = [
    {
        icon: MessageSquare,
        title: "Conversation Starters",
        content: [
            "What was the most interesting thing you learned today, and why did it catch your attention?",
            "If you could create a YouTube channel about anything, what would it be?",
            "What's a problem in our community or school that you think you could help solve?",
            "Let's look at your favorite game or app. What makes it so good? How would you make it better?",
            "Instead of 'what do you want to be when you grow up,' let's talk about what kinds of problems you'd like to solve."
        ]
    },
    {
        icon: Zap,
        title: "Turning Hobbies into Projects",
        content: [
            "**Gaming -> Game Design:** Encourage them to try simple coding platforms like Scratch or Roblox Studio to create their own mini-game.",
            "**Art -> Community Mural:** Could they propose a small mural project for a school hallway or a local community center?",
            "**Reading -> Book Club/Blog:** Help them start a small book club with friends or a simple blog to review what they're reading.",
            "**Social Media -> Content Creation:** Challenge them to create a positive, informative TikTok or Instagram account about one of their passions."
        ]
    },
    {
        icon: Target,
        title: "Questions for Teachers",
        content: [
            "Beyond grades, where do you see my child really light up or show the most curiosity?",
            "What is a skill my child has that might not show up on a report card?",
            "Are there any school clubs or activities you think would be a great fit for their personality and interests?",
            "In your subject, are there any advanced topics or projects they could explore outside of class?"
        ]
    }
];

export default function ParentCoachToolkit() {
    return (
        <div className="space-y-4">
            <p className="text-gray-600 text-sm">
                Your role isn't about pressure; it's about being a supportive coach. Use these tools to spark meaningful conversations and guide your child's journey of self-discovery.
            </p>
            
            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                {toolkitItems.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <AccordionItem key={index} value={`item-${index}`}>
                            <AccordionTrigger className="font-semibold text-gray-800 hover:no-underline">
                                <div className="flex items-center gap-3">
                                    <Icon className="w-5 h-5 text-purple-600" />
                                    {item.title}
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                                    {item.content.map((point, pIndex) => (
                                        <li key={pIndex} dangerouslySetInnerHTML={{ __html: point }}></li>
                                    ))}
                                </ul>
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>
        </div>
    );
}