
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
    FileText, 
    Clock, 
    CheckCircle2, 
    AlertCircle, 
    Calendar,
    Download,
    ExternalLink,
    Phone,
    Mail,
    HelpCircle,
    DollarSign,
    Shield
} from 'lucide-react';
import PremiumGuard from '../components/auth/PremiumGuard';

const DocumentsChecklist = () => {
    const [checkedItems, setCheckedItems] = useState({});

    const documents = [
        {
            category: "Tax Information",
            items: [
                "Federal income tax returns (yours and your parents' if you're dependent)",
                "W-2 forms and other records of income",
                "Federal tax return transcripts (if available)",
                "Records of untaxed income"
            ]
        },
        {
            category: "Bank & Investment Records",
            items: [
                "Bank statements",
                "Investment records",
                "Records of stocks, bonds, and other investments",
                "Business and farm records"
            ]
        },
        {
            category: "Personal Information",
            items: [
                "Social Security Number",
                "Driver's license or state ID",
                "Alien Registration Number (if not a US citizen)",
                "Federal Student Aid ID (FSA ID)"
            ]
        },
        {
            category: "Other Documents",
            items: [
                "Records of benefits received",
                "Current mortgage information",
                "Medical and dental bills (if applicable)",
                "Child support records"
            ]
        }
    ];

    const toggleCheck = (category, index) => {
        const key = `${category}-${index}`;
        setCheckedItems(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const totalItems = documents.reduce((sum, cat) => sum + cat.items.length, 0);
    const checkedCount = Object.values(checkedItems).filter(Boolean).length;
    const progress = (checkedCount / totalItems) * 100;

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">Document Collection Progress</h3>
                <Progress value={progress} className="h-3 mb-2" />
                <p className="text-sm text-gray-600">{checkedCount} of {totalItems} documents collected</p>
            </div>

            {documents.map((category, categoryIndex) => (
                <Card key={categoryIndex}>
                    <CardHeader>
                        <CardTitle className="text-lg">{category.category}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {category.items.map((item, index) => {
                                const key = `${category.category}-${index}`;
                                const isChecked = checkedItems[key];
                                
                                return (
                                    <label key={index} className="flex items-start gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={isChecked || false}
                                            onChange={() => toggleCheck(category.category, index)}
                                            className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                        />
                                        <span className={`text-sm ${isChecked ? 'line-through text-gray-500' : 'text-gray-700'}`}>
                                            {item}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

const StepByStep = () => {
    const steps = [
        {
            step: 1,
            title: "Create Your FSA ID",
            description: "Both you and your parent (if you're dependent) need FSA IDs to sign the FAFSA electronically.",
            time: "5-10 minutes",
            link: "https://studentaid.gov/fsa-id",
            tips: [
                "Use your legal name exactly as it appears on your Social Security card",
                "Choose a secure password you'll remember",
                "Write down your username and password in a safe place"
            ]
        },
        {
            step: 2,
            title: "Gather Required Documents",
            description: "Collect all necessary financial and personal documents before starting your FAFSA.",
            time: "30-60 minutes",
            tips: [
                "Use the documents checklist in the Documents tab",
                "Have both student and parent information ready if you're dependent",
                "Get the most recent tax information available"
            ]
        },
        {
            step: 3,
            title: "Complete the FAFSA Online",
            description: "Fill out the Free Application for Federal Student Aid at studentaid.gov.",
            time: "30-45 minutes",
            link: "https://studentaid.gov/h/apply-for-aid/fafsa",
            tips: [
                "Save your progress frequently",
                "Answer questions accurately and completely",
                "List schools in order of preference"
            ]
        },
        {
            step: 4,
            title: "Review and Submit",
            description: "Carefully review all information before submitting your FAFSA.",
            time: "10-15 minutes",
            tips: [
                "Double-check all financial information",
                "Ensure school codes are correct",
                "Print a copy for your records"
            ]
        },
        {
            step: 5,
            title: "Monitor Your Status",
            description: "Check for updates and respond to any requests for additional information.",
            time: "Ongoing",
            tips: [
                "Watch for emails from Federal Student Aid",
                "Check your Student Aid Report (SAR)",
                "Contact schools directly if needed"
            ]
        }
    ];

    return (
        <div className="space-y-6">
            {steps.map((step, index) => (
                <Card key={index} className="relative">
                    <CardHeader>
                        <div className="flex items-start gap-4">
                            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                                {step.step}
                            </div>
                            <div className="flex-1">
                                <CardTitle className="text-lg mb-1">{step.title}</CardTitle>
                                <p className="text-gray-600 mb-2">{step.description}</p>
                                <div className="flex items-center gap-4 mb-3">
                                    <Badge variant="outline" className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {step.time}
                                    </Badge>
                                    {step.link && (
                                        <Button asChild variant="outline" size="sm">
                                            <a href={step.link} target="_blank" rel="noopener noreferrer">
                                                Go to Site
                                                <ExternalLink className="w-3 h-3 ml-1" />
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div>
                            <h4 className="font-semibold text-sm mb-2 text-gray-700">💡 Helpful Tips:</h4>
                            <ul className="space-y-1">
                                {step.tips.map((tip, tipIndex) => (
                                    <li key={tipIndex} className="text-sm text-gray-600 flex items-start gap-2">
                                        <span className="text-blue-600 mt-0.5">•</span>
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

const DeadlinesAndImportantDates = () => {
    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;

    const deadlines = [
        {
            date: "October 1",
            year: currentYear,
            title: "FAFSA Opens",
            description: "The earliest you can submit your FAFSA for the upcoming academic year",
            priority: "high"
        },
        {
            date: "March 2",
            year: nextYear,
            title: "Federal Deadline",
            description: "Federal deadline for FAFSA submission to be considered for maximum aid",
            priority: "critical"
        },
        {
            date: "June 30",
            year: nextYear,
            title: "Final Federal Deadline",
            description: "Last day to submit FAFSA for federal student aid consideration",
            priority: "critical"
        }
    ];

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'critical': return 'bg-red-100 text-red-800 border-red-200';
            case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
            default: return 'bg-blue-100 text-blue-800 border-blue-200';
        }
    };

    return (
        <div className="space-y-6">
            <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                    <strong>Important:</strong> Many states and colleges have earlier deadlines than the federal deadline. 
                    Check with your specific schools for their priority deadlines to maximize your financial aid eligibility.
                </AlertDescription>
            </Alert>

            <div className="grid gap-4">
                {deadlines.map((deadline, index) => (
                    <Card key={index} className={`border-l-4 ${getPriorityColor(deadline.priority)}`}>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-lg">{deadline.title}</CardTitle>
                                    <p className="text-sm text-gray-600">{deadline.date}, {deadline.year}</p>
                                </div>
                                <Badge className={getPriorityColor(deadline.priority)}>
                                    {deadline.priority}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-700">{deadline.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="bg-yellow-50 border-yellow-200">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-yellow-600" />
                        State-Specific Deadlines
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-700 mb-3">
                        Each state has its own deadline for state financial aid programs. Don't miss out on state grants and scholarships!
                    </p>
                    <Button asChild variant="outline">
                        <a href="https://studentaid.gov/apply-for-aid/fafsa/filling-out/state-deadlines" target="_blank" rel="noopener noreferrer">
                            Check Your State's Deadlines
                            <ExternalLink className="w-3 h-3 ml-1" />
                        </a>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};

const FAQSection = () => {
    const faqs = [
        {
            question: "What is the FAFSA and why do I need to complete it?",
            answer: "The Free Application for Federal Student Aid (FAFSA) is a form that determines your eligibility for federal, state, and institutional financial aid including grants, work-study, and loans. Most colleges require it for any type of financial assistance."
        },
        {
            question: "When should I submit my FAFSA?",
            answer: "Submit your FAFSA as soon as possible after October 1st. Many aid programs work on a first-come, first-served basis, and some schools have priority deadlines as early as November or December."
        },
        {
            question: "Can I submit the FAFSA if I haven't done my taxes yet?",
            answer: "Yes! Use estimates based on your previous year's tax return, then update with actual figures after filing. The IRS Data Retrieval Tool can help transfer your tax information directly."
        },
        {
            question: "What if my parents are divorced or separated?",
            answer: "Use information from the parent you lived with most during the past 12 months. If that time was equal, use information from the parent who provided more financial support."
        },
        {
            question: "Do I need to reapply every year?",
            answer: "Yes, you must submit a new FAFSA every year you want financial aid. However, renewal applications are typically easier as some information carries over from the previous year."
        },
        {
            question: "What if I make mistakes on my FAFSA?",
            answer: "You can make corrections online at studentaid.gov using your FSA ID. Some corrections require documentation, so keep records of any changes you make."
        },
        {
            question: "How will I know if my FAFSA was processed?",
            answer: "You'll receive a Student Aid Report (SAR) within a few days to weeks after submission. This summarizes your FAFSA information and shows your Expected Family Contribution (EFC) or Student Aid Index (SAI)."
        }
    ];

    return (
        <div className="space-y-4">
            {faqs.map((faq, index) => (
                <Card key={index}>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-start gap-2">
                            <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            {faq.question}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

const FAFSAAssistanceContent = () => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await User.me();
                setUser(userData);
            } catch (error) {
                console.error("Error loading user:", error);
            }
        };
        loadUser();
    }, []);

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">FAFSA Assistance</h1>
                    <p className="text-gray-600">Everything you need to successfully complete your Free Application for Federal Student Aid.</p>
                </div>
            </div>

            {/* Key Information Alert */}
            <Alert className="border-blue-200 bg-blue-50">
                <Shield className="h-4 w-4 text-blue-600" />
                <AlertDescription>
                    <strong>Remember:</strong> The FAFSA is completely FREE to complete. Beware of websites that charge fees for FAFSA assistance. 
                    Always use the official site: <a href="https://studentaid.gov" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">studentaid.gov</a>
                </AlertDescription>
            </Alert>

            {/* Quick Stats */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <DollarSign className="w-5 h-5 text-green-600" />
                            Federal Aid Available
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-green-600">$150+ Billion</p>
                        <p className="text-sm text-gray-600">Available annually in federal student aid</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Clock className="w-5 h-5 text-blue-600" />
                            Time to Complete
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-blue-600">30-45 min</p>
                        <p className="text-sm text-gray-600">Average time with documents ready</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Calendar className="w-5 h-5 text-orange-600" />
                            Application Opens
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-orange-600">October 1</p>
                        <p className="text-sm text-gray-600">For the following academic year</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="step-by-step">Step-by-Step</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                    <TabsTrigger value="deadlines">Deadlines</TabsTrigger>
                    <TabsTrigger value="faq">FAQ</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-6">
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>What is the FAFSA?</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-700 leading-relaxed mb-4">
                                    The Free Application for Federal Student Aid (FAFSA) is the gateway to federal, state, and college financial aid. 
                                    Completing the FAFSA is the first step in applying for financial aid to help pay for college, career school, or graduate school.
                                </p>
                                <div className="grid md:grid-cols-2 gap-4 mt-6">
                                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                        <h3 className="font-semibold text-green-800 mb-2">Types of Aid Available:</h3>
                                        <ul className="text-sm text-green-700 space-y-1">
                                            <li>• Federal Pell Grants (don't need to be repaid)</li>
                                            <li>• State grants and scholarships</li>
                                            <li>• College and university aid</li>
                                            <li>• Federal work-study programs</li>
                                            <li>• Low-interest federal student loans</li>
                                        </ul>
                                    </div>
                                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                        <h3 className="font-semibold text-blue-800 mb-2">Who Should Apply:</h3>
                                        <ul className="text-sm text-blue-700 space-y-1">
                                            <li>• All college-bound students</li>
                                            <li>• Students from all income levels</li>
                                            <li>• Graduate and professional students</li>
                                            <li>• Part-time students</li>
                                            <li>• Students returning to school</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Get Started</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <Button asChild className="bg-blue-600 hover:bg-blue-700">
                                        <a href="https://studentaid.gov/h/apply-for-aid/fafsa" target="_blank" rel="noopener noreferrer">
                                            Start Your FAFSA
                                            <ExternalLink className="w-4 h-4 ml-2" />
                                        </a>
                                    </Button>
                                    <Button asChild variant="outline">
                                        <a href="https://studentaid.gov/fsa-id" target="_blank" rel="noopener noreferrer">
                                            Create FSA ID
                                            <ExternalLink className="w-4 h-4 ml-2" />
                                        </a>
                                    </Button>
                                    <Button asChild variant="outline">
                                        <a href="https://studentaid.gov/sites/default/files/fafsa-paper-form.pdf" target="_blank" rel="noopener noreferrer">
                                            <Download className="w-4 h-4 mr-2" />
                                            FAFSA PDF
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="step-by-step" className="mt-6">
                    <StepByStep />
                </TabsContent>

                <TabsContent value="documents" className="mt-6">
                    <DocumentsChecklist />
                </TabsContent>

                <TabsContent value="deadlines" className="mt-6">
                    <DeadlinesAndImportantDates />
                </TabsContent>

                <TabsContent value="faq" className="mt-6">
                    <FAQSection />
                </TabsContent>
            </Tabs>

            {/* Help and Contact Section */}
            <Card className="bg-gray-50">
                <CardHeader>
                    <CardTitle>Need Additional Help?</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-semibold mb-3">Federal Student Aid Information Center</h3>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm">1-800-433-3243</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm">Available Monday-Friday, 8 AM - 8 PM CT</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-3">Online Resources</h3>
                            <div className="space-y-2">
                                <Button asChild variant="link" className="p-0 h-auto justify-start">
                                    <a href="https://studentaid.gov/help" target="_blank" rel="noopener noreferrer">
                                        Federal Student Aid Help Center
                                        <ExternalLink className="w-3 h-3 ml-1" />
                                    </a>
                                </Button>
                                <br />
                                <Button asChild variant="link" className="p-0 h-auto justify-start">
                                    <a href="https://studentaid.gov/help/contact" target="_blank" rel="noopener noreferrer">
                                        Live Chat Support
                                        <ExternalLink className="w-3 h-3 ml-1" />
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default function FAFSAAssistance() {
    return (
        <PremiumGuard redirectMessage="Upgrade to access FAFSA Assistance">
            <FAFSAAssistanceContent />
        </PremiumGuard>
    );
}
