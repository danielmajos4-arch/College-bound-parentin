
import React, { useState } from 'react';
import { Family } from '@/api/entities';
import { Student } from '@/api/entities';
import { Plan } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, FileText, Download, UserPlus, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';

// Helper components for form fields
const FormInput = ({ name, label, type = "text", required, ...props }) => {
  const { register } = useFormContext();
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}{required && <span className="text-red-500">*</span>}</Label>
      <Input id={name} type={type} {...register(name, { required })} {...props} />
    </div>
  );
};

const FormSelect = ({ name, label, required, children, ...props }) => {
    const { register, watch, setValue } = useFormContext();
    const value = watch(name);
    return (
        <div className="space-y-2">
            <Label htmlFor={name}>{label}{required && <span className="text-red-500">*</span>}</Label>
            <Select onValueChange={(val) => setValue(name, val, { shouldValidate: true })} value={value} {...props}>
                <SelectTrigger id={name}>
                    <SelectValue placeholder={`Select ${label.toLowerCase()}...`} />
                </SelectTrigger>
                <SelectContent>{children}</SelectContent>
            </Select>
            <input type="hidden" {...register(name, { required })} />
        </div>
    );
};

// Define steps as components
const Step1 = () => (
    <>
        <CardHeader>
            <CardTitle>Family & Contact</CardTitle>
            <CardDescription>Let's start with the parent or guardian's information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <FormInput name="parent_name" label="Parent Full Name" required />
            <FormInput name="parent_email" label="Parent Email" type="email" required />
            <FormInput name="parent_phone" label="Parent Phone" type="tel" />
            <FormSelect name="pref_language" label="Preferred Language" required>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Spanish">Spanish</SelectItem>
                <SelectItem value="French">French</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
            </FormSelect>
             <FormSelect name="timezone" label="Time Zone" required>
                <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
            </FormSelect>
            <FormInput name="zip" label="ZIP/Postal Code" />
        </CardContent>
    </>
);

const Step2 = () => {
    const { setValue } = useFormContext(); // Fix: setValue is now defined
    return (
     <>
        <CardHeader>
            <CardTitle>Student Identity</CardTitle>
            <CardDescription>Tell us about the student.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                 <FormInput name="first_name" label="First Name" required />
                 <FormInput name="last_name" label="Last Name" required />
            </div>
            <FormSelect name="grade" label="Grade/Level" required>
                {["6", "7", "8", "9", "10", "11", "12"].map(g => <SelectItem key={g} value={g}>Grade {g}</SelectItem>)}
                <SelectItem value="College_Freshman">College Freshman</SelectItem>
                <SelectItem value="College_Sophomore">College Sophomore</SelectItem>
                <SelectItem value="College_Junior">College Junior</SelectItem>
                <SelectItem value="College_Senior">College Senior</SelectItem>
                <SelectItem value="Postgrad">Postgrad</SelectItem>
            </FormSelect>
            <FormInput name="hs_grad_year" label="Expected High School Graduation Year" type="number" />
            <FormInput name="linkedin_url" label="Student's LinkedIn Profile (Optional)" placeholder="https://linkedin.com/in/..." />
            <div className="space-y-2">
                <Label>First-generation student?</Label>
                <RadioGroup onValueChange={(val) => setValue('first_gen', val === 'true')} className="flex gap-4">
                    <div className="flex items-center space-x-2"><RadioGroupItem value="true" id="fg-yes" /><Label htmlFor="fg-yes">Yes</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="false" id="fg-no" /><Label htmlFor="fg-no">No</Label></div>
                </RadioGroup>
            </div>
        </CardContent>
    </>
    );
};

