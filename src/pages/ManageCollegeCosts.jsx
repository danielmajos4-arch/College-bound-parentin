import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Upload, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { ExtractDataFromUploadedFile, UploadFile } from '@/api/integrations';
import { CollegeCostProfile } from '@/api/entities';

export default function ManageCollegeCosts() {
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [uploadStatus, setUploadStatus] = useState(null);
    const [importedData, setImportedData] = useState([]);

    const handleFileChange = (event) => {
        setFile(event.target.files[0]);
        setUploadStatus(null);
        setImportedData([]);
    };

    const handleUploadAndProcess = async () => {
        if (!file) return;

        setIsUploading(true);
        setUploadStatus(null);
        try {
            const { file_url } = await UploadFile({ file });
            setIsUploading(false);
            setIsProcessing(true);

            const json_schema = {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        college_name: { type: 'string' },
                        college_id: { type: 'string' },
                        year: { type: 'number' },
                        coa_tuition: { type: 'number' },
                        coa_room_board: { type: 'number' },
                        coa_books: { type: 'number' },
                        coa_misc: { type: 'number' },
                        need_met_percent: { type: 'number' },
                        css_required: { type: 'boolean' },
                        merit_bands_json: { type: 'string' }
                    },
                    required: ['college_name', 'college_id', 'year', 'coa_tuition', 'need_met_percent']
                }
            };

            const result = await ExtractDataFromUploadedFile({ file_url, json_schema });
            if (result.status === 'success' && Array.isArray(result.output)) {
                await CollegeCostProfile.bulkCreate(result.output);
                setImportedData(result.output);
                setUploadStatus({ success: true, message: `Successfully imported ${result.output.length} records.` });
            } else {
                throw new Error(result.details || 'Failed to extract data from file.');
            }

        } catch (error) {
            console.error('Import failed:', error);
            setUploadStatus({ success: false, message: `Import failed: ${error.message}` });
        }
        setIsUploading(false);
        setIsProcessing(false);
    };

    const isProcessingOrUploading = isUploading || isProcessing;

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Manage College Cost Data</CardTitle>
                    <CardDescription>
                        Upload a CSV file with college cost of attendance and financial aid data.
                        The system will import and update the records.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 border-2 border-dashed rounded-lg text-center">
                        <Input type="file" accept=".csv" onChange={handleFileChange} className="mb-4" />
                        <Button onClick={handleUploadAndProcess} disabled={!file || isProcessingOrUploading}>
                            {isUploading && <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</>}
                            {isProcessing && <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>}
                            {!isProcessingOrUploading && <><Upload className="w-4 h-4 mr-2" /> Upload & Import</>}
                        </Button>
                    </div>

                    {uploadStatus && (
                        <div className={`flex items-center gap-2 p-3 rounded-md ${uploadStatus.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {uploadStatus.success ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                            <p className="text-sm font-medium">{uploadStatus.message}</p>
                        </div>
                    )}

                    {importedData.length > 0 && (
                        <div>
                            <h3 className="font-semibold mb-2">Preview of Imported Data:</h3>
                            <div className="max-h-96 overflow-auto border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>College Name</TableHead>
                                            <TableHead>Year</TableHead>
                                            <TableHead>Tuition</TableHead>
                                            <TableHead>% Need Met</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {importedData.slice(0, 10).map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{item.college_name}</TableCell>
                                                <TableCell>{item.year}</TableCell>
                                                <TableCell>${item.coa_tuition?.toLocaleString()}</TableCell>
                                                <TableCell>{item.need_met_percent}%</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}