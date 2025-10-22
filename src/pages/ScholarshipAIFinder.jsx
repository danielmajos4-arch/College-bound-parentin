
import React, { useState, useRef } from 'react';
import { User } from '@/api/entities';
import { ScholarshipUpload } from '@/api/entities';
import { ScholarshipRecommendation } from '@/api/entities';
import { ScholarshipApplication } from '@/api/entities';
import { UploadFile, InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    Upload,
    FileText,
    Target,
    ExternalLink,
    Download,
    Heart,
    CheckCircle,
    Loader2,
    AlertCircle,
    Plus,
    ArrowRight
} from 'lucide-react';
import AuthGuard from '../components/auth/AuthGuard'; // Added AuthGuard import

// Helper function to add delay between API calls
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function ScholarshipAIFinderContent() {
    const [user, setUser] = useState(null);
    const [step, setStep] = useState(1);
    const [uploads, setUploads] = useState({ transcript: null, resume: null });
    const [preferences, setPreferences] = useState({
        majors: [],
        gpa: '',
        demographics: [],
        state: '',
        city: '',
        interests: [],
        deadlineWindow: '6months'
    });
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState({ current: 0, total: 0, message: '' });

    const transcriptRef = useRef(null);
    const resumeRef = useRef(null);

    React.useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await User.me();
                setUser(userData);
            } catch (error) {
                console.error('Error loading user:', error);
            }
        };
        loadUser();
    }, []);

    const handleFileUpload = async (type, file) => {
        if (!file || !user) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });

            await ScholarshipUpload.create({
                user_id: user.id,
                file_url,
                file_type: type
            });

            setUploads(prev => ({ ...prev, [type]: file_url }));

            if (typeof window !== 'undefined' && window.analytics) {
                window.analytics.track('pillar7_uploads_added', { count: 1 });
            }
        } catch (error) {
            console.error('Error uploading file:', error);
        }
        setIsUploading(false);
    };

    const handleCurateScholarships = async () => {
        if (!user) return;

        setIsLoading(true);
        setLoadingProgress({ current: 0, total: 100, message: 'Analyzing your profile and preferences...' });
        
        try {
            // Prepare file URLs for AI analysis
            const fileUrls = [];
            if (uploads.transcript) fileUrls.push(uploads.transcript);
            if (uploads.resume) fileUrls.push(uploads.resume);

            const prompt = `
                Generate 25 diverse, high-quality scholarship recommendations for a student with these details:

                Manual Preferences:
                - Intended Majors: ${preferences.majors.join(', ')}
                - GPA: ${preferences.gpa}
                - State: ${preferences.state}
                - City: ${preferences.city}
                - Demographics: ${preferences.demographics.join(', ')}
                - Interests: ${preferences.interests.join(', ')}
                - Deadline Window: ${preferences.deadlineWindow}

                ${fileUrls.length > 0 ? `
                IMPORTANT: I have also uploaded ${fileUrls.includes(uploads.transcript) ? 'a transcript' : ''}${fileUrls.includes(uploads.transcript) && fileUrls.includes(uploads.resume) ? ' and ' : ''}${fileUrls.includes(uploads.resume) ? 'a resume' : ''}.

                Please carefully analyze these uploaded documents to extract:
                - Actual GPA and class rank (if different from manually entered)
                - Specific courses taken and academic rigor (AP, IB, Honors courses)
                - Extracurricular activities, leadership positions, and achievements
                - Awards, honors, and recognition received
                - Work experience and volunteer service
                - Special talents, skills, or unique experiences

                Use this document analysis to enhance your scholarship matching beyond just the manual preferences. Look for scholarships that match the student's specific achievements, academic record, and demonstrated interests from their actual transcript and resume.
                ` : ''}

                For each scholarship, provide:
                - title (string)
                - provider (string)
                - url (string, realistic scholarship website URL)
                - amount_min (number, can be 0)
                - amount_max (number)
                - deadline_date (YYYY-MM-DD format, within next ${preferences.deadlineWindow === '3months' ? '3 months' : preferences.deadlineWindow === '6months' ? '6 months' : '12 months'})
                - eligibility_notes (string, brief requirements)
                - match_reason (string, explain why this matches the student based on both preferences AND document analysis)

                Focus on quality over quantity. Include a mix of:
                - Merit-based scholarships (match to specific academic achievements from documents)
                - Need-based scholarships
                - Field-specific scholarships (match to intended major and coursework)
                - Activity-based scholarships (match to specific extracurriculars from resume)
                - Leadership scholarships (match to leadership roles from documents)
                - Local/state scholarships
                - National scholarships
                - Essay-based scholarships
                - Service-based scholarships (match to volunteer work from documents)

                Prioritize scholarships that have the strongest match to the student's actual documented achievements and profile.
            `;

            setLoadingProgress({ current: 30, total: 100, message: 'Finding scholarships with AI...' });

            const requestData = {
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        scholarships: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    provider: { type: "string" },
                                    url: { type: "string" },
                                    amount_min: { type: "number" },
                                    amount_max: { type: "number" },
                                    deadline_date: { type: "string" },
                                    eligibility_notes: { type: "string" },
                                    match_reason: { type: "string" }
                                },
                                required: ["title", "provider", "url", "amount_max", "deadline_date", "match_reason"]
                            }
                        }
                    }
                }
            };

            // Include file URLs if documents were uploaded
            if (fileUrls.length > 0) {
                requestData.file_urls = fileUrls;
            }

            const result = await InvokeLLM(requestData);

            setLoadingProgress({ current: 60, total: 100, message: 'Saving recommendations to your profile...' });

            if (result.scholarships) {
                // Save recommendations to database with rate limiting protection
                const savedRecommendations = [];
                const batchSize = 5; // Process 5 at a time
                const delayBetweenBatches = 1000; // 1 second delay between batches
                
                for (let i = 0; i < result.scholarships.length; i += batchSize) {
                    const batch = result.scholarships.slice(i, i + batchSize);
                    const progress = Math.min(60 + (i / result.scholarships.length) * 35, 95);
                    setLoadingProgress({ 
                        current: progress, 
                        total: 100, 
                        message: `Saving ${i + 1}-${Math.min(i + batchSize, result.scholarships.length)} of ${result.scholarships.length} scholarships...` 
                    });
                    
                    const batchPromises = batch.map(async (scholarship) => {
                        try {
                            // Check if already exists to avoid duplicates (optional, might rely on unique DB constraints)
                            // For simplicity, we're not re-checking in this loop for existing ones,
                            // assuming each AI-generated recommendation is treated as new for this session.
                            const saved = await ScholarshipRecommendation.create({
                                user_id: user.id,
                                ...scholarship,
                                status: 'Suggested'
                            });
                            return saved;
                        } catch (error) {
                            console.error('Error saving recommendation:', error);
                            return null;
                        }
                    });
                    
                    const batchResults = await Promise.all(batchPromises);
                    savedRecommendations.push(...batchResults.filter(r => r !== null));
                    
                    // Add delay between batches to avoid rate limiting
                    if (i + batchSize < result.scholarships.length) {
                        await delay(delayBetweenBatches);
                    }
                }

                setLoadingProgress({ current: 100, total: 100, message: 'Complete!' });
                setRecommendations(savedRecommendations);
                setStep(3);

                if (typeof window !== 'undefined' && window.analytics) {
                    window.analytics.track('pillar7_curate_run', {
                        num_returned: savedRecommendations.length,
                        documents_analyzed: fileUrls.length
                    });
                }
            }
        } catch (error) {
            console.error('Error curating scholarships:', error);
            setLoadingProgress({ current: 0, total: 100, message: 'Error occurred while finding scholarships.' });
        }
        setIsLoading(false);
    };

    const handleSaveScholarship = async (recommendation) => {
        try {
            await ScholarshipRecommendation.update(recommendation.id, { status: 'Saved' });
            setRecommendations(prev =>
                prev.map(r => r.id === recommendation.id ? { ...r, status: 'Saved' } : r)
            );

            if (typeof window !== 'undefined' && window.analytics) {
                window.analytics.track('pillar7_recommendation_saved', { id: recommendation.id });
            }
        } catch (error) {
            console.error('Error saving scholarship:', error);
        }
    };

    const handleApplyScholarship = async (recommendation) => {
        const confirmed = window.confirm(`Are you ready to apply to ${recommendation.title}? This will open the application link and log it in your applications.`);

        if (confirmed) {
            try {
                // Create application record
                await ScholarshipApplication.create({
                    user_id: user.id,
                    title: recommendation.title,
                    provider: recommendation.provider,
                    url: recommendation.url,
                    amount_estimate: recommendation.amount_max,
                    deadline_date: recommendation.deadline_date,
                    submitted_at: new Date().toISOString(),
                    result: 'Pending'
                });

                // Update recommendation status
                await ScholarshipRecommendation.update(recommendation.id, { status: 'Applied' });
                setRecommendations(prev =>
                    prev.map(r => r.id === recommendation.id ? { ...r, status: 'Applied' } : r)
                );

                if (typeof window !== 'undefined' && window.analytics) {
                    window.analytics.track('pillar7_application_logged', { id: recommendation.id });
                }

                // Open application link
                window.open(recommendation.url, '_blank');
            } catch (error) {
                console.error('Error logging application:', error);
            }
        }
    };

    const exportToCSV = () => {
        const csv = [
            ['Title', 'Provider', 'Amount Range', 'Deadline', 'URL', 'Match Reason'].join(','),
            ...recommendations.map(r => [
                `"${r.title}"`,
                `"${r.provider}"`,
                `"$${r.amount_min || 0} - $${r.amount_max}"`,
                r.deadline_date,
                r.url,
                `"${r.match_reason}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'scholarship_recommendations.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    if (step === 1) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                        <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Scholarships AI</h1>
                        <p className="text-gray-600">Step 1: Upload Documents</p>
                    </div>
                </div>

                <Alert>
                    <FileText className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Important:</strong> Upload your transcript and resume to help us find the best scholarship matches for you.
                        We'll analyze your academic record and achievements to personalize recommendations.
                    </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5" />
                                Transcript
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <input
                                ref={transcriptRef}
                                type="file"
                                accept=".pdf,.docx"
                                onChange={(e) => handleFileUpload('transcript', e.target.files[0])}
                                className="hidden"
                            />
                            <Button
                                onClick={() => transcriptRef.current?.click()}
                                disabled={isUploading}
                                className="w-full"
                                variant="secondary"
                            >
                                {isUploading && uploads.transcript === null ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Uploading...
                                    </>
                                ) : uploads.transcript ? (
                                    <>
                                        <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                                        Transcript Uploaded
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Upload Transcript
                                    </>
                                )}
                            </Button>
                            <p className="text-xs text-gray-500 mt-2">PDF or DOCX format</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5" />
                                Resume
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <input
                                ref={resumeRef}
                                type="file"
                                accept=".pdf,.docx"
                                onChange={(e) => handleFileUpload('resume', e.target.files[0])}
                                className="hidden"
                            />
                            <Button
                                onClick={() => resumeRef.current?.click()}
                                disabled={isUploading}
                                className="w-full"
                                variant="secondary"
                            >
                                {isUploading && uploads.resume === null ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Uploading...
                                    </>
                                ) : uploads.resume ? (
                                    <>
                                        <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                                        Resume Uploaded
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Upload Resume
                                    </>
                                )}
                            </Button>
                            <p className="text-xs text-gray-500 mt-2">PDF or DOCX format</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="flex justify-center">
                    <Button
                        onClick={() => setStep(2)}
                        disabled={!uploads.transcript && !uploads.resume}
                        size="lg"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        Continue to Preferences
                        <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                </div>
            </div>
        );
    }

    if (step === 2) {
        return (
            <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                        <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Scholarships AI</h1>
                        <p className="text-gray-600">Step 2: Set Your Preferences</p>
                    </div>
                </div>

                {isLoading && (
                    <Card className="border-blue-200 bg-blue-50">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                <div className="flex-1">
                                    <h3 className="font-semibold text-blue-900">Finding Your Perfect Scholarships</h3>
                                    <p className="text-blue-700 text-sm mt-1">{loadingProgress.message}</p>
                                    <div className="w-full bg-blue-200 rounded-full h-2 mt-3">
                                        <div 
                                            className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                                            style={{ width: `${loadingProgress.current}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-blue-600 mt-1">{Math.round(loadingProgress.current)}% complete</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Academic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label>Intended Majors</Label>
                            <Input
                                placeholder="e.g., Computer Science, Business Administration, Mechanical Engineering (separate with commas)"
                                value={preferences.majors.join(', ')}
                                onChange={(e) => setPreferences(prev => ({
                                    ...prev,
                                    majors: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                                }))}
                            />
                            <p className="text-xs text-gray-500 mt-1">Enter multiple majors separated by commas</p>
                        </div>

                        <div>
                            <Label>GPA (if not on transcript)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                max="4.0"
                                placeholder="3.75"
                                value={preferences.gpa}
                                onChange={(e) => setPreferences(prev => ({
                                    ...prev,
                                    gpa: e.target.value
                                }))}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Location & Demographics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <Label>State</Label>
                                <Select
                                    value={preferences.state}
                                    onValueChange={(value) => setPreferences(prev => ({
                                        ...prev,
                                        state: value
                                    }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select your state" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="AL">Alabama</SelectItem>
                                        <SelectItem value="AK">Alaska</SelectItem>
                                        <SelectItem value="AZ">Arizona</SelectItem>
                                        <SelectItem value="AR">Arkansas</SelectItem>
                                        <SelectItem value="CA">California</SelectItem>
                                        <SelectItem value="CO">Colorado</SelectItem>
                                        <SelectItem value="CT">Connecticut</SelectItem>
                                        <SelectItem value="DE">Delaware</SelectItem>
                                        <SelectItem value="FL">Florida</SelectItem>
                                        <SelectItem value="GA">Georgia</SelectItem>
                                        <SelectItem value="HI">Hawaii</SelectItem>
                                        <SelectItem value="ID">Idaho</SelectItem>
                                        <SelectItem value="IL">Illinois</SelectItem>
                                        <SelectItem value="IN">Indiana</SelectItem>
                                        <SelectItem value="IA">Iowa</SelectItem>
                                        <SelectItem value="KS">Kansas</SelectItem>
                                        <SelectItem value="KY">Kentucky</SelectItem>
                                        <SelectItem value="LA">Louisiana</SelectItem>
                                        <SelectItem value="ME">Maine</SelectItem>
                                        <SelectItem value="MD">Maryland</SelectItem>
                                        <SelectItem value="MA">Massachusetts</SelectItem>
                                        <SelectItem value="MI">Michigan</SelectItem>
                                        <SelectItem value="MN">Minnesota</SelectItem>
                                        <SelectItem value="MS">Mississippi</SelectItem>
                                        <SelectItem value="MO">Missouri</SelectItem>
                                        <SelectItem value="MT">Montana</SelectItem>
                                        <SelectItem value="NE">Nebraska</SelectItem>
                                        <SelectItem value="NV">Nevada</SelectItem>
                                        <SelectItem value="NH">New Hampshire</SelectItem>
                                        <SelectItem value="NJ">New Jersey</SelectItem>
                                        <SelectItem value="NM">New Mexico</SelectItem>
                                        <SelectItem value="NY">New York</SelectItem>
                                        <SelectItem value="NC">North Carolina</SelectItem>
                                        <SelectItem value="ND">North Dakota</SelectItem>
                                        <SelectItem value="OH">Ohio</SelectItem>
                                        <SelectItem value="OK">Oklahoma</SelectItem>
                                        <SelectItem value="OR">Oregon</SelectItem>
                                        <SelectItem value="PA">Pennsylvania</SelectItem>
                                        <SelectItem value="RI">Rhode Island</SelectItem>
                                        <SelectItem value="SC">South Carolina</SelectItem>
                                        <SelectItem value="SD">South Dakota</SelectItem>
                                        <SelectItem value="TN">Tennessee</SelectItem>
                                        <SelectItem value="TX">Texas</SelectItem>
                                        <SelectItem value="UT">Utah</SelectItem>
                                        <SelectItem value="VT">Vermont</SelectItem>
                                        <SelectItem value="VA">Virginia</SelectItem>
                                        <SelectItem value="WA">Washington</SelectItem>
                                        <SelectItem value="WV">West Virginia</SelectItem>
                                        <SelectItem value="WI">Wisconsin</SelectItem>
                                        <SelectItem value="WY">Wyoming</SelectItem>
                                        <SelectItem value="DC">Washington D.C.</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>City</Label>
                                <Input
                                    placeholder="e.g., Los Angeles, Houston"
                                    value={preferences.city}
                                    onChange={(e) => setPreferences(prev => ({
                                        ...prev,
                                        city: e.target.value
                                    }))}
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Demographics (optional)</Label>
                            <Input
                                placeholder="e.g., First-generation college student, Minority, Military family (separate with commas)"
                                value={preferences.demographics.join(', ')}
                                onChange={(e) => setPreferences(prev => ({
                                    ...prev,
                                    demographics: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                                }))}
                            />
                            <p className="text-xs text-gray-500 mt-1">Enter multiple demographics separated by commas</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Interests & Timeline</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label>Interests & Activities</Label>
                            <Input
                                placeholder="e.g., Community service, Leadership, Research, Athletics (separate with commas)"
                                value={preferences.interests.join(', ')}
                                onChange={(e) => setPreferences(prev => ({
                                    ...prev,
                                    interests: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                                }))}
                            />
                            <p className="text-xs text-gray-500 mt-1">Enter multiple interests separated by commas</p>
                        </div>

                        <div>
                            <Label>Application Deadline Window</Label>
                            <Select
                                value={preferences.deadlineWindow}
                                onValueChange={(value) => setPreferences(prev => ({
                                    ...prev,
                                    deadlineWindow: value
                                }))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="3months">Next 3 months</SelectItem>
                                    <SelectItem value="6months">Next 6 months</SelectItem>
                                    <SelectItem value="12months">Next 12 months</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-center gap-4">
                    <Button variant="outline" onClick={() => setStep(1)}>
                        Back
                    </Button>
                    <Button
                        onClick={handleCurateScholarships}
                        disabled={isLoading}
                        size="lg"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Finding Scholarships...
                            </>
                        ) : (
                            'Find My Scholarships'
                        )}
                    </Button>
                </div>
            </div>
        );
    }

    if (step === 3) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                            <Target className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Scholarship Recommendations</h1>
                            <p className="text-gray-600">Found {recommendations.length} matching scholarships</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" onClick={exportToCSV}>
                            <Download className="w-4 h-4 mr-2" />
                            Export CSV
                        </Button>
                        <Button onClick={() => setStep(2)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Find More
                        </Button>
                    </div>
                </div>

                <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Important:</strong> Always verify eligibility requirements on the sponsor's website before applying.
                    </AlertDescription>
                </Alert>

                <div className="grid gap-4">
                    {recommendations.map((rec) => (
                        <Card key={rec.id} className="border-l-4 border-l-blue-500">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="text-lg">{rec.title}</CardTitle>
                                        <p className="text-gray-600">{rec.provider}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="secondary">
                                            ${rec.amount_min || 0} - ${rec.amount_max?.toLocaleString()}
                                        </Badge>
                                        <Badge variant="outline">
                                            Due: {new Date(rec.deadline_date).toLocaleDateString()}
                                        </Badge>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <p className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
                                        <strong>Why it's a match:</strong> {rec.match_reason}
                                    </p>

                                    {rec.eligibility_notes && (
                                        <p className="text-sm text-gray-600">
                                            <strong>Requirements:</strong> {rec.eligibility_notes}
                                        </p>
                                    )}

                                    <div className="flex gap-2">
                                        {rec.status === 'Suggested' && (
                                            <>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleSaveScholarship(rec)}
                                                >
                                                    <Heart className="w-3 h-3 mr-1" />
                                                    Save
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleApplyScholarship(rec)}
                                                >
                                                    Apply
                                                    <ExternalLink className="w-3 h-3 ml-1" />
                                                </Button>
                                            </>
                                        )}

                                        {rec.status === 'Saved' && (
                                            <>
                                                <Badge variant="secondary">
                                                    <CheckCircle className="w-3 h-3 mr-1" />
                                                    Saved
                                                </Badge>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleApplyScholarship(rec)}
                                                >
                                                    Apply
                                                    <ExternalLink className="w-3 h-3 ml-1" />
                                                </Button>
                                            </>
                                        )}

                                        {rec.status === 'Applied' && (
                                            <Badge variant="default">
                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                Applied
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return null;
}

export default function ScholarshipAIFinder() {
    return (
        <AuthGuard>
            <ScholarshipAIFinderContent />
        </AuthGuard>
    );
}
