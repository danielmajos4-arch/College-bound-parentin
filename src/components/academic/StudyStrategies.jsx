
import React, { useState, useEffect, useCallback } from 'react';
import { StudyStrategy } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Clock, ExternalLink } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function StudyStrategies({ student, semesterRecords }) {
    const [strategies, setStrategies] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadStrategies = useCallback(async () => {
        setIsLoading(true);
        try {
            // Get all strategies and filter client-side for now
            const allStrategies = await StudyStrategy.list();
            
            // Basic filtering logic
            const latestRecord = semesterRecords[0];
            const filteredStrategies = allStrategies.filter(strategy => {
                // Filter by major if specified
                if (strategy.major && student.intended_majors?.[0]) {
                    return strategy.major.toLowerCase().includes(student.intended_majors[0].toLowerCase());
                }
                
                // Filter by GPA range if available
                if (strategy.gpa_range && latestRecord?.gpa_cumulative) {
                    const gpa = latestRecord.gpa_cumulative;
                    if (strategy.gpa_range === 'low' && gpa >= 3.0) return false;
                    if (strategy.gpa_range === 'high' && gpa < 3.5) return false;
                }
                
                return true;
            }).slice(0, 6); // Limit to 6 strategies
            
            setStrategies(filteredStrategies);
        } catch (error) {
            console.error("Error loading study strategies:", error);
        }
        setIsLoading(false);
    }, [student, semesterRecords]); // Depend on student and semesterRecords

    useEffect(() => {
        loadStrategies();
    }, [loadStrategies]); // Depend on the memoized loadStrategies function

    if (isLoading) {
        return (
            <div className="grid md:grid-cols-2 gap-6">
                {Array(4).fill(0).map((_, i) => (
                    <Card key={i}>
                        <CardContent className="p-6">
                            <Skeleton className="h-6 w-3/4 mb-2" />
                            <Skeleton className="h-16 w-full mb-4" />
                            <Skeleton className="h-8 w-24" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    if (strategies.length === 0) {
        return (
            <Card className="text-center py-12">
                <CardContent>
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Study Strategies Coming Soon</h3>
                    <p className="text-gray-600">
                        We're building a personalized library of study strategies based on your academic profile.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Personalized Study Strategies</h2>
                <p className="text-gray-600">
                    Based on your academic profile and current performance
                </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
                {strategies.map((strategy) => (
                    <Card key={strategy.id} className="hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <CardTitle className="text-lg">{strategy.title}</CardTitle>
                                {strategy.duration_min && (
                                    <Badge variant="outline" className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {strategy.duration_min}m
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-gray-600 text-sm leading-relaxed">
                                {strategy.description}
                            </p>
                            
                            {strategy.tags && strategy.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {strategy.tags.map(tag => (
                                        <Badge key={tag} variant="secondary" className="text-xs">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            )}
                            
                            {strategy.resource_links && strategy.resource_links.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-gray-700">Resources:</p>
                                    {strategy.resource_links.map((link, index) => (
                                        <a
                                            key={index}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
                                        >
                                            <ExternalLink className="w-3 h-3" />
                                            {link.label}
                                        </a>
                                    ))}
                                の部分を修正します。
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
