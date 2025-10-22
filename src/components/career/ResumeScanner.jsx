import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { UploadFile, InvokeLLM } from '@/api/integrations';
import { FileText, Upload, CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';

export default function ResumeScanner({ careerProfile, student }) {
    const [scanResults, setScanResults] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);

    const handleFileUpload = async (file) => {
        if (!file) return;
        
        if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
            toast.error("Please upload a PDF file.");
            return;
        }

        try {
            const { file_url } = await UploadFile({ file });
            setUploadedFile(file_url);
            toast.success("Resume uploaded successfully!");
        } catch (error) {
            console.error("Error uploading file:", error);
            toast.error("Failed to upload resume. Please try again.");
        }
    };

    const scanResume = async () => {
        if (!uploadedFile) {
            toast.error("Please upload a resume first.");
            return;
        }

        setIsScanning(true);
        try {
            const prompt = `
                Analyze this resume for ATS optimization and professional quality. Focus on:
                
                1. ATS Compatibility (keywords, formatting, sections)
                2. Content Quality (action verbs, quantified achievements)
                3. Professional Presentation (consistency, clarity)
                4. Alignment with target roles: ${careerProfile.target_roles?.join(', ')}
                5. Industry fit for: ${careerProfile.target_industries?.join(', ')}
                
                Provide specific, actionable feedback with examples.
            `;

            const analysis = await InvokeLLM({
                prompt,
                file_urls: [uploadedFile],
                response_json_schema: {
                    type: "object",
                    properties: {
                        overall_score: { type: "number", minimum: 0, maximum: 100 },
                        ats_score: { type: "number", minimum: 0, maximum: 100 },
                        content_score: { type: "number", minimum: 0, maximum: 100 },
                        presentation_score: { type: "number", minimum: 0, maximum: 100 },
                        strengths: { type: "array", items: { type: "string" } },
                        improvements: { 
                            type: "array", 
                            items: { 
                                type: "object",
                                properties: {
                                    issue: { type: "string" },
                                    suggestion: { type: "string" },
                                    priority: { type: "string", "enum": ["high", "medium", "low"] }
                                }
                            }
                        },
                        keywords_missing: { type: "array", items: { type: "string" } },
                        action_items: { type: "array", items: { type: "string" } }
                    }
                }
            });

            setScanResults(analysis);
            toast.success("Resume analysis complete!");
        } catch (error) {
            console.error("Error scanning resume:", error);
            toast.error("Failed to analyze resume. Please try again.");
        }
        setIsScanning(false);
    };

    const getScoreColor = (score) => {
        if (score >= 80) return "text-green-600";
        if (score >= 60) return "text-yellow-600";
        return "text-red-600";
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return "bg-red-100 text-red-800";
            case 'medium': return "bg-yellow-100 text-yellow-800";
            case 'low': return "bg-green-100 text-green-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Resume Scanner & Optimizer
                    </CardTitle>
                    <p className="text-gray-600">
                        Upload your resume to get AI-powered feedback on ATS optimization, content quality, and professional presentation.
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={(e) => handleFileUpload(e.target.files[0])}
                                className="hidden"
                                id="resume-upload"
                            />
                            <label htmlFor="resume-upload" className="cursor-pointer">
                                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-lg font-medium text-gray-900 mb-2">Upload Your Resume</p>
                                <p className="text-gray-500">PDF format, max 10MB</p>
                            </label>
                        </div>

                        {uploadedFile && (
                            <Alert>
                                <CheckCircle2 className="h-4 w-4" />
                                <AlertDescription>
                                    Resume uploaded successfully! Ready for analysis.
                                </AlertDescription>
                            </Alert>
                        )}

                        <Button 
                            onClick={scanResume} 
                            disabled={!uploadedFile || isScanning}
                            className="w-full"
                        >
                            {isScanning ? "Analyzing..." : "Scan Resume"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {scanResults && (
                <Card>
                    <CardHeader>
                        <CardTitle>Analysis Results</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Overall Scores */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center">
                                <div className={`text-2xl font-bold ${getScoreColor(scanResults.overall_score)}`}>
                                    {scanResults.overall_score}%
                                </div>
                                <p className="text-sm text-gray-600">Overall Score</p>
                            </div>
                            <div className="text-center">
                                <div className={`text-2xl font-bold ${getScoreColor(scanResults.ats_score)}`}>
                                    {scanResults.ats_score}%
                                </div>
                                <p className="text-sm text-gray-600">ATS Compatible</p>
                            </div>
                            <div className="text-center">
                                <div className={`text-2xl font-bold ${getScoreColor(scanResults.content_score)}`}>
                                    {scanResults.content_score}%
                                </div>
                                <p className="text-sm text-gray-600">Content Quality</p>
                            </div>
                            <div className="text-center">
                                <div className={`text-2xl font-bold ${getScoreColor(scanResults.presentation_score)}`}>
                                    {scanResults.presentation_score}%
                                </div>
                                <p className="text-sm text-gray-600">Presentation</p>
                            </div>
                        </div>

                        {/* Strengths */}
                        {scanResults.strengths?.length > 0 && (
                            <div>
                                <h3 className="font-semibold text-green-600 mb-3 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Strengths
                                </h3>
                                <div className="space-y-2">
                                    {scanResults.strengths.map((strength, idx) => (
                                        <div key={idx} className="flex items-start gap-2">
                                            <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            <p className="text-sm">{strength}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Improvements */}
                        {scanResults.improvements?.length > 0 && (
                            <div>
                                <h3 className="font-semibold text-orange-600 mb-3 flex items-center gap-2">
                                    <Lightbulb className="w-4 h-4" />
                                    Recommended Improvements
                                </h3>
                                <div className="space-y-3">
                                    {scanResults.improvements.map((improvement, idx) => (
                                        <div key={idx} className="border rounded-lg p-4">
                                            <div className="flex items-start justify-between mb-2">
                                                <h4 className="font-medium text-gray-900">{improvement.issue}</h4>
                                                <Badge className={getPriorityColor(improvement.priority)}>
                                                    {improvement.priority} priority
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-gray-600">{improvement.suggestion}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Missing Keywords */}
                        {scanResults.keywords_missing?.length > 0 && (
                            <div>
                                <h3 className="font-semibold text-blue-600 mb-3">Missing Keywords</h3>
                                <div className="flex flex-wrap gap-2">
                                    {scanResults.keywords_missing.map((keyword, idx) => (
                                        <Badge key={idx} variant="outline" className="text-blue-600 border-blue-200">
                                            {keyword}
                                        </Badge>
                                    ))}
                                </div>
                                <p className="text-sm text-gray-600 mt-2">
                                    Consider incorporating these industry-relevant keywords where appropriate.
                                </p>
                            </div>
                        )}

                        {/* Action Items */}
                        {scanResults.action_items?.length > 0 && (
                            <div>
                                <h3 className="font-semibold text-purple-600 mb-3">Next Steps</h3>
                                <div className="space-y-2">
                                    {scanResults.action_items.map((action, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <div className="w-4 h-4 rounded bg-purple-100 text-purple-600 text-xs flex items-center justify-center font-bold">
                                                {idx + 1}
                                            </div>
                                            <p className="text-sm">{action}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}