// Add networking step
const NetworkingStep = () => {
    const { setValue, register } = useFormContext();
    return (
        <>
            <CardHeader>
                <CardTitle>Professional Networking & Mentorship</CardTitle>
                <CardDescription>Help us connect you with the right mentors and parent network.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <FormInput name="parent_linkedin_url" label="Parent's LinkedIn Profile" placeholder="https://linkedin.com/in/your-profile" />
                <FormInput name="parent_profession" label="Your Profession/Industry" placeholder="e.g., Software Engineer, Teacher, Healthcare" />
                <FormInput name="parent_company" label="Current Company (Optional)" />
                <div className="space-y-2">
                    <Label htmlFor="mentor_prefs">Mentorship Preferences</Label>
                    <Textarea id="mentor_prefs" {...register('mentor_prefs')} placeholder="What type of mentor would be most helpful? (e.g., alumni from target schools, professionals in student's field of interest, other parents with similar backgrounds)" />
                </div>
                <div className="space-y-2">
                    <Label>Networking Interests (Check all that apply)</Label>
                    <div className="grid grid-cols-2 gap-2">
                        {[
                            "Connect with other parents",
                            "Industry professionals", 
                            "College alumni network",
                            "Scholarship opportunities",
                            "Career guidance",
                            "First-gen support group"
                        ].map((interest) => (
                            <div key={interest} className="flex items-center space-x-2">
                                <Checkbox id={`networking_interests_${interest.replace(/\s/g, '_').toLowerCase()}`} {...register('networking_interests')} value={interest} />
                                <Label htmlFor={`networking_interests_${interest.replace(/\s/g, '_').toLowerCase()}`} className="text-sm">{interest}</Label>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </>
    );
};


const FinalStep = () => {
    const { register, formState: { errors } } = useFormContext();
    return (
    <>
        <CardHeader>
            <CardTitle>Consent & Policies</CardTitle>
            <CardDescription>Please review and accept to complete your profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className={`p-4 rounded-lg border ${errors.commit_100_scholarships ? 'border-red-500' : ''}`}>
                <div className="flex items-start space-x-3">
                    <Checkbox id="commit_100_scholarships" {...register('commit_100_scholarships', { required: 'This commitment is required.' })} />
                    <div className="grid gap-1.5 leading-none">
                        <label htmlFor="commit_100_scholarships" className="font-medium">
                            I commit to applying for at least 100 scholarships. <span className="text-red-500">*</span>
                        </label>
                        <p className="text-sm text-muted-foreground">This is a key part of our strategy to maximize financial aid.</p>
                    </div>
                </div>
            </div>
            <div className={`p-4 rounded-lg border ${errors.consent_data ? 'border-red-500' : ''}`}>
                <div className="flex items-start space-x-3">
                    <Checkbox id="consent_data" {...register('consent_data', { required: 'Data consent is required.' })} />
                    <label htmlFor="consent_data" className="font-medium">I agree to the processing of my data to generate a personalized plan. <span className="text-red-500">*</span></label>
                </div>
            </div>
            <div className={`p-4 rounded-lg border ${errors.terms_accept ? 'border-red-500' : ''}`}>
                <div className="flex items-start space-x-3">
                    <Checkbox id="terms_accept" {...register('terms_accept', { required: 'You must accept the terms.' })} />
                    <label htmlFor="terms_accept" className="font-medium">I accept the Terms of Service and Privacy Policy. <span className="text-red-500">*</span></label>
                </div>
            </div>
        </CardContent>
    </>
    );
}


const steps = [
    { name: "Family", component: Step1, fields: ['parent_name', 'parent_email', 'pref_language', 'timezone'] },
    { name: "Student", component: Step2, fields: ['first_name', 'last_name', 'grade', 'linkedin_url'] },
    { name: "Networking", component: NetworkingStep, fields: ['parent_linkedin_url', 'parent_profession', 'parent_company', 'mentor_prefs', 'networking_interests'] },
    // ... Academics, Testing, etc. would go here
    { name: "Consent", component: FinalStep, fields: ['commit_100_scholarships', 'consent_data', 'terms_accept'] },
];

export default function FamilyIntake() {
    const [currentStep, setCurrentStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [planId, setPlanId] = useState(null);
    const methods = useForm({ mode: 'onChange' });
    const navigate = useNavigate();

    const handleNext = async () => {
        const fieldsToValidate = steps[currentStep].fields;
        const isValid = await methods.trigger(fieldsToValidate);
        if (isValid) {
            setCurrentStep(prev => prev + 1);
        }
    };
    const handlePrev = () => setCurrentStep(prev => prev - 1);
    
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            // 1. Create Family
            const familyData = {
                parent_name: data.parent_name,
                parent_email: data.parent_email,
                parent_phone: data.parent_phone,
                pref_language: data.pref_language,
                timezone: data.timezone,
                zip: data.zip,
                // Add parent's networking info to family, as it's directly about the parent
                parent_linkedin_url: data.parent_linkedin_url,
                parent_profession: data.parent_profession,
                parent_company: data.parent_company,
            };
            const newFamily = await Family.create(familyData);

            // 2. Create Student
            // Student data now includes LinkedIn URL and networking preferences (which relate to the student's mentorship)
            const studentData = { 
                family_id: newFamily.id,
                first_name: data.first_name,
                last_name: data.last_name,
                grade: data.grade,
                hs_grad_year: data.hs_grad_year,
                first_gen: data.first_gen,
                linkedin_url: data.linkedin_url, // Added
                mentor_prefs: data.mentor_prefs, // Added
                networking_interests: data.networking_interests, // Added (array of strings)
                // Assuming other student-related fields will be added in future steps
                // For now, student object contains necessary fields from Step2 and NetworkingStep (mentor_prefs, networking_interests)
            };
            const newStudent = await Student.create(studentData);
            
            // 3. Generate Plan
            const gradeBand = getGradeBand(newStudent.grade);
            const scholarshipQuota = getScholarshipQuota(newStudent.grade, newStudent.weekly_scholarship_target);
            
            const planPrompt = createPlanPrompt(newStudent, newFamily, gradeBand);

            const planJson = await InvokeLLM({ prompt: planPrompt, response_json_schema: getPlanSchema() });

            // 4. Create Plan record
            const newPlan = await Plan.create({
                student_id: newStudent.id,
                grade_band: gradeBand,
                weekly_scholarship_quota: scholarshipQuota,
                timeline_monthly_json: JSON.stringify(planJson.timeline),
                testing_plan_json: JSON.stringify(planJson.testing_plan),
                college_list_strategy_json: JSON.stringify(planJson.college_list_strategy),
                finance_plan_json: JSON.stringify(planJson.finance_plan),
                ec_strategy_json: JSON.stringify(planJson.ec_strategy),
                summer_strategy_json: JSON.stringify(planJson.summer_strategy),
                mentorship_plan_json: JSON.stringify(planJson.mentorship_plan),
                internship_plan_json: JSON.stringify(planJson.internship_plan),
                accommodations_action_json: JSON.stringify(planJson.accommodations_action_plan),
            });
            
            setPlanId(newPlan.id);

        } catch (error) {
            console.error("Submission failed:", error);
            // Show an error message to the user
            alert("Failed to generate plan. Please try again. Error: " + error.message);
        }
        setIsSubmitting(false);
    };

    const progress = ((currentStep + 1) / steps.length) * 100;
    const CurrentStepComponent = steps[currentStep].component;

    if (isSubmitting) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
                <h2 className="text-2xl font-semibold">Generating Your Custom Plan...</h2>
                <p>This may take a moment. We're tailoring everything to your profile.</p>
            </div>
        );
    }
    
    if (planId) {
        return (
             <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
                <h2 className="text-3xl font-bold">Your Family Profile is saved.</h2>
                <p className="text-xl text-muted-foreground mb-8">Your custom College Prep Plan is ready!</p>
                <div className="flex flex-wrap justify-center gap-4">
                    <Button onClick={() => navigate(createPageUrl(`PlanViewer?planId=${planId}`))}>
                        <Eye className="mr-2 h-4 w-4" /> View Plan
                    </Button>
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" /> Download Checklist (PDF)
                    </Button>
                     <Button variant="outline">
                        <UserPlus className="mr-2 h-4 w-4" /> Start Scholarship Tracker
                    </Button>
                     <Button variant="outline">
                        <FileText className="mr-2 h-4 w-4" /> Draft Counselor Email
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <FormProvider {...methods}>
            <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4">
                <div className="w-full max-w-2xl">
                    <Progress value={progress} className="mb-4" />
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ x: 300, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -300, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <form onSubmit={methods.handleSubmit(onSubmit)}>
                                <Card>
                                    <CurrentStepComponent />
                                    <CardContent>
                                        <div className="flex justify-between mt-6">
                                            <Button type="button" variant="outline" onClick={handlePrev} disabled={currentStep === 0}>
                                                <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                                            </Button>
                                            {currentStep < steps.length - 1 ? (
                                                <Button type="button" onClick={handleNext}>
                                                    Next <ArrowRight className="ml-2 h-4 w-4" />
                                                </Button>
                                            ) : (
                                                <Button type="submit">
                                                    Generate My Plan
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </form>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </FormProvider>
    );
}


// Helper functions for plan generation
const getGradeBand = (grade) => {
    if (['6', '7', '8'].includes(grade)) return '6-8';
    if (['9', '10', '11', '12'].includes(grade)) return grade;
    if (grade?.startsWith('College')) return 'College';
    return 'Unknown';
};

const getScholarshipQuota = (grade, target) => {
    if (target) return target;
    const defaults = { '6-8': 1, '9': 1, '10': 2, '11': 3, '12': 4, 'College': 2 };
    return defaults[getGradeBand(grade)] || 1;
};

const getPlanSchema = () => ({
    type: "object",
    properties: {
        timeline: { type: "object" },
        testing_plan: { type: "object" },
        college_list_strategy: { type: "object" },
        finance_plan: { type: "object" },
        ec_strategy: { type: "object" },
        summer_strategy: { type: "object" },
        mentorship_plan: { type: "object" },
        internship_plan: { type: "object" },
        accommodations_action_plan: { type: "object" }
    },
    required: ["timeline", "testing_plan", "college_list_strategy", "finance_plan", "ec_strategy", "summer_strategy", "mentorship_plan", "internship_plan", "accommodations_action_plan"] // Added required fields for robust schema
});

// Pass family object as well to createPlanPrompt to provide full context to LLM
const createPlanPrompt = (student, family, gradeBand) => {
    return `
    Based on the following comprehensive student and family profiles, generate a detailed and personalized College Prep Plan.
    
    **Student Profile:**
    ${JSON.stringify(student, null, 2)}

    **Family Profile:**
    ${JSON.stringify(family, null, 2)}

    **Grade Band:** ${gradeBand}

    **Instructions:**
    Generate a JSON object containing the following keys:
    1.  **timeline**: A JSON object with keys for each of the next 12 months (e.g., "September", "October"). Each month should have an array of 6-10 specific, actionable task strings. Tailor tasks to the student's grade band focus, and leverage student/parent LinkedIn profiles and networking interests for relevant tasks (e.g., "update LinkedIn profile," "reach out to professionals in parent's network").
    2.  **testing_plan**: A JSON object with keys "strategy", "schedule", "resources".
    3.  **college_list_strategy**: A JSON object with keys "approach", "balance" (reach/target/safety), "suggestions".
    4.  **finance_plan**: A JSON object with keys "fafsa_css_notes", "scholarship_strategy", "cost_saving_tips".
    5.  **ec_strategy**: A JSON object with keys "focus_areas", "leadership_pathway", "impact_ideas".
    6.  **summer_strategy**: A JSON object with keys "primary_goal", "activity_suggestions", "application_deadlines".
    7.  **mentorship_plan**: A JSON object with keys "mentor_archetypes", "outreach_strategy", "networking_platforms". This should heavily leverage 'mentor_prefs' and 'networking_interests' from the student profile, and consider parent's profession/company for potential connections.
    8.  **internship_plan**: A JSON object with keys "target_industries", "application_windows", "resume_tips". Also consider parent's profession and company if relevant.
    9.  **accommodations_action_plan**: A JSON object with keys "documentation_checklist", "college_outreach_script", "self_advocacy_tips".
    
    **CRITICAL: Incorporate conditional logic:**
    - If first_gen, add fee waiver info to finance_plan.
    - If student.linkedin_url is provided, add tasks to timeline like "optimize LinkedIn profile for college applications."
    - If family.parent_linkedin_url and family.parent_profession are provided, suggest strategies for leveraging parent's network in 'mentorship_plan' and 'internship_plan'.
    - If student.networking_interests include specific items (e.g., "Connect with other parents", "Industry professionals"), suggest concrete actions for these in 'mentorship_plan' and 'timeline'.
    - If hbcu_interest, add HBCU-specific advice to college_list_strategy.
    - If accommodations=true, create a detailed accommodations_action_plan.
    - If athletics=true, add NCAA/recruiting tasks to the timeline.
    - If arts=true, add portfolio tasks to the timeline.
    - If testing_plan is SAT/ACT, create a robust testing_plan.
    
    The output must be a single, valid JSON object.
    `;
};
