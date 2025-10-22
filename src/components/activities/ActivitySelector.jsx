import React, { useState, useEffect } from 'react';
import { ActivityCategory } from '@/api/entities';
import { ActivityOption } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ActivitySelector({ selectedActivities = [], onChange, maxSelections = 10 }) {
    const [categories, setCategories] = useState([]);
    const [options, setOptions] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadTaxonomy();
    }, []);

    const loadTaxonomy = async () => {
        setIsLoading(true);
        try {
            const [categoriesData, optionsData] = await Promise.all([
                ActivityCategory.filter({ active: true }, 'sort_order'),
                ActivityOption.filter({ active: true }, 'sort_order')
            ]);
            
            setCategories(categoriesData || []);
            setOptions(optionsData || []);
        } catch (error) {
            console.error('Error loading activity taxonomy:', error);
        }
        setIsLoading(false);
    };

    const handleToggle = (label) => {
        const newSelection = selectedActivities.includes(label)
            ? selectedActivities.filter(a => a !== label)
            : [...selectedActivities, label];
        
        onChange(newSelection);
    };

    const handleRemove = (label) => {
        onChange(selectedActivities.filter(a => a !== label));
    };

    const filteredOptions = selectedCategory === 'all'
        ? options
        : options.filter(opt => opt.category_id === selectedCategory);

    const groupedOptions = {};
    filteredOptions.forEach(opt => {
        if (!groupedOptions[opt.category_id]) {
            groupedOptions[opt.category_id] = [];
        }
        groupedOptions[opt.category_id].push(opt);
    });

    const getCategoryName = (categoryId) => {
        const category = categories.find(c => c.category_id === categoryId);
        return category?.name || categoryId;
    };

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-6">
                    <p className="text-gray-500">Loading activities...</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            {/* Selected Activities (Chips) */}
            {selectedActivities.length > 0 && (
                <div>
                    <Label>Selected Activities ({selectedActivities.length}/{maxSelections})</Label>
                    <div className="flex flex-wrap gap-2 mt-2 p-3 bg-gray-50 rounded-lg min-h-[60px]">
                        {selectedActivities.map(activity => (
                            <Badge
                                key={activity}
                                variant="secondary"
                                className="px-3 py-1 flex items-center gap-2"
                            >
                                {activity}
                                <button
                                    type="button"
                                    onClick={() => handleRemove(activity)}
                                    className="hover:text-red-600"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    {selectedActivities.length >= maxSelections && (
                        <p className="text-xs text-amber-600 mt-1">
                            Maximum {maxSelections} activities reached. Remove some to add more.
                        </p>
                    )}
                </div>
            )}

            {/* Category Filter */}
            <div>
                <Label className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filter by Category
                </Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="mt-2">
                        <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(category => (
                            <SelectItem key={category.category_id} value={category.category_id}>
                                {category.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Options List (Grouped by Category) */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Available Activities</CardTitle>
                    <p className="text-xs text-gray-500">Select up to {maxSelections} activities</p>
                </CardHeader>
                <CardContent className="max-h-96 overflow-y-auto">
                    {Object.keys(groupedOptions).length === 0 ? (
                        <p className="text-gray-500 text-sm">No activities found in this category.</p>
                    ) : (
                        <div className="space-y-4">
                            {Object.entries(groupedOptions).map(([categoryId, categoryOptions]) => (
                                <div key={categoryId}>
                                    {selectedCategory === 'all' && (
                                        <h4 className="font-semibold text-sm text-gray-700 mb-2">
                                            {getCategoryName(categoryId)}
                                        </h4>
                                    )}
                                    <div className="space-y-2">
                                        {categoryOptions.map(option => {
                                            const isSelected = selectedActivities.includes(option.label);
                                            const isDisabled = !isSelected && selectedActivities.length >= maxSelections;
                                            
                                            return (
                                                <div
                                                    key={option.option_id}
                                                    className={cn(
                                                        "flex items-center space-x-2 p-2 rounded hover:bg-gray-50",
                                                        isDisabled && "opacity-50 cursor-not-allowed"
                                                    )}
                                                >
                                                    <Checkbox
                                                        id={option.option_id}
                                                        checked={isSelected}
                                                        onCheckedChange={() => !isDisabled && handleToggle(option.label)}
                                                        disabled={isDisabled}
                                                    />
                                                    <label
                                                        htmlFor={option.option_id}
                                                        className={cn(
                                                            "text-sm flex-1 cursor-pointer",
                                                            isDisabled && "cursor-not-allowed"
                                                        )}
                                                    >
                                                        {option.label}
                                                    </label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}