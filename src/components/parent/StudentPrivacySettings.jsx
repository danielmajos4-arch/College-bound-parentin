import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Lock, Eye, Info } from 'lucide-react';
import { Student } from '@/api/entities';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

export default function StudentPrivacySettings({ student, onUpdate }) {
    const [isUpdating, setIsUpdating] = useState(false);

    const handleSharingChange = async (newLevel) => {
        setIsUpdating(true);
        try {
            const updatedStudent = await Student.update(student.id, {
                parent_sharing_level: newLevel
            });
            
            toast.success("Privacy settings updated successfully!");
            onUpdate(updatedStudent);
        } catch (error) {
            console.error("Error updating privacy settings:", error);
            toast.error("Failed to update privacy settings.");
        }
        setIsUpdating(false);
    };

    const getSharingLevelDescription = (level) => {
        switch (level) {
            case 'basic':
                return {
                    title: 'Basic Sharing',
                    description: 'Parents can see high-level summaries: GPA trends, engagement overview, financial status, and wellness indicators.',
                    icon: <Eye className="w-5 h-5" />,
                    color: 'text-blue-600'
                };
            case 'expanded':
                return {
                    title: 'Expanded Sharing',
                    description: 'Includes basic information plus milestone tasks, resource recommendations, and detailed summaries.',
                    icon: <Shield className="w-5 h-5" />,
                    color: 'text-green-600'
                };
            case 'private':
                return {
                    title: 'Private',
                    description: 'No academic, financial, or wellness data is shared. Parents only see conversation prompts and resources.',
                    icon: <Lock className="w-5 h-5" />,
                    color: 'text-purple-600'
                };
            default:
                return {
                    title: 'Unknown',
                    description: 'Unknown sharing level.',
                    icon: <Info className="w-5 h-5" />,
                    color: 'text-gray-600'
                };
        }
    };

    const currentLevel = student?.parent_sharing_level || 'basic';
    const currentLevelInfo = getSharingLevelDescription(currentLevel);

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Privacy & Sharing Settings
                    </CardTitle>
                    <p className="text-gray-600">
                        {student?.first_name} controls what information is shared with parents. 
                        These settings help maintain healthy boundaries while keeping family connected.
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Current Setting */}
                    <div className="p-4 border rounded-lg bg-gray-50">
                        <div className="flex items-center gap-3 mb-2">
                            <div className={currentLevelInfo.color}>
                                {currentLevelInfo.icon}
                            </div>
                            <h3 className="font-semibold text-gray-900">
                                Current Setting: {currentLevelInfo.title}
                            </h3>
                            <Badge className="bg-blue-100 text-blue-800">Active</Badge>
                        </div>
                        <p className="text-gray-600 text-sm">
                            {currentLevelInfo.description}
                        </p>
                    </div>

                    {/* All Options */}
                    <div className="space-y-4">
                        <h4 className="font-medium text-gray-900">Available Settings:</h4>
                        
                        {['basic', 'expanded', 'private'].map((level) => {
                            const levelInfo = getSharingLevelDescription(level);
                            const isActive = level === currentLevel;
                            
                            return (
                                <div
                                    key={level}
                                    className={`p-4 border rounded-lg transition-colors ${
                                        isActive 
                                            ? 'border-blue-200 bg-blue-50' 
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className={levelInfo.color}>
                                                    {levelInfo.icon}
                                                </div>
                                                <h5 className="font-medium text-gray-900">
                                                    {levelInfo.title}
                                                </h5>
                                                {isActive && (
                                                    <Badge className="bg-blue-100 text-blue-800">
                                                        Current
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-gray-600 text-sm">
                                                {levelInfo.description}
                                            </p>
                                        </div>
                                        {!isActive && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleSharingChange(level)}
                                                disabled={isUpdating}
                                                className="ml-4"
                                            >
                                                {isUpdating ? 'Updating...' : 'Select'}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                            <strong>Note for Parents:</strong> These privacy settings help your student feel 
                            comfortable sharing information while maintaining their independence. Respecting 
                            these boundaries strengthens trust and supports their growth into adulthood.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>

            {/* What's Never Shared */}
            <Card className="bg-green-50 border-green-200">
                <CardHeader>
                    <CardTitle className="text-green-900">Always Protected</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-green-800 text-sm mb-3">
                        Regardless of sharing settings, the following information is always kept private:
                    </p>
                    <ul className="text-green-700 text-sm space-y-1">
                        <li>• Individual assignment grades and feedback</li>
                        <li>• Personal journal entries and detailed wellness check-ins</li>
                        <li>• Private messages and personal communications</li>
                        <li>• Detailed financial account information</li>
                        <li>• Personal counseling or health records</li>
                        <li>• Social media activity and personal relationships</li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}