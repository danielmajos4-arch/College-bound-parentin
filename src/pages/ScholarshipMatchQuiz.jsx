import React, { useState } from 'react';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, Loader2, Rocket } from 'lucide-react';

const steps = [
    { id: 'basics', title: 'Student Basics', fields: ['grade_level', 'gpa', 'state_of_residence', 'citizenship_status'] },
    { id: 'academics', title: 'Academics & Activities', fields: ['intended_majors', 'activities', 'has_leadership_roles'] },
    { id: 'timing', title: 'Preferences & Timing', fields: ['need_based_interest', 'deadline_window_days'] }
];

const majors = ["STEM", "Business", "Health Sciences", "Arts & Humanities", "Social Sciences", "Computer Science", "Engineering", "Education"];
const activitiesList = ["Athletics", "Music/Band", "STEM Club", "DECA/Business Club", "HOSA/Health Club", "National Honor Society", "Student Government", "Community Service", "Entrepreneurship", "Robotics"];

const FormInput = ({ name, label, ...props }) => {
    const { register, formState: { errors } } = useFormContext();
    return (
        <div className="space-y-2">
            <Label htmlFor={name}>{label}</Label>
            <Input id={name} {...register(name)} {...props} />
            {errors[name] && <p className="text-xs text-red-500">{errors[name].message}</p>}
        </div>
    );
};

const FormSelect = ({ name, label, children, ...props }) => {
    const { watch, setValue } = useFormContext();
    return (
        <div className="space-y-2">
            <Label htmlFor={name}>{label}</Label>
            <Select onValueChange={val => setValue(name, val)} value={watch(name)}>
                <SelectTrigger id={name}><SelectValue placeholder={`Select...`} /></SelectTrigger>
                <SelectContent>{children}</SelectContent>
            </Select>
        </div>
    );
};

const MultiSelectCheckbox = ({ name, label, options }) => {
    const { watch, setValue } = useFormContext();
    const currentValues = watch(name) || [];

    const handleCheckChange = (item, checked) => {
        const newValues = checked ? [...currentValues, item] : currentValues.filter(v => v !== item);
        setValue(name, newValues);
    };

    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-3 border rounded-md">
                {options.map(option => (
                    <div key={option} className="flex items-center space-x-2">
                        <Checkbox
                            id={`${name}-${option}`}
                            checked={currentValues.includes(option)}
                            onCheckedChange={checked => handleCheckChange(option, checked)}
                        />
                        <Label htmlFor={`${name}-${option}`} className="text-sm font-normal">{option}</Label>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Form Step Components
const Step1 = () => (
    <div className="space-y-4">
        <FormSelect name="grade_level" label="Grade Level">
            {['10th', '11th', '12th', 'College Freshman', 'College Sophomore', 'College Junior', 'College Senior'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
        </FormSelect>
        <FormInput name="gpa" type="number" step="0.01" min="0" max="5.0" label="Current Unweighted GPA (0.0-4.0 scale)" />
        <FormSelect name="state_of_residence" label="State of Residence">
            {["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
        </FormSelect>
        <FormSelect name="citizenship_status" label="Citizenship Status">
            <SelectItem value="US Citizen">US Citizen</SelectItem>
            <SelectItem value="Permanent Resident">Permanent Resident</SelectItem>
            <SelectItem value="DACA">DACA/Eligible Non-citizen</SelectItem>
            <SelectItem value="International">International Student</SelectItem>
        </FormSelect>
    </div>
);

const Step2 = () => (
    <div className="space-y-6">
        <MultiSelectCheckbox name="intended_majors" label="Intended Major(s)" options={majors} />
        <MultiSelectCheckbox name="activities" label="Primary Activities" options={activitiesList} />
        <div className="flex items-center space-x-2">
            <Checkbox id="has_leadership_roles" />
            <Label htmlFor="has_leadership_roles">I have held one or more leadership roles.</Label>
        </div>
    </div>
);

const Step3 = () => (
    <div className="space-y-6">
        <div className="space-y-2">
            <Label>Are you interested in need-based scholarships?</Label>
            <RadioGroup name="need_based_interest" className="flex gap-4">
                <div className="flex items-center space-x-2"><RadioGroupItem value="true" id="need-yes" /><Label htmlFor="need-yes">Yes</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="false" id="need-no" /><Label htmlFor="need-no">No</Label></div>
            </RadioGroup>
        </div>
        <FormSelect name="deadline_window_days" label="Preferred Application Window">
            <SelectItem value="30">Due in the next 30 days</SelectItem>
            <SelectItem value="60">Due in the next 60 days</SelectItem>
            <SelectItem value="999">All upcoming deadlines</SelectItem>
        </FormSelect>
    </div>
);


const stepComponents = [<Step1 />, <Step2 />, <Step3 />];

export default function ScholarshipMatchQuiz() {
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const methods = useForm({
        defaultValues: async () => {
            try {
                const user = await User.me();
                return {
                    grade_level: user.grade_level || "",
                    gpa: user.gpa || "",
                    state_of_residence: user.state_of_residence || "",
                    // ... other fields
                };
            } catch {
                return {};
            }
        }
    });

    const handleNext = async () => {
        const isValid = await methods.trigger(steps[currentStep].fields);
        if (isValid) setCurrentStep(s => s + 1);
    };

    const handlePrev = () => setCurrentStep(s => s - 1);

    const onSubmit = async (data) => {
        setIsLoading(true);
        try {
            // Convert GPA to number
            data.gpa = parseFloat(data.gpa);
            data.deadline_window_days = parseInt(data.deadline_window_days);
            data.need_based_interest = data.need_based_interest === 'true';

            await User.updateMyUserData(data);
            navigate(createPageUrl('ScholarshipMatches'));
        } catch (error) {
            console.error("Failed to save quiz data", error);
            setIsLoading(false);
        }
    };

    const progress = ((currentStep + 1) / (steps.length + 1)) * 100;

    return (
        <FormProvider {...methods}>
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <Card className="w-full max-w-2xl shadow-2xl">
                    <CardHeader>
                        <Progress value={progress} className="mb-4" />
                        <CardTitle className="text-2xl">{steps[currentStep].title}</CardTitle>
                        <CardDescription>Help us find the best scholarships for you.</CardDescription>
                    </CardHeader>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <CardContent>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentStep}
                                    initial={{ x: 30, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    exit={{ x: -30, opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    {stepComponents[currentStep]}
                                </motion.div>
                            </AnimatePresence>
                        </CardContent>
                        <div className="p-6 flex justify-between items-center border-t">
                            <Button type="button" variant="outline" onClick={handlePrev} disabled={currentStep === 0}>
                                <ArrowLeft className="mr-2 h-4 w-4" /> Back
                            </Button>
                            {currentStep < steps.length - 1 ? (
                                <Button type="button" onClick={handleNext}>
                                    Next <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            ) : (
                                <Button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-700">
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Rocket className="mr-2 h-4 w-4" />}
                                    Find My Matches
                                </Button>
                            )}
                        </div>
                    </form>
                </Card>
            </div>
        </FormProvider>
    );
}