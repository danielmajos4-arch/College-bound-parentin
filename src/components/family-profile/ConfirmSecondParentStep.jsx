import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { UserPlus, ArrowRight } from 'lucide-react';

export default function ConfirmSecondParentStep({ onAddSecondParent, onSkipToReview }) {
    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Second Parent/Guardian</h2>
                <p className="text-gray-600">Would you like to add a second parent or guardian to your family profile?</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-8">
                <Card className="border-2 border-blue-200 hover:border-blue-400 transition-colors cursor-pointer" onClick={onAddSecondParent}>
                    <CardContent className="p-6 text-center">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <UserPlus className="w-8 h-8 text-blue-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Yes, Add Second Parent</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Add another parent or guardian to complete your family profile.
                        </p>
                        <Button className="w-full bg-blue-600 hover:bg-blue-700">
                            Add Second Parent
                        </Button>
                    </CardContent>
                </Card>

                <Card className="border-2 border-gray-200 hover:border-gray-400 transition-colors cursor-pointer" onClick={onSkipToReview}>
                    <CardContent className="p-6 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ArrowRight className="w-8 h-8 text-gray-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No, Skip This Step</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Continue with just one parent/guardian and proceed to review.
                        </p>
                        <Button variant="outline" className="w-full">
                            Skip to Review
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <div className="text-center text-sm text-gray-500 mt-6">
                <p>You can always add a second parent later from your Family Profile settings.</p>
            </div>
        </div>
    );
}