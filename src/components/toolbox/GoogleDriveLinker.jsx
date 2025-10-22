import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { LinkedFolder } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Folder, Link as LinkIcon, Trash2, MoreVertical, Loader2, ExternalLink, Info } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function GoogleDriveLinker() {
    const [linkedFolders, setLinkedFolders] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            setUser(currentUser);
            const userFolders = await LinkedFolder.filter({ user_id: currentUser.id }, '-created_date');
            setLinkedFolders(userFolders);
        } catch (error) {
            console.error("Error loading linked folders:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const handleDelete = async (folderId) => {
        if (window.confirm("Are you sure you want to remove this linked folder?")) {
            try {
                await LinkedFolder.delete(folderId);
                await loadData();
            } catch (error) {
                console.error("Error deleting linked folder:", error);
            }
        }
    };

    const AddFolderForm = () => {
        const [folderName, setFolderName] = useState('');
        const [folderUrl, setFolderUrl] = useState('');
        const [folderType, setFolderType] = useState('');
        const [isSubmitting, setIsSubmitting] = useState(false);
        const [error, setError] = useState('');

        const handleSubmit = async (e) => {
            e.preventDefault();
            if (!folderName || !folderUrl || !folderType || !user) {
                setError('All fields are required.');
                return;
            }
            if (!folderUrl.startsWith('https://drive.google.com/')) {
                setError('Please enter a valid Google Drive URL.');
                return;
            }

            setIsSubmitting(true);
            setError('');

            try {
                await LinkedFolder.create({
                    user_id: user.id,
                    folder_name: folderName,
                    folder_url: folderUrl,
                    folder_type: folderType
                });
                setIsSubmitting(false);
                setIsDialogOpen(false);
                await loadData();
            } catch (err) {
                console.error("Save error:", err);
                setError('Failed to save link. Please try again.');
                setIsSubmitting(false);
            }
        };

        return (
            <form onSubmit={handleSubmit} className="space-y-4">
                 <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Important!</AlertTitle>
                    <AlertDescription>
                        Make sure your Google Drive folder is shared with "Anyone with the link" or directly with your coach's email address.
                    </AlertDescription>
                </Alert>
                <div className="space-y-1">
                    <Label htmlFor="folderName">Folder Name</Label>
                    <Input id="folderName" value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g., Common App Essays" />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="folderUrl">Google Drive URL</Label>
                    <Input id="folderUrl" value={folderUrl} onChange={(e) => setFolderUrl(e.target.value)} placeholder="https://drive.google.com/drive/folders/..." />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="folderType">Folder Type</Label>
                    <Select onValueChange={setFolderType} value={folderType}>
                        <SelectTrigger id="folderType"><SelectValue placeholder="Select a type" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Essays">Essays</SelectItem>
                            <SelectItem value="Applications">Applications</SelectItem>
                            <SelectItem value="Research">Research</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}
                <DialogFooter>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LinkIcon className="w-4 h-4 mr-2" />}
                        Link Folder
                    </Button>
                </DialogFooter>
            </form>
        );
    };

    return (
        <Card className="border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Linked Cloud Folders</CardTitle>
                 <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button><Plus className="w-4 h-4 mr-2" /> Link Folder</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Link a New Cloud Folder</DialogTitle></DialogHeader>
                        <AddFolderForm />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                 {isLoading ? (
                     <div className="text-center p-8"><Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" /><p className="text-gray-500 mt-2">Loading folders...</p></div>
                ) : linkedFolders.length === 0 ? (
                    <div className="text-center p-8 border-2 border-dashed rounded-lg">
                        <Folder className="w-12 h-12 text-gray-300 mx-auto" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No linked folders</h3>
                        <p className="mt-1 text-sm text-gray-500">Link to your Google Drive folders to easily share them with coaches.</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Folder Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {linkedFolders.map((folder) => (
                                <TableRow key={folder.id}>
                                    <TableCell className="font-medium">{folder.folder_name}</TableCell>
                                    <TableCell><Badge variant="outline">{folder.folder_type}</Badge></TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <a href={folder.folder_url} target="_blank" rel="noopener noreferrer">
                                                <Button variant="outline" size="sm">
                                                    <ExternalLink className="w-4 h-4 mr-2"/>
                                                    Open
                                                </Button>
                                            </a>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(folder.id)}>
                                                <Trash2 className="w-4 h-4 text-red-500" />
                                            </Button>
                                        </div>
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