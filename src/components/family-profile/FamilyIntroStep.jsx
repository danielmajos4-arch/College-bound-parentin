import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function FamilyIntroStep({ data, onChange }) {
    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold">Welcome to College Bound Parenting!</h2>
                <p className="text-gray-600">Let's start by setting up your family profile.</p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="family-name">Family Name</Label>
                <Input
                    id="family-name"
                    placeholder="e.g., The Smith Family"
                    value={data.family?.household_name || ''}
                    onChange={(e) => onChange({ ...data.family, household_name: e.target.value })}
                />
                <p className="text-sm text-gray-500">This will be your household's identifier in the community.</p>
            </div>
        </div>
    );
}