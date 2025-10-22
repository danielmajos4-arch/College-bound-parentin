import React, { useState, useRef } from 'react';
import { Resource } from '@/api/entities';
import { ExtractDataFromUploadedFile, UploadFile } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload, FileSpreadsheet, Plus, CheckCircle, AlertCircle, Loader2, BookOpen } from 'lucide-react';

export default function ManageResources() {
    const [importStatus, setImportStatus] = useState('idle');
    const [importResults, setImportResults] = useState(null);
    const [importError, setImportError] = useState('');
    const [newResource, setNewResource] = useState({
        resource_type: '',
        title: '',
        organization: '',
        state: '',
        city: '',
        specialty: [],
        description: '',
        url: '',
        status: 'Published'
    });
    const fileInputRef = useRef(null);

    const handleFileUpload = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setImportStatus('uploading');
        setImportError('');

        try {
            const { file_url } = await UploadFile({ file });
            setImportStatus('processing');
            
            const extractResult = await ExtractDataFromUploadedFile({
                file_url,
                json_schema: {
                    type: "object",
                    properties: {
                        resources: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    resource_type: { type: "string" },
                                    title: { type: "string" },
                                    organization: { type: "string" },
                                    state: { type: "string" },
                                    city: { type: "string" },
                                    specialty: { type: "array", items: { type: "string" } },
                                    description: { type: "string" },
                                    url: { type: "string" },
                                    application_open_date: { type: "string" },
                                    application_deadline: { type: "string" },
                                    start_date: { type: "string" },
                                    end_date: { type: "string" },
                                    modality: { type: "string" },
                                    grade_levels_eligible: { type: "array", items: { type: "string" } },
                                    eligibility_notes: { type: "string" },
                                    cost: { type: "number" },
                                    financial_aid_available: { type: "boolean" },
                                    contact_email: { type: "string" },
                                    contact_phone: { type: "string" },
                                    external_id: { type: "string" },
                                    status: { type: "string" },
                                    paid: { type: "boolean" },
                                    stipend_or_hourly_range: { type: "string" },
                                    weekly_hours: { type: "number" },
                                    remote_eligible: { type: "boolean" },
                                    citizenship_or_work_auth: { type: "string" },
                                    residential: { type: "boolean" },
                                    college_credit_offered: { type: "boolean" },
                                    host_institution: { type: "string" }
                                },
                                required: ["resource_type", "title", "organization", "state", "specialty", "description", "url"]
                            }
                        }
                    }
                }
            });

            if (extractResult.status === 'success' && extractResult.output?.resources) {
                const resources = extractResult.output.resources.map(resource => ({
                    ...resource,
                    last_verified: new Date().toISOString().split('T')[0],
                    status: resource.status || 'Published',
                    specialty: Array.isArray(resource.specialty) ? resource.specialty : 
                               typeof resource.specialty === 'string' ? resource.specialty.split(';') : []
                }));

                await Resource.bulkCreate(resources);
                
                setImportResults({
                    total: resources.length,
                    successful: resources.length,
                    failed: 0
                });
                setImportStatus('success');
                
            } else {
                throw new Error(extractResult.details || 'Failed to extract resource data');
            }
            
        } catch (error) {
            console.error('Import error:', error);
            setImportError(error.message || 'Failed to import resources');
            setImportStatus('error');
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const downloadSampleCSV = () => {
        const sampleData = `resource_type,title,organization,state,city,specialty,url,description,application_open_date,application_deadline,start_date,end_date,modality,grade_levels_eligible,eligibility_notes,cost,financial_aid_available,contact_email,contact_phone,external_id,status,paid,stipend_or_hourly_range,weekly_hours,remote_eligible,citizenship_or_work_auth,residential,college_credit_offered,host_institution
Pre-College Program,MIT BWSI,MIT,MA,Cambridge,STEM;CS,https://beaverworks.ll.mit.edu,"Project-based summer program",2025-01-10,2025-03-15,2025-07-08,2025-08-02,In-Person,11;12,"US citizens preferred",0,TRUE,info@bwsi.org,,BWSI-2025,Published,,,,,,TRUE,FALSE,MIT
Internship,NIH High School Internship,NIH,National,,Health;Research,https://www.training.nih.gov/hs-sip,"Paid research internships",2024-11-01,2025-02-01,2025-06-10,2025-08-09,In-Person,11;12,"16+ required",,TRUE,nihinfo@nih.gov,,NIH-HS-SIP-2025,Published,TRUE,"$16–$21/hr",40,FALSE,"US work eligible",,,`;
        
        const blob = new Blob([sampleData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resources-import-sample.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const handleSubmitResource = async () => {
        try {
            await Resource.create({
                ...newResource,
                last_verified: new Date().toISOString().split('T')[0]
            });
            
            // Reset form
            setNewResource({
                resource_type: '',
                title: '',
                organization: '',
                state: '',
                city: '',
                specialty: [],
                description: '',
                url: '',
                status: 'Published'
            });
            
            alert('Resource created successfully!');
        } catch (error) {
            console.error('Error creating resource:', error);
            alert('Error creating resource. Please try again.');
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Resources</h1>
                    <p className="text-gray-600">Add individual resources or import in bulk</p>
                </div>
            </div>

            <Tabs defaultValue="individual" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="individual">Add Individual</TabsTrigger>
                    <TabsTrigger value="bulk">Bulk Import</TabsTrigger>
                </TabsList>

                <TabsContent value="individual">
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle>Add New Resource</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="resource_type">Resource Type *</Label>
                                    <Select 
                                        value={newResource.resource_type} 
                                        onValueChange={(value) => setNewResource({...newResource, resource_type: value})}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Pre-College Program">Pre-College Program</SelectItem>
                                            <SelectItem value="Internship">Internship</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                
                                <div>
                                    <Label htmlFor="title">Title *</Label>
                                    <Input
                                        id="title"
                                        value={newResource.title}
                                        onChange={(e) => setNewResource({...newResource, title: e.target.value})}
                                        placeholder="Resource title"
                                    />
                                </div>
                                
                                <div>
                                    <Label htmlFor="organization">Organization *</Label>
                                    <Input
                                        id="organization"
                                        value={newResource.organization}
                                        onChange={(e) => setNewResource({...newResource, organization: e.target.value})}
                                        placeholder="Sponsoring organization"
                                    />
                                </div>
                                
                                <div>
                                    <Label htmlFor="state">State *</Label>
                                    <Select 
                                        value={newResource.state} 
                                        onValueChange={(value) => setNewResource({...newResource, state: value})}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select state" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="National">National</SelectItem>
                                            <SelectItem value="AL">Alabama</SelectItem>
                                            <SelectItem value="CA">California</SelectItem>
                                            <SelectItem value="FL">Florida</SelectItem>
                                            <SelectItem value="GA">Georgia</SelectItem>
                                            <SelectItem value="NY">New York</SelectItem>
                                            <SelectItem value="TX">Texas</SelectItem>
                                            {/* Add more states as needed */}
                                        </SelectContent>
                                    </Select>
                                </div>
                                
                                <div>
                                    <Label htmlFor="city">City</Label>
                                    <Input
                                        id="city"
                                        value={newResource.city}
                                        onChange={(e) => setNewResource({...newResource, city: e.target.value})}
                                        placeholder="City"
                                    />
                                </div>
                                
                                <div>
                                    <Label htmlFor="url">URL *</Label>
                                    <Input
                                        id="url"
                                        type="url"
                                        value={newResource.url}
                                        onChange={(e) => setNewResource({...newResource, url: e.target.value})}
                                        placeholder="https://..."
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <Label htmlFor="description">Description *</Label>
                                <Textarea
                                    id="description"
                                    value={newResource.description}
                                    onChange={(e) => setNewResource({...newResource, description: e.target.value})}
                                    placeholder="Detailed description"
                                    rows={4}
                                />
                            </div>
                            
                            <div className="flex justify-end">
                                <Button onClick={handleSubmitResource}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Create Resource
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="bulk" className="space-y-6">
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="w-5 h-5" />
                                Bulk Import Resources
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-sm text-gray-600">
                                <p className="mb-2">Upload a CSV file with resource data. The system will automatically extract and import the resources.</p>
                                <p className="font-medium">Supported formats: .csv, .xlsx</p>
                            </div>

                            <div className="flex items-center gap-4">
                                <Button variant="outline" onClick={downloadSampleCSV}>
                                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                                    Download Sample CSV
                                </Button>
                                <span className="text-sm text-gray-500">Use this template to format your data</span>
                            </div>

                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    disabled={importStatus === 'uploading' || importStatus === 'processing'}
                                />
                                
                                {importStatus === 'idle' && (
                                    <>
                                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <Button onClick={() => fileInputRef.current?.click()}>
                                            Choose File to Upload
                                        </Button>
                                        <p className="text-sm text-gray-500 mt-2">
                                            Upload your CSV or Excel file
                                        </p>
                                    </>
                                )}

                                {importStatus === 'uploading' && (
                                    <div className="flex flex-col items-center">
                                        <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
                                        <p className="text-blue-600 font-medium">Uploading file...</p>
                                    </div>
                                )}

                                {importStatus === 'processing' && (
                                    <div className="flex flex-col items-center">
                                        <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
                                        <p className="text-blue-600 font-medium">Processing resources...</p>
                                        <p className="text-sm text-gray-500">This may take a moment</p>
                                    </div>
                                )}

                                {importStatus === 'success' && importResults && (
                                    <div className="flex flex-col items-center">
                                        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                                        <p className="text-green-600 font-medium mb-2">Import Successful!</p>
                                        <div className="text-sm text-gray-600 space-y-1">
                                            <p>✅ {importResults.successful} resources imported</p>
                                            {importResults.failed > 0 && (
                                                <p>❌ {importResults.failed} resources failed</p>
                                            )}
                                        </div>
                                        <Button 
                                            variant="outline" 
                                            onClick={() => {
                                                setImportStatus('idle');
                                                setImportResults(null);
                                            }}
                                            className="mt-4"
                                        >
                                            Import Another File
                                        </Button>
                                    </div>
                                )}

                                {importStatus === 'error' && (
                                    <div className="flex flex-col items-center">
                                        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                                        <p className="text-red-600 font-medium mb-2">Import Failed</p>
                                        <p className="text-sm text-gray-600 max-w-md">{importError}</p>
                                        <Button 
                                            variant="outline" 
                                            onClick={() => {
                                                setImportStatus('idle');
                                                setImportError('');
                                            }}
                                            className="mt-4"
                                        >
                                            Try Again
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <Alert>
                                <AlertDescription>
                                    <strong>Import Tips:</strong>
                                    <ul className="mt-2 space-y-1 text-sm">
                                        <li>• Required fields: resource_type, title, organization, state, specialty, description, url</li>
                                        <li>• Use semicolons to separate multiple values (e.g., "STEM;CS" for specialties)</li>
                                        <li>• Dates should be in YYYY-MM-DD format</li>
                                        <li>• State should be 2-letter code or "National"</li>
                                        <li>• Include external_id for smooth updates in future imports</li>
                                    </ul>
                                </AlertDescription>
                            </Alert>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}