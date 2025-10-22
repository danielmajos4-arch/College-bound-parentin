import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookmarkPlus, BookmarkCheck, ExternalLink, Calendar, DollarSign } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

export default function ScholarshipCard({ scholarship, user, isSaved, onSaveToggle }) {
    const deadline = new Date(scholarship.deadline_at);
    const daysLeft = differenceInDays(deadline, new Date());
    const isUrgent = daysLeft >= 0 && daysLeft <= 14;
    const isPastDue = daysLeft < 0;

    const handleToggle = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
            alert("Please log in to save scholarships.");
            return;
        }
        onSaveToggle(scholarship, isSaved);
    };

    return (
        <Card className="h-full flex flex-col hover:shadow-xl transition-shadow duration-300 border-0 shadow-lg">
            <CardContent className="p-6 flex flex-col flex-grow">
                <div className="flex-grow">
                    <div className="flex justify-between items-start mb-2">
                        <Badge variant={isUrgent ? "destructive" : "secondary"}>
                            <Calendar className="w-3 h-3 mr-1" />
                            {isPastDue ? 'Deadline Passed' : `Due in ${daysLeft} days`}
                        </Badge>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                            onClick={handleToggle}
                            aria-label={isSaved ? 'Unsave scholarship' : 'Save scholarship'}
                        >
                            {isSaved ? (
                                <BookmarkCheck className="w-5 h-5 text-blue-600" />
                            ) : (
                                <BookmarkPlus className="w-5 h-5 text-gray-500 hover:text-blue-600" />
                            )}
                        </Button>
                    </div>
                    
                    <h3 className="font-bold text-lg text-gray-900 mb-2">{scholarship.title}</h3>
                    <p className="text-sm text-gray-600 mb-3 font-medium">{scholarship.sponsor}</p>
                    
                    <div className="flex items-center gap-2 text-gray-700 mb-4">
                        <DollarSign className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-lg">{scholarship.award_amount_display}</span>
                    </div>

                    <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                        {scholarship.description}
                    </p>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-100">
                     <div className="flex items-center justify-between">
                         <div className="flex flex-wrap gap-1">
                            {scholarship.grade_levels?.slice(0, 2).map(grade => (
                                <Badge key={grade} variant="outline">{grade.replace(/_/g, ' ').replace(/(^\w)/, c => c.toUpperCase())}</Badge>
                            ))}
                        </div>
                        <Button asChild size="sm">
                            <a href={scholarship.link_url} target="_blank" rel="noopener noreferrer">
                                Apply <ExternalLink className="w-4 h-4 ml-2" />
                            </a>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}