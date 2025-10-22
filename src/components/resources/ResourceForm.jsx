import React, { useState } from "react";
import { Resource } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X } from "lucide-react";

const US_STATES = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
    'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
    'VA', 'WA', 'WV', 'WI', 'WY', 'National'
];

const SPECIALTY_OPTIONS = [
    'STEM', 'Health', 'Business', 'Arts', 'Humanities', 'Leadership', 'Public Policy',
    'CS', 'Finance', 'Journalism', 'Engineering', 'Medicine', 'Research', 'Education',
    'Environment', 'Social Justice', 'Technology', 'Marketing', 'Law', 'Psychology'
];

export default function ResourceForm({ resourceType, onSuccess }) {
    const [formData, setFormData] = useState({
        resource_type: resourceType,
        title: "",
        organization: "",
        state: "",
        city: "",
        specialty: [],
        description: "",
        url: "",
        application_open_date: "",
        application_deadline: "",
        start_date: "",
        end_date: "",
        modality: "",
        grade_levels_eligible: [],
        eligibility_notes: "",
        cost: "",
        financial_aid_available: false,
        contact_email: "",
        contact_phone: "",
        // Internship-specific fields
        paid: false,
        stipend_or_hourly_range: "",
        weekly_hours: "",
        remote_eligible: false,
        citizenship_or_work_auth: "",
        // Pre-College Program-specific fields
        residential: false,
        college_credit_offered: false,
        host_institution: ""
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newSpecialty, setNewSpecialty] = useState("");

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const addSpecialty = (specialty) => {
        if (specialty && !formData.specialty.includes(specialty)) {
            setFormData(prev => ({
                ...prev,
                specialty: [...prev.specialty, specialty]
            }));
        }
        setNewSpecialty("");
    };

    const removeSpecialty = (specialty) => {
        setFormData(prev => ({
            ...prev,
            specialty: prev.specialty.filter(s => s !== specialty)
        }));
    };

    const handleGradeLevelChange = (grade, checked) => {
        setFormData(prev => ({
            ...prev,
            grade_levels_eligible: checked
                ? [...prev.grade_levels_eligible, grade]
                : prev.grade_levels_eligible.filter(g => g !== grade)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Clean up form data - remove empty fields and convert numbers
            const cleanData = { ...formData };
            
            if (cleanData.cost === "") delete cleanData.cost;
            else cleanData.cost = parseFloat(cleanData.cost);
            
            if (cleanData.weekly_hours === "") delete cleanData.weekly_hours;
            else cleanData.weekly_hours = parseFloat(cleanData.weekly_hours);

            // Remove fields not applicable to this resource type
            if (resourceType === "Pre-College Program") {
                delete cleanData.paid;
                delete cleanData.stipend_or_hourly_range;
                delete cleanData.weekly_hours;
                delete cleanData.remote_eligible;
                delete cleanData.citizenship_or_work_auth;
            } else if (resourceType === "Internship") {
                delete cleanData.residential;
                delete cleanData.college_credit_offered;
                delete cleanData.host_institution;
            }

            // Set verification date
            cleanData.last_verified = new Date().toISOString().split('T')[0];

            await Resource.create(cleanData);
            onSuccess();
        } catch (error) {
            console.error("Error creating resource:", error);
        }
        setIsSubmitting(false);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="basic">Basic Info</TabsTrigger>
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="specific">{resourceType} Specific</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title *</Label>
                            <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) => handleInputChange("title", e.target.value)}
                                required
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="organization">Organization *</Label>
                            <Input
                                id="organization"
                                value={formData.organization}
                                onChange={(e) => handleInputChange("organization", e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="state">State *</Label>
                            <Select value={formData.state} onValueChange={(value) => handleInputChange("state", value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select state" />
                                </SelectTrigger>
                                <SelectContent>
                                    {US_STATES.map(state => (
                                        <SelectItem key={state} value={state}>{state}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="city">City</Label>
                            <Input
                                id="city"
                                value={formData.city}
                                onChange={(e) => handleInputChange("city", e.target.value)}
                            />
                        </div>

                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="url">Website URL *</Label>
                            <Input
                                id="url"
                                type="url"
                                value={formData.url}
                                onChange={(e) => handleInputChange("url", e.target.value)}
                                placeholder="https://..."
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Specialties * (Select from list or add custom)</Label>
                        <div className="flex gap-2 mb-2">
                            <Select value="" onValueChange={(value) => value && addSpecialty(value)}>
                                <SelectTrigger className="flex-1">
                                    <SelectValue placeholder="Select from list" />
                                </SelectTrigger>
                                <SelectContent>
                                    {SPECIALTY_OPTIONS.filter(opt => !formData.specialty.includes(opt)).map(option => (
                                        <SelectItem key={option} value={option}>{option}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                                <Input
                                    value={newSpecialty}
                                    onChange={(e) => setNewSpecialty(e.target.value)}
                                    placeholder="Add custom..."
                                    className="w-32"
                                />
                                <Button
                                    type="button"
                                    onClick={() => addSpecialty(newSpecialty)}
                                    disabled={!newSpecialty.trim()}
                                >
                                    Add
                                </Button>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {formData.specialty.map(spec => (
                                <Badge key={spec} variant="secondary" className="cursor-pointer" onClick={() => removeSpecialty(spec)}>
                                    {spec} <X className="w-3 h-3 ml-1" />
                                </Badge>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description *</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => handleInputChange("description", e.target.value)}
                            rows={4}
                            required
                        />
                    </div>
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="application_open_date">Application Open Date</Label>
                            <Input
                                id="application_open_date"
                                type="date"
                                value={formData.application_open_date}
                                onChange={(e) => handleInputChange("application_open_date", e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="application_deadline">Application Deadline</Label>
                            <Input
                                id="application_deadline"
                                type="date"
                                value={formData.application_deadline}
                                onChange={(e) => handleInputChange("application_deadline", e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="start_date">Start Date</Label>
                            <Input
                                id="start_date"
                                type="date"
                                value={formData.start_date}
                                onChange={(e) => handleInputChange("start_date", e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="end_date">End Date</Label>
                            <Input
                                id="end_date"
                                type="date"
                                value={formData.end_date}
                                onChange={(e) => handleInputChange("end_date", e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="modality">Format</Label>
                            <Select value={formData.modality} onValueChange={(value) => handleInputChange("modality", value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select format" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="In-Person">In-Person</SelectItem>
                                    <SelectItem value="Virtual">Virtual</SelectItem>
                                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cost">Cost ($)</Label>
                            <Input
                                id="cost"
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.cost}
                                onChange={(e) => handleInputChange("cost", e.target.value)}
                                placeholder="0 for free"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Eligible Grade Levels</Label>
                        <div className="flex flex-wrap gap-4">
                            {['9', '10', '11', '12'].map(grade => (
                                <label key={grade} className="flex items-center space-x-2">
                                    <Checkbox
                                        checked={formData.grade_levels_eligible.includes(grade)}
                                        onCheckedChange={(checked) => handleGradeLevelChange(grade, checked)}
                                    />
                                    <span>Grade {grade}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="eligibility_notes">Eligibility Requirements</Label>
                        <Textarea
                            id="eligibility_notes"
                            value={formData.eligibility_notes}
                            onChange={(e) => handleInputChange("eligibility_notes", e.target.value)}
                            rows={3}
                            placeholder="Additional eligibility requirements..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="contact_email">Contact Email</Label>
                            <Input
                                id="contact_email"
                                type="email"
                                value={formData.contact_email}
                                onChange={(e) => handleInputChange("contact_email", e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="contact_phone">Contact Phone</Label>
                            <Input
                                id="contact_phone"
                                value={formData.contact_phone}
                                onChange={(e) => handleInputChange("contact_phone", e.target.value)}
                            />
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="specific" className="space-y-4">
                    {resourceType === "Internship" && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Internship Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="paid"
                                        checked={formData.paid}
                                        onCheckedChange={(checked) => handleInputChange("paid", checked)}
                                    />
                                    <Label htmlFor="paid">Paid Position</Label>
                                </div>

                                {formData.paid && (
                                    <div className="space-y-2">
                                        <Label htmlFor="stipend_or_hourly_range">Pay Range</Label>
                                        <Input
                                            id="stipend_or_hourly_range"
                                            value={formData.stipend_or_hourly_range}
                                            onChange={(e) => handleInputChange("stipend_or_hourly_range", e.target.value)}
                                            placeholder="e.g., $15-20/hr or $3000 stipend"
                                        />
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="weekly_hours">Weekly Hours</Label>
                                    <Input
                                        id="weekly_hours"
                                        type="number"
                                        min="1"
                                        max="40"
                                        value={formData.weekly_hours}
                                        onChange={(e) => handleInputChange("weekly_hours", e.target.value)}
                                    />
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="remote_eligible"
                                        checked={formData.remote_eligible}
                                        onCheckedChange={(checked) => handleInputChange("remote_eligible", checked)}
                                    />
                                    <Label htmlFor="remote_eligible">Remote Work Eligible</Label>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="citizenship_or_work_auth">Work Authorization Requirements</Label>
                                    <Textarea
                                        id="citizenship_or_work_auth"
                                        value={formData.citizenship_or_work_auth}
                                        onChange={(e) => handleInputChange("citizenship_or_work_auth", e.target.value)}
                                        rows={2}
                                        placeholder="e.g., US citizens only, work authorization required..."
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {resourceType === "Pre-College Program" && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Program Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="residential"
                                        checked={formData.residential}
                                        onCheckedChange={(checked) => handleInputChange("residential", checked)}
                                    />
                                    <Label htmlFor="residential">Residential Program</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="college_credit_offered"
                                        checked={formData.college_credit_offered}
                                        onCheckedChange={(checked) => handleInputChange("college_credit_offered", checked)}
                                    />
                                    <Label htmlFor="college_credit_offered">College Credit Offered</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="financial_aid_available"
                                        checked={formData.financial_aid_available}
                                        onCheckedChange={(checked) => handleInputChange("financial_aid_available", checked)}
                                    />
                                    <Label htmlFor="financial_aid_available">Financial Aid Available</Label>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="host_institution">Host Institution</Label>
                                    <Input
                                        id="host_institution"
                                        value={formData.host_institution}
                                        onChange={(e) => handleInputChange("host_institution", e.target.value)}
                                        placeholder="e.g., Harvard University, MIT..."
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : `Add ${resourceType}`}
                </Button>
            </div>
        </form>
    );
}