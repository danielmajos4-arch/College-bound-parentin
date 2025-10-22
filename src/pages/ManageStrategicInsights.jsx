import React, { useState, useEffect } from 'react';
import { StrategicInsight } from '@/api/entities';
import { User } from '@/api/entities';
import { ExtractDataFromUploadedFile, UploadFile } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
    Plus, 
    Edit, 
    Trash2, 
    Save, 
    Upload, 
    Video, 
    Headphones, 
    GripVertical,
    FileSpreadsheet,
    CheckCircle,
    AlertCircle
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { format } from 'date-fns';
import { toast } from 'sonner';

const INSIGHT_TAGS = [
    'Admissions', 'Scholarships', 'Essays', 'Test Prep', 'College Search',
    'Financial Aid', 'Interviews', 'Extracurriculars', 'Leadership',
    'Career Planning', 'Networking', 'Time Management', 'Study Skills'
];

export default function ManageStrategicInsights() {
    const [insights, setInsights] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [editingInsight, setEditingInsight] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [importStatus, setImportStatus] = useState('idle');
    const [importResults, setImportResults] = useState(null);

    const [formData, setFormData] = useState({
        content_type: 'Webinar',
        title: '',
        description: '',
        media_url: '',
        thumbnail_url: '',
        publish_date: new Date().toISOString().split('T')[0],
        duration: '',
        tags: [],
        is_featured: false,
        guest_name: '',
        speakers: [],
        status: 'Published'
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [insightsData, userData] = await Promise.all([
                StrategicInsight.list('display_order'),
                User.me()
            ]);

            setInsights(insightsData);
            setUser(userData);
        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Failed to load insights');
        }
        setIsLoading(false);
    };

    const handleSave = async () => {
        try {
            if (!formData.title || !formData.media_url) {
                toast.error('Please fill in required fields');
                return;
            }

            if (formData.description.length > 200) {
                toast.error('Description must be 200 characters or less');
                return;
            }

            const insightData = {
                ...formData,
                speakers: formData.content_type === 'Webinar' ? 
                    (typeof formData.speakers === 'string' ? formData.speakers.split(',').map(s => s.trim()) : formData.speakers) : [],
                tags: typeof formData.tags === 'string' ? formData.tags.split(',').map(tag => tag.trim()) : formData.tags
            };

            if (editingInsight) {
                await StrategicInsight.update(editingInsight.id, insightData);
                toast.success('Insight updated successfully');
            } else {
                await StrategicInsight.create({
                    ...insightData,
                    display_order: insights.length
                });
                toast.success('Insight created successfully');
            }

            resetForm();
            loadData();
        } catch (error) {
            console.error('Error saving insight:', error);
            toast.error('Failed to save insight');
        }
    };

    const handleEdit = (insight) => {
        setEditingInsight(insight);
        setFormData({
            ...insight,
            tags: Array.isArray(insight.tags) ? insight.tags : [],
            speakers: Array.isArray(insight.speakers) ? insight.speakers : []
        });
        setIsFormOpen(true);
    };

    const handleDelete = async (insightId) => {
        if (!confirm('Are you sure you want to delete this insight?')) return;

        try {
            await StrategicInsight.delete(insightId);
            toast.success('Insight deleted successfully');
            loadData();
        } catch (error) {
            console.error('Error deleting insight:', error);
            toast.error('Failed to delete insight');
        }
    };

    const resetForm = () => {
        setEditingInsight(null);
        setFormData({
            content_type: 'Webinar',
            title: '',
            description: '',
            media_url: '',
            thumbnail_url: '',
            publish_date: new Date().toISOString().split('T')[0],
            duration: '',
            tags: [],
            is_featured: false,
            guest_name: '',
            speakers: [],
            status: 'Published'
        });
        setIsFormOpen(false);
    };

    const handleDragEnd = async (result) => {
        if (!result.destination) return;

        const items = Array.from(insights);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setInsights(items);

        // Update display order in database
        try {
            for (let i = 0; i < items.length; i++) {
                await StrategicInsight.update(items[i].id, { display_order: i });
            }
            toast.success('Order updated successfully');
        } catch (error) {
            console.error('Error updating order:', error);
            toast.error('Failed to update order');
            loadData(); // Reload to restore original order
        }
    };

    const handleTagToggle = (tag) => {
        const currentTags = Array.isArray(formData.tags) ? formData.tags : [];
        setFormData(prev => ({
            ...prev,
            tags: currentTags.includes(tag) 
                ? currentTags.filter(t => t !== tag)
                : [...currentTags, tag]
        }));
    };

    const handleBulkImport = async (file) => {
        setImportStatus('uploading');

        try {
            const { file_url } = await UploadFile({ file });
            setImportStatus('processing');

            const extractResult = await ExtractDataFromUploadedFile({
                file_url,
                json_schema: {
                    type: "object",
                    properties: {
                        insights: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    content_type: { type: "string" },
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    media_url: { type: "string" },
                                    thumbnail_url: { type: "string" },
                                    publish_date: { type: "string" },
                                    duration: { type: "string" },
                                    tags: { type: "array", items: { type: "string" } },
                                    is_featured: { type: "boolean" },
                                    guest_name: { type: "string" },
                                    speakers: { type: "array", items: { type: "string" } }
                                }
                            }
                        }
                    }
                }
            });

            if (extractResult.status === 'success' && extractResult.output?.insights) {
                const newInsights = extractResult.output.insights.map((insight, index) => ({
                    ...insight,
                    status: 'Published',
                    display_order: insights.length + index,
                    tags: Array.isArray(insight.tags) ? insight.tags : [],
                    speakers: Array.isArray(insight.speakers) ? insight.speakers : []
                }));

                await StrategicInsight.bulkCreate(newInsights);
                
                setImportResults({
                    total: newInsights.length,
                    successful: newInsights.length,
                    failed: 0
                });
                setImportStatus('success');
                loadData();
            } else {
                throw new Error(extractResult.details || 'Failed to extract insights data');
            }
            
        } catch (error) {
            console.error('Import error:', error);
            setImportStatus('error');
            toast.error('Failed to import insights');
        }
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Strategic Insights Management</h1>
                    <p className="text-gray-600">Manage podcasts and webinars for the Strategic Insights widget</p>
                </div>
                <Button onClick={() => setIsFormOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Insight
                </Button>
            </div>

            <Tabs defaultValue="manage" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="manage">Manage Insights ({insights.length})</TabsTrigger>
                    <TabsTrigger value="bulk-import">Bulk Import</TabsTrigger>
                </TabsList>

                <TabsContent value="manage">
                    <Card>
                        <CardHeader>
                            <CardTitle>All Strategic Insights</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {insights.length === 0 ? (
                                <div className="text-center py-12">
                                    <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Insights Yet</h3>
                                    <p className="text-gray-600">Create your first strategic insight to get started.</p>
                                </div>
                            ) : (
                                <DragDropContext onDragEnd={handleDragEnd}>
                                    <Droppable droppableId="insights">
                                        {(provided) => (
                                            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                                                {insights.map((insight, index) => (
                                                    <Draggable key={insight.id} draggableId={insight.id} index={index}>
                                                        {(provided) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                className="flex items-center gap-4 p-4 border rounded-lg bg-white"
                                                            >
                                                                <div {...provided.dragHandleProps}>
                                                                    <GripVertical className="w-5 h-5 text-gray-400" />
                                                                </div>
                                                                
                                                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                                                                    {insight.content_type === 'Podcast' ? 
                                                                        <Headphones className="w-4 h-4 text-purple-600" /> :
                                                                        <Video className="w-4 h-4 text-blue-600" />
                                                                    }
                                                                </div>

                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex items-center gap-3 mb-2">
                                                                        <h3 className="font-semibold truncate">{insight.title}</h3>
                                                                        {insight.is_featured && (
                                                                            <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>
                                                                        )}
                                                                        <Badge variant={insight.status === 'Published' ? 'default' : 'secondary'}>
                                                                            {insight.status}
                                                                        </Badge>
                                                                    </div>
                                                                    <div className="text-sm text-gray-600 flex gap-4">
                                                                        <span>{insight.content_type}</span>
                                                                        <span>{format(new Date(insight.publish_date), 'MMM d, yyyy')}</span>
                                                                        {insight.duration && <span>{insight.duration}</span>}
                                                                    </div>
                                                                    <div className="flex gap-1 mt-2">
                                                                        {insight.tags?.slice(0, 3).map(tag => (
                                                                            <Badge key={tag} variant="outline" className="text-xs">
                                                                                {tag}
                                                                            </Badge>
                                                                        ))}
                                                                        {insight.tags?.length > 3 && (
                                                                            <Badge variant="outline" className="text-xs">
                                                                                +{insight.tags.length - 3} more
                                                                            </Badge>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                
                                                                <div className="flex gap-2">
                                                                    <Button 
                                                                        size="sm" 
                                                                        variant="outline"
                                                                        onClick={() => handleEdit(insight)}
                                                                    >
                                                                        <Edit className="w-4 h-4" />
                                                                    </Button>
                                                                    <Button 
                                                                        size="sm" 
                                                                        variant="destructive"
                                                                        onClick={() => handleDelete(insight.id)}
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>
                                </DragDropContext>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="bulk-import">
                    <Card>
                        <CardHeader>
                            <CardTitle>Bulk Import Strategic Insights</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-sm text-gray-600">
                                <p className="mb-2">Upload a CSV or Excel file with strategic insights data.</p>
                                <p className="font-medium">Required columns: content_type, title, media_url, publish_date</p>
                            </div>

                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleBulkImport(file);
                                    }}
                                    className="hidden"
                                    id="bulk-upload"
                                    disabled={importStatus === 'uploading' || importStatus === 'processing'}
                                />
                                
                                {importStatus === 'idle' && (
                                    <>
                                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <label htmlFor="bulk-upload" className="cursor-pointer">
                                            <Button>Choose File to Upload</Button>
                                        </label>
                                    </>
                                )}

                                {importStatus === 'success' && importResults && (
                                    <div className="flex flex-col items-center">
                                        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                                        <p className="text-green-600 font-medium mb-2">Import Successful!</p>
                                        <p className="text-sm text-gray-600">
                                            ✅ {importResults.successful} insights imported
                                        </p>
                                        <Button 
                                            variant="outline" 
                                            onClick={() => setImportStatus('idle')}
                                            className="mt-4"
                                        >
                                            Import Another File
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Form Dialog */}
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingInsight ? 'Edit Strategic Insight' : 'Add New Strategic Insight'}
                        </DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <Label>Content Type *</Label>
                                <Select 
                                    value={formData.content_type} 
                                    onValueChange={(value) => setFormData(prev => ({ ...prev, content_type: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Webinar">Webinar</SelectItem>
                                        <SelectItem value="Podcast">Podcast</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label>Publish Date *</Label>
                                <Input
                                    type="date"
                                    value={formData.publish_date}
                                    onChange={(e) => setFormData(prev => ({ ...prev, publish_date: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Title *</Label>
                            <Input
                                value={formData.title}
                                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="Enter insight title"
                            />
                        </div>

                        <div>
                            <Label>Description ({formData.description.length}/200)</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Brief description (max 200 characters)"
                                maxLength={200}
                                className="h-20"
                            />
                        </div>

                        <div>
                            <Label>Media URL *</Label>
                            <Input
                                value={formData.media_url}
                                onChange={(e) => setFormData(prev => ({ ...prev, media_url: e.target.value }))}
                                placeholder="YouTube/Vimeo/Audio URL"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <Label>Thumbnail URL</Label>
                                <Input
                                    value={formData.thumbnail_url}
                                    onChange={(e) => setFormData(prev => ({ ...prev, thumbnail_url: e.target.value }))}
                                    placeholder="https://example.com/thumbnail.jpg"
                                />
                            </div>

                            <div>
                                <Label>Duration</Label>
                                <Input
                                    value={formData.duration}
                                    onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                                    placeholder="e.g., 45 min"
                                />
                            </div>
                        </div>

                        {formData.content_type === 'Podcast' && (
                            <div>
                                <Label>Guest Name</Label>
                                <Input
                                    value={formData.guest_name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, guest_name: e.target.value }))}
                                    placeholder="Guest name"
                                />
                            </div>
                        )}

                        {formData.content_type === 'Webinar' && (
                            <div>
                                <Label>Speakers</Label>
                                <Input
                                    value={Array.isArray(formData.speakers) ? formData.speakers.join(', ') : formData.speakers}
                                    onChange={(e) => setFormData(prev => ({ 
                                        ...prev, 
                                        speakers: e.target.value.split(',').map(s => s.trim()) 
                                    }))}
                                    placeholder="Speaker 1, Speaker 2"
                                />
                            </div>
                        )}

                        <div>
                            <Label>Tags</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {INSIGHT_TAGS.map(tag => (
                                    <label key={tag} className="flex items-center space-x-2 cursor-pointer">
                                        <Checkbox
                                            checked={Array.isArray(formData.tags) ? formData.tags.includes(tag) : false}
                                            onCheckedChange={() => handleTagToggle(tag)}
                                        />
                                        <Badge variant="outline" className="cursor-pointer">
                                            {tag}
                                        </Badge>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                checked={formData.is_featured}
                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
                            />
                            <Label>Feature this insight on dashboard</Label>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button variant="outline" onClick={resetForm}>
                                Cancel
                            </Button>
                            <Button onClick={handleSave}>
                                <Save className="w-4 h-4 mr-2" />
                                {editingInsight ? 'Update' : 'Create'} Insight
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}