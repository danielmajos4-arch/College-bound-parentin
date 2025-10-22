
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { InvokeLLM } from '@/api/integrations';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Copy } from 'lucide-react';

const APPEAL_REASONS = [
    { id: 'income_change', label: 'Change in family income or financial situation' },
    { id: 'competing_offer', label: 'Received a more competitive offer from a peer institution' },
    { id: 'medical_expense', label: 'Unforeseen medical expenses' },
    { id: 'new_achievement', label: 'New significant academic or extracurricular achievement' },
];

export default function AppealLetterGenerator({ isOpen, onOpenChange, student, letter }) {
    const [selectedReasons, setSelectedReasons] = useState([]);
    const [customDetails, setCustomDetails] = useState('');
    const [generatedLetter, setGeneratedLetter] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerate = async () => {
        setIsGenerating(true);
        setGeneratedLetter('');

        const reasonsText = selectedReasons.map(rId => APPEAL_REASONS.find(r => r.id === rId)?.label).join(', ');

        const prompt = `
            Draft a polite and professional financial aid appeal letter.

            Student Name: ${student.first_name} ${student.last_name}
            College Name: ${letter.college_name}
            
            Reasons for appeal:
            - ${reasonsText}

            Additional user-provided context:
            - ${customDetails}

            The current offer details are:
            - Cost of Attendance: $${letter.coa_usd}
            - Net Cost: $${letter.net_cost_usd}

            The letter should:
            1. Express gratitude for the admission and initial offer.
            2. Clearly state the purpose of the letter: to appeal for additional financial aid.
            3. Briefly and professionally explain the reasons for the appeal based on the context provided.
            4. Politely request a re-evaluation of the financial aid package.
            5. Conclude by reiterating strong interest in attending the college.
            6. Be concise, respectful, and under 300 words.
            7. Use placeholders like [Your Name] and [Date].
        `;

        try {
            const response = await InvokeLLM({ prompt });
            setGeneratedLetter(response);
            if (window.analytics) {
                window.analytics.track('appeal_letter_generated', { college_name: letter.college_name });
            }
        } catch (error) {
            toast.error("Failed to generate letter. Please try again.");
            console.error(error);
        }
        setIsGenerating(false);
    };

    const handleCopyToClipboard = () => {
        navigator.clipboard.writeText(generatedLetter);
        toast.success("Letter copied to clipboard!");
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Draft Appeal Letter for {letter.college_name}</DialogTitle>
                    <DialogDescription>
                        Select the reasons for your appeal and add any specific details. The AI will generate a professional draft for you to review and edit.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid md:grid-cols-2 gap-8 py-4">
                    {/* Left side: Inputs */}
                    <div className="space-y-6">
                        <div>
                            <Label className="font-semibold">1. Select Reason(s) for Appeal</Label>
                            <div className="space-y-2 mt-2">
                                {APPEAL_REASONS.map(reason => (
                                    <div key={reason.id} className="flex items-center space-x-2">
                                        <Checkbox 
                                            id={reason.id} 
                                            onCheckedChange={(checked) => {
                                                setSelectedReasons(prev => 
                                                    checked ? [...prev, reason.id] : prev.filter(r => r !== reason.id)
                                                )
                                            }}
                                        />
                                        <label htmlFor={reason.id} className="text-sm">{reason.label}</label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="custom-details" className="font-semibold">2. Add Specific Details</Label>
                            <Textarea 
                                id="custom-details"
                                placeholder="Example: My parent was laid off on [Date]. Or: I received a merit scholarship of $15,000/year from [Peer University Name]."
                                value={customDetails}
                                onChange={(e) => setCustomDetails(e.target.value)}
                                className="mt-2 h-32"
                            />
                        </div>

                        <Button onClick={handleGenerate} disabled={isGenerating || selectedReasons.length === 0}>
                            {isGenerating ? "Generating..." : "Generate Draft"}
                        </Button>
                    </div>

                    {/* Right side: Output */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Label className="font-semibold">3. Review and Edit Your Draft</Label>
                            {generatedLetter && (
                                <Button variant="ghost" size="sm" onClick={handleCopyToClipboard}>
                                    <Copy className="w-4 h-4 mr-2" /> Copy
                                </Button>
                            )}
                        </div>
                        <Card className="h-96">
                            <CardContent className="p-4 h-full overflow-y-auto">
                                {isGenerating && <p className="text-center text-gray-500">Generating your letter...</p>}
                                <pre className="text-sm whitespace-pre-wrap font-sans">{generatedLetter}</pre>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <DialogFooter>
                    <Alert variant="destructive">
                        <AlertDescription className="text-xs">
                            This is an AI-generated draft. Always review and personalize it before sending. This does not constitute financial or legal advice. Appeal outcomes are not guaranteed.
                        </AlertDescription>
                    </Alert>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
