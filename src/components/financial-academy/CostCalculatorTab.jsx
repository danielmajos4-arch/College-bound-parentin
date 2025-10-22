import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { AidScenario } from '@/api/entities';
import { AidResult } from '@/api/entities';
import { CollegeCostProfile } from '@/api/entities';
import { Scholarship } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChevronLeft, ChevronRight, Save, Check, Loader2, DollarSign, Calculator, TrendingUp, AlertCircle, Star, Award } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';

const US_STATES = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
    'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
    'VA', 'WA', 'WV', 'WI', 'WY'
];

const INCOME_RANGES = [
    { value: '0-25000', label: 'Under $25,000' },
    { value: '25000-50000', label: '$25,000 - $50,000' },
    { value: '50000-75000', label: '$50,000 - $75,000' },
    { value: '75000-100000', label: '$75,000 - $100,000' },
    { value: '100000-150000', label: '$100,000 - $150,000' },
    { value: '150000-200000', label: '$150,000 - $200,000' },
    { value: '200000-250000', label: '$200,000 - $250,000' },
    { value: '250000+', label: 'Over $250,000' }
];

const ASSET_RANGES = [
    { value: '0', label: 'None' },
    { value: '0-25000', label: 'Under $25,000' },
    { value: '25000-50000', label: '$25,000 - $50,000' },
    { value: '50000-100000', label: '$50,000 - $100,000' },
    { value: '100000-250000', label: '$100,000 - $250,000' },
    { value: '250000-500000', label: '$250,000 - $500,000' },
    { value: '500000+', label: 'Over $500,000' }
];

