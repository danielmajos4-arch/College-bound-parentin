import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { ActivityCategory } from '@/api/entities';
import { ActivityOption } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Save, X, Shield } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

export default function ManageActivities() {
    const [user, setUser] = useState(null);
    const [categories, setCategories] = useState([]);
    const [options, setOptions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingOption, setEditingOption] = useState(null);
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [isAddingOption, setIsAddingOption] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            if (userData.role !== 'admin') {
                setIsLoading(false);
                return;
            }

            const [categoriesData, optionsData] = await Promise.all([
                ActivityCategory.list('sort_order'),
                ActivityOption.list('sort_order')
            ]);

            setCategories(categoriesData || []);
            setOptions(optionsData || []);
        } catch (error) {
            console.error('Error loading data:', error);
        }
        setIsLoading(false);
    };

    const saveCategory = async (categoryData) => {
        try {
            if (editingCategory?.id) {
                await ActivityCategory.update(editingCategory.id, categoryData);
                toast.success('Category updated');
            } else {
                await ActivityCategory.create(categoryData);
                toast.success('Category created');
            }
            setEditingCategory(null);
            setIsAddingCategory(false);
            await loadData();
        } catch (error) {
            toast.error('Failed to save category');
            console.error(error);
        }
    };

    const saveOption = async (optionData) => {
        try {
            if (editingOption?.id) {
                await ActivityOption.update(editingOption.id, optionData);
                toast.success('Option updated');
            } else {
                await ActivityOption.create(optionData);
                toast.success('Option created');
            }
            setEditingOption(null);
            setIsAddingOption(false);
            await loadData();
        } catch (error) {
            toast.error('Failed to save option');
            console.error(error);
        }
    };

    const deleteCategory = async (id) => {
        if (!confirm('Delete this category? All associated options will remain but need to be reassigned.')) return;
        
        try {
            await ActivityCategory.delete(id);
            toast.success('Category deleted');
            await loadData();
        } catch (error) {
            toast.error('Failed to delete category');
            console.error(error);
        }
    };

    const deleteOption = async (id) => {
        if (!confirm('Delete this option? Student selections will remain but option will be hidden.')) return;
        
        try {
            await ActivityOption.delete(id);
            toast.success('Option deleted');
            await loadData();
        } catch (error) {
            toast.error('Failed to delete option');
            console.error(error);
        }
    };

    if (isLoading) {
        return <div className="p-8">Loading...</div>;
    }

    if (user?.role !== 'admin') {
        return (
            <div className="p-8 max-w-4xl mx-auto">
                <Alert variant="destructive">
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                        Admin access required to manage activities taxonomy.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Manage Activities Taxonomy
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                        Manage categories and options for student activities
                    </p>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="categories">
                        <TabsList>
                            <TabsTrigger value="categories">Categories</TabsTrigger>
                            <TabsTrigger value="options">Options</TabsTrigger>
                        </TabsList>

                        <TabsContent value="categories" className="space-y-4 mt-4">
                            <div className="flex justify-end">
                                <Button onClick={() => setIsAddingCategory(true)}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Category
                                </Button>
                            </div>

                            {isAddingCategory && (
                                <CategoryForm
                                    onSave={saveCategory}
                                    onCancel={() => setIsAddingCategory(false)}
                                />
                            )}

                            <div className="space-y-2">
                                {categories.map(category => (
                                    <div key={category.id} className="border rounded-lg p-4">
                                        {editingCategory?.id === category.id ? (
                                            <CategoryForm
                                                category={category}
                                                onSave={saveCategory}
                                                onCancel={() => setEditingCategory(null)}
                                            />
                                        ) : (
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-semibold">{category.name}</h3>
                                                        <Badge variant={category.active ? 'default' : 'secondary'}>
                                                            {category.active ? 'Active' : 'Inactive'}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm text-gray-600">{category.description}</p>
                                                    <p className="text-xs text-gray-500">Sort order: {category.sort_order}</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setEditingCategory(category)}
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => deleteCategory(category.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="options" className="space-y-4 mt-4">
                            <div className="flex justify-end">
                                <Button onClick={() => setIsAddingOption(true)}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Option
                                </Button>
                            </div>

                            {isAddingOption && (
                                <OptionForm
                                    categories={categories}
                                    onSave={saveOption}
                                    onCancel={() => setIsAddingOption(false)}
                                />
                            )}

                            <div className="space-y-2">
                                {options.map(option => (
                                    <div key={option.id} className="border rounded-lg p-4">
                                        {editingOption?.id === option.id ? (
                                            <OptionForm
                                                option={option}
                                                categories={categories}
                                                onSave={saveOption}
                                                onCancel={() => setEditingOption(null)}
                                            />
                                        ) : (
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-semibold">{option.label}</h3>
                                                        <Badge variant={option.active ? 'default' : 'secondary'}>
                                                            {option.active ? 'Active' : 'Inactive'}
                                                        </Badge>
                                                        <Badge variant="outline">
                                                            {categories.find(c => c.category_id === option.category_id)?.name}
                                                        </Badge>
                                                    </div>
                                                    {option.synonyms && (
                                                        <p className="text-xs text-gray-500">Synonyms: {option.synonyms}</p>
                                                    )}
                                                    {option.ai_hint && (
                                                        <p className="text-xs text-gray-600">AI Hint: {option.ai_hint}</p>
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setEditingOption(option)}
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => deleteOption(option.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}

function CategoryForm({ category, onSave, onCancel }) {
    const [formData, setFormData] = useState(category || {
        category_id: '',
        name: '',
        description: '',
        sort_order: 100,
        active: true
    });

    return (
        <div className="space-y-3 bg-gray-50 p-4 rounded">
            <div>
                <Label>Category ID *</Label>
                <Input
                    value={formData.category_id}
                    onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                    placeholder="e.g., sports"
                    disabled={!!category}
                />
            </div>
            <div>
                <Label>Name *</Label>
                <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., Sports"
                />
            </div>
            <div>
                <Label>Description</Label>
                <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Optional description"
                />
            </div>
            <div>
                <Label>Sort Order</Label>
                <Input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({...formData, sort_order: parseInt(e.target.value)})}
                />
            </div>
            <div className="flex items-center gap-2">
                <Switch
                    checked={formData.active}
                    onCheckedChange={(checked) => setFormData({...formData, active: checked})}
                />
                <Label>Active</Label>
            </div>
            <div className="flex gap-2">
                <Button onClick={() => onSave(formData)}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                </Button>
                <Button variant="outline" onClick={onCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                </Button>
            </div>
        </div>
    );
}

function OptionForm({ option, categories, onSave, onCancel }) {
    const [formData, setFormData] = useState(option || {
        option_id: '',
        category_id: categories[0]?.category_id || '',
        label: '',
        synonyms: '',
        ai_hint: '',
        sort_order: 100,
        active: true
    });

    return (
        <div className="space-y-3 bg-gray-50 p-4 rounded">
            <div>
                <Label>Option ID *</Label>
                <Input
                    value={formData.option_id}
                    onChange={(e) => setFormData({...formData, option_id: e.target.value})}
                    placeholder="e.g., sports_basketball"
                    disabled={!!option}
                />
            </div>
            <div>
                <Label>Category *</Label>
                <select
                    className="w-full border rounded px-3 py-2"
                    value={formData.category_id}
                    onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                >
                    {categories.map(cat => (
                        <option key={cat.category_id} value={cat.category_id}>
                            {cat.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <Label>Label *</Label>
                <Input
                    value={formData.label}
                    onChange={(e) => setFormData({...formData, label: e.target.value})}
                    placeholder="e.g., Basketball"
                />
            </div>
            <div>
                <Label>Synonyms (comma-separated)</Label>
                <Input
                    value={formData.synonyms}
                    onChange={(e) => setFormData({...formData, synonyms: e.target.value})}
                    placeholder="e.g., bball, hoops"
                />
            </div>
            <div>
                <Label>AI Hint</Label>
                <Input
                    value={formData.ai_hint}
                    onChange={(e) => setFormData({...formData, ai_hint: e.target.value})}
                    placeholder="e.g., team sport, leadership"
                />
            </div>
            <div>
                <Label>Sort Order</Label>
                <Input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({...formData, sort_order: parseInt(e.target.value)})}
                />
            </div>
            <div className="flex items-center gap-2">
                <Switch
                    checked={formData.active}
                    onCheckedChange={(checked) => setFormData({...formData, active: checked})}
                />
                <Label>Active</Label>
            </div>
            <div className="flex gap-2">
                <Button onClick={() => onSave(formData)}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                </Button>
                <Button variant="outline" onClick={onCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                </Button>
            </div>
        </div>
    );
}