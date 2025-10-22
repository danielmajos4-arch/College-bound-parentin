
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, X } from 'lucide-react';
import ImageUploader from './ImageUploader';

const TagInput = ({ value = [], onChange, placeholder }) => {
    const [inputValue, setInputValue] = useState('');

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const newTag = inputValue.trim();
            if (newTag && !value.includes(newTag)) {
                onChange([...value, newTag]);
            }
            setInputValue('');
        }
    };

    const removeTag = (tagToRemove) => {
        onChange(value.filter(tag => tag !== tagToRemove));
    };

    return (
        <div>
            <div className="flex flex-wrap gap-2 mb-2">
                {value.map((tag, index) => (
                    <div key={index} className="flex items-center gap-1 bg-gray-200 rounded-full px-3 py-1 text-sm">
                        <span>{tag}</span>
                        <button type="button" onClick={() => removeTag(tag)} className="text-gray-500 hover:text-gray-800">
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ))}
            </div>
            <Input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
            />
        </div>
    );
};


const StudentForm = ({ student, onChange, onRemove, canRemove }) => {
    const handleFieldChange = (field, value) => {
        onChange({ ...student, [field]: value });
    };

    // handleArrayFieldChange is removed as TagInput handles array logic internally.

    const handleNumericFieldChange = (field, value) => {
        // Convert to number, but only if it's not empty
        if (value === '') {
            handleFieldChange(field, null);
        } else {
            const numValue = parseFloat(value);
            if (!isNaN(numValue)) {
                handleFieldChange(field, numValue);
            }
        }
    };

    return (
        <div className="p-6 border rounded-lg space-y-6 relative">
            {canRemove && (
                <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-red-500" onClick={onRemove}>
                    <Trash2 className="w-4 h-4" />
                </Button>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                <div className="md:col-span-1">
                    <ImageUploader
                        photoUrl={student.photo_url}
                        onPhotoChange={(url) => handleFieldChange('photo_url', url)}
                    />
                </div>
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>First Name *</Label>
                        <Input 
                            value={student.first_name || ''} 
                            onChange={(e) => handleFieldChange('first_name', e.target.value)} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Last Name *</Label>
                        <Input 
                            value={student.last_name || ''} 
                            onChange={(e) => handleFieldChange('last_name', e.target.value)} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input 
                            type="email" 
                            value={student.email || ''} 
                            onChange={(e) => handleFieldChange('email', e.target.value)} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input 
                            type="tel" 
                            value={student.phone || ''} 
                            onChange={(e) => handleFieldChange('phone', e.target.value)} 
                        />
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label>High School Graduation Year *</Label>
                    <Input 
                        type="number" 
                        placeholder="e.g., 2028" 
                        value={student.high_school_class_year || ''} 
                        onChange={(e) => handleNumericFieldChange('high_school_class_year', e.target.value)} 
                    />
                </div>
                <div className="space-y-2">
                    <Label>GPA (Unweighted)</Label>
                    <Input 
                        type="number" 
                        step="0.01" 
                        placeholder="e.g., 3.75"
                        value={student.gpa || ''} 
                        onChange={(e) => handleNumericFieldChange('gpa', e.target.value)} 
                    />
                </div>
                <div className="space-y-2">
                    <Label>SAT Score</Label>
                    <Input 
                        type="number" 
                        placeholder="e.g., 1450"
                        value={student.sat || ''} 
                        onChange={(e) => handleNumericFieldChange('sat', e.target.value)} 
                    />
                </div>
                <div className="space-y-2">
                    <Label>ACT Score</Label>
                    <Input 
                        type="number" 
                        placeholder="e.g., 32"
                        value={student.act || ''} 
                        onChange={(e) => handleNumericFieldChange('act', e.target.value)} 
                    />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label>Top College Aspirations</Label>
                    <TagInput 
                        placeholder="Type a college and press Enter" 
                        value={student.top_college_aspirations || []} 
                        onChange={(newValue) => handleFieldChange('top_college_aspirations', newValue)} 
                    />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label>Intended Major(s)</Label>
                    <TagInput 
                        placeholder="Type a major and press Enter" 
                        value={student.intended_majors || []} 
                        onChange={(newValue) => handleFieldChange('intended_majors', newValue)} 
                    />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label>Career Goal / Profession</Label>
                    <Input 
                        placeholder="e.g., Software Engineer, Doctor, Teacher"
                        value={student.career_goal || ''} 
                        onChange={(e) => handleFieldChange('career_goal', e.target.value)} 
                    />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label>LinkedIn URL</Label>
                    <Input 
                        value={student.linkedin_url || ''} 
                        onChange={(e) => handleFieldChange('linkedin_url', e.target.value)} 
                    />
                </div>
            </div>
        </div>
    );
};

export default function StudentsStep({ data, onChange }) {
    const handleStudentChange = (index, studentData) => {
        const newStudents = [...data];
        newStudents[index] = studentData;
        onChange(newStudents);
    };

    const addStudent = () => {
        onChange([...data, {}]);
    };

    const removeStudent = (index) => {
        if (data.length > 1) {
            const newStudents = data.filter((_, i) => i !== index);
            onChange(newStudents);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Student Information</h2>
            {data.map((student, index) => (
                <StudentForm
                    key={index}
                    student={student}
                    onChange={(studentData) => handleStudentChange(index, studentData)}
                    onRemove={() => removeStudent(index)}
                    canRemove={data.length > 1}
                />
            ))}
            <Button variant="outline" onClick={addStudent} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Another Student
            </Button>
        </div>
    );
}
