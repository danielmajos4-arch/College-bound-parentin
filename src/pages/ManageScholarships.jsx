import React, { useState, useRef } from 'react';
import { Scholarship } from '@/api/entities';
import { ExtractDataFromUploadedFile, UploadFile } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Upload, FileSpreadsheet, Plus, CheckCircle, AlertCircle, Loader2, List } from 'lucide-react';
import ScholarshipForm from '../components/scholarships/ScholarshipForm';
import ScholarshipList from '../components/scholarships/ScholarshipList';

export default function ManageScholarships() {
    const [importStatus, setImportStatus] = useState('idle');
    const [importResults, setImportResults] = useState(null);
    const [importError, setImportError] = useState('');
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
                        scholarships: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    award_amount_display: { type: "string" },
                                    amount_min: { type: "number" },
                                    amount_max: { type: "number" },
                                    deadline_at: { type: "string" },
                                    sponsor: { type: "string" },
                                    link_url: { type: "string" },
                                    eligibility: { type: "array", items: { type: "string" } },
                                    grade_levels: { type: "array", items: { type: "string" } },
                                    academic_interests: { type: "array", items: { type: "string" } },
                                    cycle: { type: "string" },
                                    is_featured: { type: "boolean" },
                                    is_active: { type: "boolean" }
                                },
                                required: ["title", "award_amount_display", "deadline_at", "link_url"]
                            }
                        }
                    }
                }
            });

            if (extractResult.status === 'success' && extractResult.output?.scholarships) {
                const scholarships = extractResult.output.scholarships.map(scholarship => ({
                    ...scholarship,
                    is_active: scholarship.is_active !== false,
                    is_featured: scholarship.is_featured || false,
                    is_editors_pick: false,
                    priority: 0,
                    cycle: scholarship.cycle || 'annual',
                    deadline_at: new Date(scholarship.deadline_at).toISOString(),
                    eligibility: scholarship.eligibility || [],
                    grade_levels: scholarship.grade_levels || [],
                    academic_interests: scholarship.academic_interests || [],
                    tags: []
                }));

                await Scholarship.bulkCreate(scholarships);
                
                setImportResults({
                    total: scholarships.length,
                    successful: scholarships.length,
                    failed: 0
                });
                setImportStatus('success');
                
            } else {
                throw new Error(extractResult.details || 'Failed to extract scholarship data');
            }
            
        } catch (error) {
            console.error('Import error:', error);
            setImportError(error.message || 'Failed to import scholarships');
            setImportStatus('error');
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const downloadSampleCSV = () => {
        const sampleData = `title,description,award_amount_display,amount_min,amount_max,deadline_at,sponsor,link_url,eligibility,grade_levels,academic_interests,cycle,is_featured
"Sample Scholarship","Description of the scholarship opportunity","$5,000",1000,5000,"2024-06-30T23:59:59","Sample Foundation","https://example.com/apply","3.0+ GPA required; US Citizen","junior,senior","Engineering,STEM","annual",true
"Merit Award","Academic excellence award","Up to $2,500",500,2500,"2024-12-15T23:59:59","University Foundation","https://university.edu/scholarships","High school senior; 3.5+ GPA","senior","all","annual",false`;
        
        const blob = new Blob([sampleData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'scholarship-import-sample.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-teal-500 rounded-xl flex items-center justify-center">
                    <FileSpreadsheet className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Scholarships</h1>
                    <p className="text-gray-600">Add, edit, or import scholarships in bulk</p>
                </div>
            </div>

            <Tabs defaultValue="list" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="list"><List className="w-4 h-4 mr-2" />Manage Existing</TabsTrigger>
                    <TabsTrigger value="individual"><Plus className="w-4 h-4 mr-2" />Add Individual</TabsTrigger>
                    <TabsTrigger value="bulk"><Upload className="w-4 h-4 mr-2" />Bulk Import</TabsTrigger>
                </TabsList>

                <TabsContent value="list">
                    <ScholarshipList />
                </TabsContent>

                <TabsContent value="individual">
                    <ScholarshipForm onSuccess={() => {}} />
                </TabsContent>

                <TabsContent value="bulk" className="space-y-6">
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="w-5 h-5" />
                                Bulk Import Scholarships
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-sm text-gray-600">
                                <p className="mb-2">Upload a CSV or Excel file with scholarship data. The system will automatically extract and import the scholarships.</p>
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
                                            Drag and drop your file here, or click to browse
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
                                        <p className="text-blue-600 font-medium">Processing scholarships...</p>
                                        <p className="text-sm text-gray-500">This may take a moment</p>
                                    </div>
                                )}

                                {importStatus === 'success' && importResults && (
                                    <div className="flex flex-col items-center">
                                        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                                        <p className="text-green-600 font-medium mb-2">Import Successful!</p>
                                        <div className="text-sm text-gray-600 space-y-1">
                                            <p>✅ {importResults.successful} scholarships imported</p>
                                            {importResults.failed > 0 && (
                                                <p>❌ {importResults.failed} scholarships failed</p>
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
                                        <li>• Make sure dates are in YYYY-MM-DD format</li>
                                        <li>• Use commas to separate multiple values (e.g., "junior,senior" for grade levels)</li>
                                        <li>• Include full URLs for application links</li>
                                        <li>• Required fields: title, award_amount_display, deadline_at, link_url</li>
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