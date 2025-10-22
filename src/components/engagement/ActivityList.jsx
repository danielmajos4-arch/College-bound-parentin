import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExternalLink, Edit3, Share2, Eye, EyeOff, Clock } from 'lucide-react';
import { CampusEngagement } from '@/api/entities';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const getCategoryColor = (category) => {
    const colors = {
        academic: "bg-blue-100 text-blue-800 border-blue-200",
        service: "bg-green-100 text-green-800 border-green-200",
        cultural: "bg-purple-100 text-purple-800 border-purple-200",
        career: "bg-orange-100 text-orange-800 border-orange-200",
        athletics: "bg-red-100 text-red-800 border-red-200",
        Greek: "bg-pink-100 text-pink-800 border-pink-200",
        research: "bg-indigo-100 text-indigo-800 border-indigo-200",
        leadership: "bg-yellow-100 text-yellow-800 border-yellow-200"
    };
    return colors[category] || "bg-gray-100 text-gray-800 border-gray-200";
};

const getRoleIcon = (role) => {
    const icons = {
        founder: "👑",
        captain: "⭐",
        officer: "🏆",
        mentor: "🤝",
        member: "👤",
        volunteer: "🙋"
    };
    return icons[role] || "👤";
};

export default function ActivityList({ engagements, onRefresh }) {
    const [filter, setFilter] = useState('all');
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const filteredActivities = engagements.filter(activity => {
        if (filter === 'all') return true;
        if (filter === 'leadership') return ['officer', 'founder', 'captain'].includes(activity.role);
        return activity.category === filter;
    });

    const handleVisibilityChange = async (activity, newVisibility) => {
        try {
            await CampusEngagement.update(activity.id, { visibility: newVisibility });
            toast.success(`Visibility updated to ${newVisibility}`);
            onRefresh();
        } catch (error) {
            console.error("Error updating visibility:", error);
            toast.error("Failed to update visibility");
        }
    };

    const getVisibilityIcon = (visibility) => {
        return visibility === 'private' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold">Your Activities</h2>
                    <p className="text-sm text-gray-600">
                        {filteredActivities.length} of {engagements.length} activities
                    </p>
                </div>
                
                <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="w-48">
                        <SelectValue placeholder="Filter activities" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Activities</SelectItem>
                        <SelectItem value="leadership">Leadership Roles</SelectItem>
                        <SelectItem value="academic">Academic</SelectItem>
                        <SelectItem value="service">Service</SelectItem>
                        <SelectItem value="cultural">Cultural</SelectItem>
                        <SelectItem value="career">Career</SelectItem>
                        <SelectItem value="athletics">Athletics</SelectItem>
                        <SelectItem value="Greek">Greek Life</SelectItem>
                        <SelectItem value="research">Research</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-4">
                <AnimatePresence>
                    {filteredActivities.map((activity, index) => (
                        <motion.div
                            key={activity.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => {
                                setSelectedActivity(activity);
                                setIsDetailsOpen(true);
                            }}>
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="text-2xl">{getRoleIcon(activity.role)}</span>
                                                <div>
                                                    <h3 className="font-semibold text-lg">{activity.org_name}</h3>
                                                    <p className="text-sm text-gray-600 capitalize">
                                                        {activity.role} • {activity.category}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center gap-2 mb-3">
                                                <Badge className={getCategoryColor(activity.category)}>
                                                    {activity.category}
                                                </Badge>
                                                {['officer', 'founder', 'captain'].includes(activity.role) && (
                                                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                                        Leadership
                                                    </Badge>
                                                )}
                                                {activity.hours_per_week && (
                                                    <Badge variant="outline" className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {activity.hours_per_week}h/week
                                                    </Badge>
                                                )}
                                            </div>
                                            
                                            {activity.outcomes && (
                                                <p className="text-sm text-gray-700 line-clamp-2 mb-3">
                                                    <strong>Outcomes:</strong> {activity.outcomes}
                                                </p>
                                            )}
                                            
                                            {activity.semester_active?.length > 0 && (
                                                <p className="text-xs text-gray-500">
                                                    Active: {activity.semester_active.join(', ')}
                                                </p>
                                            )}
                                        </div>
                                        
                                        <div className="flex flex-col gap-2 ml-4">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const newVisibility = activity.visibility === 'private' ? 'village' : 'private';
                                                    handleVisibilityChange(activity, newVisibility);
                                                }}
                                                className="flex items-center gap-1"
                                            >
                                                {getVisibilityIcon(activity.visibility)}
                                                {activity.visibility}
                                            </Button>
                                            
                                            {activity.evidence_links?.length > 0 && (
                                                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                                                    <ExternalLink className="w-4 h-4" />
                                                    {activity.evidence_links.length}
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {filteredActivities.length === 0 && (
                <Card className="p-8 text-center">
                    <p className="text-gray-500">
                        {filter === 'all' 
                            ? "No activities logged yet. Click 'Log Activity' to get started!"
                            : `No activities found in the ${filter} category.`
                        }
                    </p>
                </Card>
            )}

            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="max-w-2xl">
                    {selectedActivity && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <span className="text-2xl">{getRoleIcon(selectedActivity.role)}</span>
                                    {selectedActivity.org_name}
                                </DialogTitle>
                                <DialogDescription>
                                    {selectedActivity.role} • {selectedActivity.category}
                                </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4">
                                <div className="flex flex-wrap gap-2">
                                    <Badge className={getCategoryColor(selectedActivity.category)}>
                                        {selectedActivity.category}
                                    </Badge>
                                    <Badge variant="secondary">
                                        {selectedActivity.visibility}
                                    </Badge>
                                    {selectedActivity.hours_per_week && (
                                        <Badge variant="outline">
                                            {selectedActivity.hours_per_week}h/week
                                        </Badge>
                                    )}
                                </div>
                                
                                {selectedActivity.outcomes && (
                                    <div>
                                        <h4 className="font-medium mb-2">Outcomes & Impact</h4>
                                        <p className="text-gray-700">{selectedActivity.outcomes}</p>
                                    </div>
                                )}
                                
                                {selectedActivity.semester_active?.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">Active Semesters</h4>
                                        <p className="text-gray-700">{selectedActivity.semester_active.join(', ')}</p>
                                    </div>
                                )}
                                
                                {selectedActivity.evidence_links?.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">Evidence Links</h4>
                                        <div className="space-y-2">
                                            {selectedActivity.evidence_links.map((link, index) => (
                                                <a
                                                    key={index}
                                                    href={link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                    Link {index + 1}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            <DialogFooter>
                                <Button onClick={() => setIsDetailsOpen(false)}>Close</Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}