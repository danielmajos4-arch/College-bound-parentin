import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { ToolboxDocument } from '@/api/entities';
import { UploadPrivateFile, CreateFileSignedUrl } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Upload, Plus, FileText, Download, Trash2, MoreVertical, Loader2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';

export default function DocumentManager() {
    const [documents, setDocuments] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            setUser(currentUser);
            const userDocuments = await ToolboxDocument.filter({ user_id: currentUser.id }, '-created_date');
            setDocuments(userDocuments);
        } catch (error) {
            console.error("Error loading documents:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleDownload = async (fileUri) => {
        try {
            const { signed_url } = await CreateFileSignedUrl({ file_uri: fileUri });
            window.open(signed_url, '_blank');
        } catch (error) {
            console.error("Error creating signed URL:", error);
            // Add toast notification for error
        }
    };

    const handleDelete = async (docId) => {
        if (window.confirm("Are you sure you want to delete this document?")) {
            try {
                await ToolboxDocument.delete(docId);
                await loadData();
            } catch (error) {
                console.error("Error deleting document:", error);
            }
        }
    };

    const AddDocumentForm = () => {
        const [file, setFile] = useState(null);
        const [documentType, setDocumentType] = useState('');
        const [isUploading, setIsUploading] = useState(false);
        const [error, setError] = useState('');

        const handleFileChange = (e) => {
            const selectedFile = e.target.files[0];
            if (selectedFile.size > 10 * 1024 * 1024) {
                setError('File size must be under 10MB.');
                return;
            }
            setFile(selectedFile);
            setError('');
        };

        const handleSubmit = async (e) => {
            e.preventDefault();
            if (!file || !documentType || !user) {
                setError('Please select a file and a document type.');
                return;
            }
            
            setIsUploading(true);
            setError('');

            try {
                const { file_uri } = await UploadPrivateFile({ file });
                await ToolboxDocument.create({
                    user_id: user.id,
                    document_type: documentType,
                    file_name: file.name,
                    file_uri,
                });
                setIsUploading(false);
                setIsDialogOpen(false);
                await loadData();
            } catch (err) {
                console.error("Upload error:", err);
                setError('Upload failed. Please try again.');
                setIsUploading(false);
            }
        };

        return (
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <Label htmlFor="documentType">Document Type</Label>
                    <Select onValueChange={setDocumentType} value={documentType}>
                        <SelectTrigger id="documentType">
                            <SelectValue placeholder="Select a type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Transcript">Transcript</SelectItem>
                            <SelectItem value="Resume">Resume</SelectItem>
                            <SelectItem value="Essay">Essay</SelectItem>
                            <SelectItem value="Portfolio">Portfolio</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="fileUpload">File</Label>
                    <Input id="fileUpload" type="file" onChange={handleFileChange} />
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}
                <DialogFooter>
                    <Button type="submit" disabled={isUploading}>
                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        Upload Document
                    </Button>
                </DialogFooter>
            </form>
        );
    };

    return (
        <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">My Documents</CardTitle>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" /> Add Document
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add a New Document</DialogTitle>
                        </DialogHeader>
                        <AddDocumentForm />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="text-center p-8">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
                        <p className="text-gray-500 mt-2">Loading documents...</p>
                    </div>
                ) : documents.length === 0 ? (
                    <div className="text-center p-8 border-2 border-dashed rounded-lg">
                        <FileText className="w-12 h-12 text-gray-300 mx-auto" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No documents yet</h3>
                        <p className="mt-1 text-sm text-gray-500">Upload your transcripts, resumes, and essays to get started.</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Document</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date Added</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {documents.map((doc) => (
                                <TableRow key={doc.id}>
                                    <TableCell className="font-medium">{doc.file_name}</TableCell>
                                    <TableCell><Badge variant="secondary">{doc.document_type}</Badge></TableCell>
                                    <TableCell>{format(new Date(doc.created_date), 'MMM d, yyyy')}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreVertical className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onClick={() => handleDownload(doc.file_uri)}>
                                                    <Download className="w-4 h-4 mr-2" /> Download
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDelete(doc.id)} className="text-red-600">
                                                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}