// Step 1: Household Information
const HouseholdStep = ({ data, onChange }) => {
    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="income">Annual Household Income</Label>
                    <Select value={data.household_income || ''} onValueChange={(value) => onChange('household_income', value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select income range" />
                        </SelectTrigger>
                        <SelectContent>
                            {INCOME_RANGES.map(range => (
                                <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="dependents">Number of Dependents</Label>
                    <Input
                        type="number"
                        value={data.dependents_count || ''}
                        onChange={(e) => onChange('dependents_count', parseInt(e.target.value) || 0)}
                        placeholder="Including the student"
                        min="0"
                        max="10"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="children_in_college">Children Currently in College</Label>
                    <Input
                        type="number"
                        value={data.children_in_college || ''}
                        onChange={(e) => onChange('children_in_college', parseInt(e.target.value) || 0)}
                        placeholder="Including this student"
                        min="0"
                        max="5"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="state">State of Residence</Label>
                    <Select value={data.state_of_residence || ''} onValueChange={(value) => onChange('state_of_residence', value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select your state" />
                        </SelectTrigger>
                        <SelectContent>
                            {US_STATES.map(state => (
                                <SelectItem key={state} value={state}>{state}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label>Parent Marital Status</Label>
                    <RadioGroup 
                        value={data.parent_marital_status || ''} 
                        onValueChange={(value) => onChange('parent_marital_status', value)}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="married" id="married" />
                            <Label htmlFor="married">Married</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="single" id="single" />
                            <Label htmlFor="single">Single</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="divorced" id="divorced" />
                            <Label htmlFor="divorced">Divorced/Separated</Label>
                        </div>
                    </RadioGroup>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 pt-6 border-t">
                <div className="space-y-2">
                    <Label>Parent Assets (Optional)</Label>
                    <Select value={data.parent_assets || ''} onValueChange={(value) => onChange('parent_assets', value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select asset range" />
                        </SelectTrigger>
                        <SelectContent>
                            {ASSET_RANGES.map(range => (
                                <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500">Savings, investments, non-retirement accounts</p>
                </div>

                <div className="space-y-2">
                    <Label>Student Assets (Optional)</Label>
                    <Select value={data.student_assets || ''} onValueChange={(value) => onChange('student_assets', value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select asset range" />
                        </SelectTrigger>
                        <SelectContent>
                            {ASSET_RANGES.map(range => (
                                <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500">Student's savings, 529 accounts, etc.</p>
                </div>
            </div>
        </div>
    );
};

// Step 2: Student Profile
const StudentStep = ({ data, onChange, user }) => {
    const [collegeInput, setCollegeInput] = useState('');
    
    const handleCollegeKeyDown = (e) => {
        if (e.key === 'Enter' && collegeInput.trim()) {
            e.preventDefault();
            const currentColleges = data.top_colleges || [];
            const newCollege = collegeInput.trim();
            
            if (!currentColleges.includes(newCollege) && currentColleges.length < 10) {
                onChange('top_colleges', [...currentColleges, newCollege]);
            }
            setCollegeInput('');
        }
    };

    const removeCollege = (collegeToRemove) => {
        const currentColleges = data.top_colleges || [];
        onChange('top_colleges', currentColleges.filter(college => college !== collegeToRemove));
    };

    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label>Unweighted GPA</Label>
                    <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="4.0"
                        value={data.gpa_unweighted || user?.gpa || ''}
                        onChange={(e) => onChange('gpa_unweighted', parseFloat(e.target.value) || 0)}
                        placeholder="e.g., 3.75"
                    />
                </div>

                <div className="space-y-2">
                    <Label>Weighted GPA (Optional)</Label>
                    <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="5.0"
                        value={data.gpa_weighted || ''}
                        onChange={(e) => onChange('gpa_weighted', parseFloat(e.target.value) || 0)}
                        placeholder="e.g., 4.2"
                    />
                </div>

                <div className="space-y-2">
                    <Label>SAT Score (Optional)</Label>
                    <Input
                        type="number"
                        min="400"
                        max="1600"
                        value={data.sat || user?.sat_score || ''}
                        onChange={(e) => onChange('sat', parseInt(e.target.value) || 0)}
                        placeholder="e.g., 1450"
                    />
                </div>

                <div className="space-y-2">
                    <Label>ACT Score (Optional)</Label>
                    <Input
                        type="number"
                        min="1"
                        max="36"
                        value={data.act || user?.act_score || ''}
                        onChange={(e) => onChange('act', parseInt(e.target.value) || 0)}
                        placeholder="e.g., 32"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label>Intended Majors</Label>
                <Input
                    value={data.intended_majors?.join(', ') || user?.intended_majors?.join(', ') || ''}
                    onChange={(e) => onChange('intended_majors', e.target.value.split(',').map(s => s.trim()))}
                    placeholder="e.g., Computer Science, Engineering"
                />
            </div>

            <div className="space-y-2">
                <Label>Top College Choices (up to 10)</Label>
                <Input
                    value={collegeInput}
                    onChange={(e) => setCollegeInput(e.target.value)}
                    onKeyDown={handleCollegeKeyDown}
                    placeholder="Type college name and press Enter"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                    {(data.top_colleges || []).map((college, index) => (
                        <Badge 
                            key={index} 
                            variant="secondary" 
                            className="px-3 py-1 flex items-center gap-2"
                        >
                            {college}
                            <button
                                type="button"
                                onClick={() => removeCollege(college)}
                                className="text-gray-500 hover:text-red-500"
                            >
                                ×
                            </button>
                        </Badge>
                    ))}
                </div>
                <p className="text-sm text-gray-500">
                    {(data.top_colleges || []).length}/10 colleges added
                </p>
            </div>
        </div>
    );
};

// Step 3: Preferences
const PreferencesStep = ({ data, onChange }) => {
    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="need_based"
                            checked={data.need_based_focus || false}
                            onCheckedChange={(checked) => onChange('need_based_focus', checked)}
                            className="border-orange-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                        />
                        <Label htmlFor="need_based">Focus on Need-Based Aid</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="merit_aid"
                            checked={data.merit_aid_focus || false}
                            onCheckedChange={(checked) => onChange('merit_aid_focus', checked)}
                            className="border-orange-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                        />
                        <Label htmlFor="merit_aid">Focus on Merit-Based Aid</Label>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Loan Preference</Label>
                    <RadioGroup 
                        value={data.loan_preference || ''} 
                        onValueChange={(value) => onChange('loan_preference', value)}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no_loans" id="no_loans" />
                            <Label htmlFor="no_loans">Avoid loans if possible</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="federal_only" id="federal_only" />
                            <Label htmlFor="federal_only">Federal loans only</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="open_to_loans" id="open_to_loans" />
                            <Label htmlFor="open_to_loans">Open to all loan types</Label>
                        </div>
                    </RadioGroup>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Application Deadline Focus</Label>
                <RadioGroup 
                    value={data.deadline_window || ''} 
                    onValueChange={(value) => onChange('deadline_window', value)}
                >
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="30" id="30_days" />
                        <Label htmlFor="30_days">Next 30 days</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="60" id="60_days" />
                        <Label htmlFor="60_days">Next 60 days</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="all" id="all_deadlines" />
                        <Label htmlFor="all_deadlines">All deadlines</Label>
                    </div>
                </RadioGroup>
            </div>

            <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="consent"
                            checked={data.consent || false}
                            onCheckedChange={(checked) => onChange('consent', checked)}
                            className="border-orange-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                        />
                        <Label htmlFor="consent" className="text-sm">
                            I understand these are estimates only and not financial advice. Actual aid may vary.
                        </Label>
                    </div>
                </AlertDescription>
            </Alert>
        </div>
    );
};

// Simple helper to get the middle value of a range string like "100000-150000"
const getRangeMidpoint = (rangeStr) => {
    if (!rangeStr) return 0;
    if (rangeStr === '0') return 0; // Explicitly handle 'None' for assets
    if (rangeStr.includes('+')) return parseInt(rangeStr.replace('+', ''));
    if (!rangeStr.includes('-')) return parseInt(rangeStr);
    const [min, max] = rangeStr.split('-').map(Number);
    return (min + max) / 2;
};

// Simplified SAI Calculator based on prompt heuristics
const calculateSAI = (inputs) => {
    const income = getRangeMidpoint(inputs.household_income);
    const parentAssets = getRangeMidpoint(inputs.parent_assets);
    const studentAssets = getRangeMidpoint(inputs.student_assets);
    const dependents = inputs.dependents_count || 1;
    const inCollege = inputs.children_in_college || 1;

    const incomeProtection = 20000 + (dependents * 5000);
    const availableIncome = Math.max(0, income - incomeProtection);

    const parentAssetContribution = Math.max(0, parentAssets - 20000) * 0.05;
    const studentAssetContribution = studentAssets * 0.20;

    const totalContribution = (availableIncome * 0.3) + parentAssetContribution + studentAssetContribution;
    const sai = Math.round(totalContribution / inCollege);

    return Math.max(0, sai);
};

// Results Display Component
const ResultsDisplay = ({ scenarioId, data }) => {
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [collegeProfiles, setCollegeProfiles] = useState([]);
    const [sai, setSai] = useState(0);
    const [prestigiousScholarships, setPrestigiousScholarships] = useState([]);
    const [meritScholarships, setMeritScholarships] = useState([]);

    useEffect(() => {
        const generateResults = async () => {
            if (!scenarioId || !data.top_colleges?.length) {
                setIsLoading(false);
                return;
            }
            
            setIsLoading(true);
            
            try {
                const [profiles, prestSchols] = await Promise.all([
                    CollegeCostProfile.list(),
                    Scholarship.filter({ is_featured: true }, '-amount_max', 5)
                ]);
                setCollegeProfiles(profiles);
                setPrestigiousScholarships(prestSchols);
                
                const estimatedSAI = calculateSAI(data);
                setSai(estimatedSAI);
                
                const finalResults = data.top_colleges.map(collegeName => {
                    let profile = profiles.find(p => p.college_name?.toLowerCase() === collegeName?.toLowerCase());
                    if (!profile) {
                        profile = profiles.find(p => 
                            p.college_name?.toLowerCase().includes(collegeName?.toLowerCase()) ||
                            collegeName?.toLowerCase().includes(p.college_name?.toLowerCase())
                        );
                    }
                    
                    if (!profile) {
                        return { 
                            college_name: collegeName, 
                            error: `Cost data not available for "${collegeName}".` 
                        };
                    }

                    const totalCOA = profile.coa_tuition + profile.coa_room_board + profile.coa_books + profile.coa_misc;
                    const potentialNeed = Math.max(0, totalCOA - estimatedSAI);
                    const estNeedAid = Math.round(potentialNeed * (profile.need_met_percent / 100));

                    let estMeritAid = 0;
                    let meritScholarshipName = null;
                    try {
                        const meritBands = profile.merit_bands_json ? JSON.parse(profile.merit_bands_json) : [];
                        const studentGPA = data.gpa_unweighted || 0;
                        const studentSAT = data.sat || 0;
                        const studentACT = data.act || 0;

                        meritBands.sort((a, b) => b.award - a.award);

                        for (const band of meritBands) {
                            let gpaMatch = !band.gpa || studentGPA >= band.gpa;
                            let testScoreMatch = (!band.sat && !band.act) || (band.sat && studentSAT >= band.sat) || (band.act && studentACT >= band.act);
                            
                            if (gpaMatch && testScoreMatch) {
                                estMeritAid = band.award;
                                meritScholarshipName = band.name;
                                break;
                            }
                        }
                    } catch (parseError) {
                        console.error("Error parsing merit bands JSON:", parseError);
                    }

                    const estNetPrice = Math.max(0, totalCOA - estNeedAid - estMeritAid);
                    
                    let badges = [];
                    if (estMeritAid > 0 && data.merit_aid_focus) badges.push("Merit Potential");
                    if (profile.need_met_percent >= 98) badges.push("Meets Full Need");
                    if (estNetPrice <= 20000 && totalCOA > 30000) badges.push("Great Value");
                    if (estNetPrice < totalCOA * 0.5) badges.push("High Aid School");

                    return {
                        college_name: profile.college_name,
                        sticker_price: totalCOA,
                        estimated_sai: estimatedSAI,
                        estimated_need_aid: estNeedAid,
                        estimated_merit_aid: estMeritAid,
                        merit_scholarship_name: meritScholarshipName,
                        estimated_net_price: estNetPrice,
                        need_met_percent: profile.need_met_percent,
                        badges,
                    };
                }).filter(Boolean).sort((a,b) => (a.estimated_net_price || Infinity) - (b.estimated_net_price || Infinity));

                setResults(finalResults);

                const recommendedMerit = finalResults
                    .filter(r => r.merit_scholarship_name && r.estimated_merit_aid > 0)
                    .map(r => ({
                        college_name: r.college_name,
                        scholarship_name: r.merit_scholarship_name,
                        amount: r.estimated_merit_aid,
                    }))
                    .slice(0, 5);
                setMeritScholarships(recommendedMerit);

            } catch (error) {
                console.error("Error generating results:", error);
                setResults(data.top_colleges.map(collegeName => ({ college_name: collegeName, error: "Failed to fetch cost data." })));
            }
            setIsLoading(false);
        };

        generateResults();
    }, [scenarioId, data]);

    const getStrategyRecommendations = () => {
        const income = getRangeMidpoint(data.household_income);
        const gpa = data.gpa_unweighted || 0;
        let strategies = new Set();

        strategies.add("• <strong>Apply Early:</strong> Many scholarships and institutional grants have early deadlines.");
        strategies.add("• <strong>FAFSA & CSS Profile:</strong> Complete these forms accurately and on time to qualify for aid.");
        strategies.add("• <strong>External Scholarships:</strong> Look for scholarships based on academics, interests, and background.");

        if (income < 75000) {
            strategies.add("• <strong>Need-Based Focus:</strong> Prioritize colleges known for meeting a high percentage of demonstrated financial need.");
        } else if (income >= 150000) {
            strategies.add("• <strong>Merit Scholarship Focus:</strong> With a higher income, your best path to reducing costs will likely be through merit scholarships.");
        }

        if (gpa >= 3.8 || (data.sat >= 1400 || data.act >= 32)) {
            strategies.add("• <strong>Strong Academic Profile:</strong> Your high academic standing can unlock significant merit scholarships.");
        }

        if (data.children_in_college > 1) {
            strategies.add("• <strong>Multiple Children in College:</strong> Your SAI is divided among children in college, potentially increasing need-based aid eligibility.");
        }

        const hasMeritPotential = results.some(r => r.estimated_merit_aid > 0);
        if (hasMeritPotential && data.merit_aid_focus) {
            strategies.add("• <strong>Leverage Merit Potential:</strong> Your profile shows strong potential for merit aid. Highlight strengths in your applications.");
        }
        
        return Array.from(strategies);
    };

    if (isLoading) {
        return (
            <div className="space-y-4 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
                <p>Analyzing your profile and calculating estimates...</p>
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Financial Aid Report</h2>
                <p className="text-gray-600">Estimated costs and aid for your selected colleges. Your estimated SAI is <strong>${sai.toLocaleString()}</strong>.</p>
            </div>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>College</TableHead>
                            <TableHead className="text-right">Sticker Price</TableHead>
                            <TableHead className="text-right">Est. Need Aid</TableHead>
                            <TableHead className="text-right">Est. Merit Aid</TableHead>
                            <TableHead className="text-right font-bold">Est. Net Price</TableHead>
                            <TableHead>Aid Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {results.map((result, index) => (
                            <TableRow key={index} className={result.error ? "bg-red-50" : ""}>
                                <TableCell className="font-medium">
                                    <div>
                                        {result.college_name}
                                        {result.error && <p className="text-xs text-red-600">{result.error}</p>}
                                        <div className="flex gap-1 mt-1">
                                            {result.badges?.map(badge => (
                                                <Badge key={badge} variant="secondary" className="text-xs bg-teal-100 text-teal-800">
                                                    {badge}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    {result.sticker_price ? `$${result.sticker_price.toLocaleString()}` : 'N/A'}
                                </TableCell>
                                <TableCell className="text-right text-green-600">
                                    {result.estimated_need_aid ? `$${result.estimated_need_aid.toLocaleString()}` : 'N/A'}
                                </TableCell>
                                <TableCell className="text-right text-blue-600">
                                    {result.estimated_merit_aid ? `$${result.estimated_merit_aid.toLocaleString()}` : 'N/A'}
                                </TableCell>
                                <TableCell className="text-right font-bold text-lg">
                                    {result.estimated_net_price ? `$${result.estimated_net_price.toLocaleString()}` : 'N/A'}
                                </TableCell>
                                <TableCell>
                                    {result.need_met_percent && (
                                        <div className="flex items-center gap-2">
                                            <Progress value={result.need_met_percent} className="w-16 h-2" />
                                            <span className="text-sm text-gray-500">{result.need_met_percent}% Need Met</span>
                                        </div>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Strategy Recommendations
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 text-sm">
                        {getStrategyRecommendations().map((strat, i) => (
                            <p key={i} dangerouslySetInnerHTML={{ __html: strat }} />
                        ))}
                    </div>
                </CardContent>
            </Card>

            <div className="grid lg:grid-cols-2 gap-8">
                <Card className="bg-orange-50 border-orange-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-900">
                            <Star className="w-5 h-5" />
                            Recommended Merit Scholarships
                        </CardTitle>
                        <CardDescription>Based on your profile, you may be eligible for these awards at your chosen colleges.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {meritScholarships.length > 0 ? meritScholarships.map((schol, i) => (
                                <div key={i} className="p-3 bg-white rounded-lg border border-orange-100">
                                    <p className="font-bold text-gray-800">{schol.scholarship_name}</p>
                                    <p className="text-sm text-gray-600">at {schol.college_name}</p>
                                    <p className="text-sm font-semibold text-green-600 mt-1">Est. Award: ${schol.amount.toLocaleString()}</p>
                                </div>
                            )) : <p className="text-sm text-gray-600">No specific merit scholarships matched. Broaden your college list to see more.</p>}
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-indigo-50 border-indigo-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-indigo-900">
                            <Award className="w-5 h-5" />
                            Prestigious National Scholarships
                        </CardTitle>
                        <CardDescription>Consider applying to these highly-competitive national awards.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {prestigiousScholarships.length > 0 ? prestigiousScholarships.map((schol, i) => (
                                <div key={i} className="p-3 bg-white rounded-lg border border-indigo-100">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-gray-800">{schol.title}</p>
                                            <p className="text-sm font-semibold text-green-600 mt-1">{schol.award_amount_display}</p>
                                        </div>
                                        <Button size="sm" asChild variant="outline">
                                            <a href={schol.link_url} target="_blank" rel="noopener noreferrer">Apply</a>
                                        </Button>
                                    </div>
                                </div>
                            )) : <p className="text-sm text-gray-600">Could not load featured scholarships.</p>}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

const STEPS = [
    { id: 'household', title: 'Household Info', component: HouseholdStep },
    { id: 'student', title: 'Student Profile', component: StudentStep },
    { id: 'preferences', title: 'Preferences', component: PreferencesStep },
    { id: 'results', title: 'Results', component: ResultsDisplay }
];

export default function CostCalculatorTab({ user }) {
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({});
    const [scenario, setScenario] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    
    useEffect(() => {
        if(user) {
            setFormData(prev => ({
                ...prev,
                gpa_unweighted: user.gpa,
                sat: user.sat_score,
                act: user.act_score,
                intended_majors: user.intended_majors || [],
                top_colleges: user.target_colleges || []
            }));
        }
    }, [user]);

    const handleDataChange = useCallback((field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }, []);

    const handleSave = useCallback(async (finishLater = false) => {
        if (!user) return;
        setIsSaving(true);
        try {
            const scenarioData = {
                user_id: user.id,
                scenario_name: "My Financial Plan",
                inputs_json: JSON.stringify(formData),
                college_ids: formData.top_colleges || []
            };

            let savedScenario;
            if (scenario) {
                savedScenario = await AidScenario.update(scenario.id, scenarioData);
            } else {
                savedScenario = await AidScenario.create(scenarioData);
            }
            setScenario(savedScenario);

            if (finishLater) {
                alert("Your progress has been saved.");
            }
        } catch (error) {
            console.error("Error saving scenario:", error);
            alert("Error saving your progress.");
        }
        setIsSaving(false);
    }, [user, formData, scenario]);

    const handleNext = useCallback(() => {
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (currentStep === STEPS.length - 2) {
                handleSave();
            }
        }
    }, [currentStep, handleSave]);

    const handlePrev = useCallback(() => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [currentStep]);

    const progress = ((currentStep + 1) / STEPS.length) * 100;
    const CurrentStepComponent = STEPS[currentStep].component;

    return (
        <Card className="shadow-xl border-0">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-xl">Step {currentStep + 1}: {STEPS[currentStep].title}</CardTitle>
                        <CardDescription>
                            {currentStep < 3 ? "Complete the steps to estimate your college costs." : "View your personalized financial aid estimates."}
                        </CardDescription>
                    </div>
                    <Badge variant="secondary">{currentStep + 1} of {STEPS.length}</Badge>
                </div>
                <Progress value={progress} className="h-2 mt-4" />
            </CardHeader>
            <CardContent className="p-8">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                    >
                        <CurrentStepComponent 
                            data={formData} 
                            onChange={handleDataChange}
                            user={user}
                            scenarioId={scenario?.id}
                        />
                    </motion.div>
                </AnimatePresence>

                <div className="mt-8 pt-6 border-t flex justify-between items-center">
                    <Button variant="outline" onClick={handlePrev} disabled={currentStep === 0}>
                        <ChevronLeft className="w-4 h-4 mr-2" /> Back
                    </Button>
                    <div className="flex items-center gap-4">
                        {currentStep < STEPS.length - 1 && (
                            <Button variant="ghost" onClick={() => handleSave(true)} disabled={isSaving}>
                                {isSaving ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                                Save & Finish Later
                            </Button>
                        )}
                        {currentStep < STEPS.length - 1 ? (
                            <Button 
                                onClick={handleNext} 
                                disabled={isSaving || (currentStep === 2 && !formData.consent)}
                                className="bg-orange-600 hover:bg-orange-700"
                            >
                                Next <ChevronRight className="w-4 h-4 ml-2" />
                            </Button>
                        ) : (
                            <Button disabled>
                                Report Generated <Check className="w-4 h-4 ml-2" />
                            </Button>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}