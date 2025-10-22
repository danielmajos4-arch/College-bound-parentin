
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload } from 'lucide-react';
import { UploadFile, ExtractDataFromUploadedFile } from '@/api/integrations';
import { AidLetter } from '@/api/entities';
import { Task } from '@/api/entities';
import { toast } from 'sonner';

export default function AidLetterForm({ isOpen, onOpenChange, onSuccess, student, colleges }) {
    const [isUploading, setIsUploading] = useState(false);
    const [isParsing, setIsParsing] = useState(false);
    const [formData, setFormData] = useState({});
    const [activeTab, setActiveTab] = useState("manual");

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        setIsParsing(true);
        try {
            const { file_url } = await UploadFile({ file });
            toast.info("File uploaded. Parsing award letter...");

            if (window.analytics) {
                window.analytics.track('aid_letter_uploaded', { parsed_status: 'pending' });
            }

            const schema = {
                type: "object",
                properties: {
                    college_name: { type: "string" },
                    cost_of_attendance: { type: "number" },
                    grants: { type: "number" },
                    scholarships: { type: "number" },
                    work_study: { type: "number" },
                    loans: { type: "number" }
                }
            };
            const result = await ExtractDataFromUploadedFile({ file_url, json_schema: schema });
            
            if (result.status === 'success' && result.output) {
                const parsed = result.output;
                const netCost = (parsed.cost_of_attendance || 0) - ((parsed.grants || 0) + (parsed.scholarships || 0));
                
                const letterData = {
                    student_id: student.id,
                    college_name: parsed.college_name,
                    upload_file_url: file_url,
                    coa_usd: parsed.cost_of_attendance,
                    grants_usd: parsed.grants,
                    scholarships_usd: parsed.scholarships,
                    work_study_usd: parsed.work_study,
                    loans_usd: parsed.loans,
                    net_cost_usd: netCost,
                    parsed_status: 'parsed',
                };
                
                await AidLetter.create(letterData);
                await createAppealTask(letterData.college_name);
                toast.success("Award letter parsed and saved!");
                onSuccess();
            } else {
                toast.error("AI parsing failed. Please enter the details manually.");
                setActiveTab("manual");
            }

        } catch (error) {
            console.error("Error processing file:", error);
            toast.error("An error occurred during file processing.");
        }
        setIsUploading(false);
        setIsParsing(false);
    };
    
    const handleManualSubmit = async (e) => {
        e.preventDefault();
        
        const data = new FormData(e.target);
        const collegeName = colleges.find(c => c.id === data.get('college_id'))?.name || 'Unknown College';
        const coa = parseFloat(data.get('coa_usd') || 0);
        const grants = parseFloat(data.get('grants_usd') || 0);
        const scholarships = parseFloat(data.get('scholarships_usd') || 0);
        const loans = parseFloat(data.get('loans_usd') || 0);
        const work_study = parseFloat(data.get('work_study_usd') || 0);
        
        const netCost = coa - (grants + scholarships);

        const letterData = {
            student_id: student.id,
            college_id: data.get('college_id'),
            college_name: collegeName,
            manual_entry: true,
            coa_usd: coa,
            grants_usd: grants,
            scholarships_usd: scholarships,
            loans_usd: loans,
            work_study_usd: work_study,
            net_cost_usd: netCost,
            parsed_status: 'parsed'
        };

        try {
            await AidLetter.create(letterData);
            await createAppealTask(collegeName);
            toast.success("Award letter saved!");
            if (window.analytics) {
                window.analytics.track('aid_letter_uploaded', { parsed_status: 'manual' });
            }
            onSuccess();
        } catch (err) {
            toast.error("Failed to save letter.");
            console.error(err);
        }
    };

    const createAppealTask = async (collegeName) => {
        const appealDate = new Date();
        appealDate.setDate(appealDate.getDate() + 14);

        try {
            await Task.create({
                family_id: student.family_id,
                title: `Appeal Aid Package for ${collegeName}`,
                description: `Review the financial aid offer from ${collegeName} and consider submitting an appeal. The recommended deadline is ${appealDate.toLocaleDateString()}.`,
                task_type: "checkbox",
                pillar_id: 8, // Assuming pillar 8 is financial
                points: 20
            });
        } catch (err) {
            console.warn("Could not create appeal task", err);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[625px]">
                <DialogHeader>
                    <DialogTitle>Add Financial Aid Award Letter</DialogTitle>
                    <DialogDescription>
                        Upload a file for automatic parsing or enter the details manually.
                    </DialogDescription>
                </DialogHeader>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="upload">Upload File</TabsTrigger>
                        <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                    </TabsList>
                    <TabsContent value="upload" className="pt-4">
                        <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg">
                            <Upload className="w-12 h-12 text-gray-400 mb-4" />
                            <h3 className="text-lg font-semibold">Upload your award letter</h3>
                            <p className="text-sm text-gray-500 mb-4">PDF, JPG, or PNG files are accepted.</p>
                            <Input id="file-upload" type="file" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
                            <Label htmlFor="file-upload" className="cursor-pointer">
                                <Button as="span" disabled={isUploading}>
                                    {isUploading ? (isParsing ? 'Parsing...' : 'Uploading...') : 'Choose File'}
                                </Button>
                            </Label>
                        </div>
                    </TabsContent>
                    <TabsContent value="manual" className="pt-4">
                        <form onSubmit={handleManualSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="college_id">College</Label>
                                <select id="college_id" name="college_id" required className="w-full p-2 border rounded">
                                    {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="coa_usd">Cost of Attendance ($)</Label>
                                    <Input id="coa_usd" name="coa_usd" type="number" placeholder="e.g., 75000" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="grants_usd">Grants ($)</Label>
                                    <Input id="grants_usd" name="grants_usd" type="number" placeholder="e.g., 20000" />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="scholarships_usd">Scholarships ($)</Label>
                                    <Input id="scholarships_usd" name="scholarships_usd" type="number" placeholder="e.g., 10000" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="loans_usd">Loans ($)</Label>
                                    <Input id="loans_usd" name="loans_usd" type="number" placeholder="e.g., 5500" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="work_study_usd">Work-Study ($)</Label>
                                    <Input id="work_study_usd" name="work_study_usd" type="number" placeholder="e.g., 3000" />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Save Letter</Button>
                            </DialogFooter>
                        </form>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
