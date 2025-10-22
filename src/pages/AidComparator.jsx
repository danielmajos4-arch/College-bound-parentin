import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { AidLetter } from '@/api/entities';
import { Student } from '@/api/entities';
import { CollegeProfile } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Upload, List, BarChart3, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

import AidLetterForm from '../components/aid-comparator/AidLetterForm';
import ComparisonView from '../components/aid-comparator/ComparisonView';

export default function AidComparator() {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [colleges, setColleges] = useState([]);
    const [aidLetters, setAidLetters] = useState([]);
    const [selectedLetters, setSelectedLetters] = useState([]);
    const [view, setView] = useState('list'); // 'list' or 'compare'
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const userData = await User.me();
            setUser(userData);

            const [studentData, collegeData] = await Promise.all([
                Student.filter({ family_id: userData.family_id }).then(s => s[0]),
                CollegeProfile.list()
            ]);
            setStudent(studentData);
            setColleges(collegeData);

            if (studentData) {
                const letters = await AidLetter.filter({ student_id: studentData.id }, '-created_date');
                setAidLetters(letters);
            }
        } catch (error) {
            console.error("Error loading data:", error);
            toast.error("Failed to load your data. Please try again.");
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleFormSuccess = () => {
        setIsFormOpen(false);
        loadData(); // Reload letters after a new one is added
    };

    const toggleSelection = (letterId) => {
        setSelectedLetters(prev =>
            prev.includes(letterId)
                ? prev.filter(id => id !== letterId)
                : [...prev, letterId]
        );
    };
    
    const handleDelete = async (letterId) => {
        try {
            await AidLetter.delete(letterId);
            toast.success("Award letter deleted.");
            loadData();
            setSelectedLetters(prev => prev.filter(id => id !== letterId));
        } catch (error) {
            toast.error("Failed to delete letter.");
            console.error(error);
        }
    };

    const lettersForComparison = aidLetters.filter(l => selectedLetters.includes(l.id));

    if (isLoading) {
        return <div className="p-8 max-w-7xl mx-auto"><Skeleton className="h-64 w-full" /></div>;
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Financial Aid Comparator</h1>
                    <p className="text-gray-600">Understand, compare, and strategize your college offers.</p>
                </div>
                <Button onClick={() => setIsFormOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" /> Add Award Letter
                </Button>
            </div>

            {view === 'list' && (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Award Letters</CardTitle>
                            <CardDescription>
                                {aidLetters.length > 0 
                                    ? `You have ${aidLetters.length} award letters. Select at least two to compare.`
                                    : "You haven't added any award letters yet. Click 'Add Award Letter' to get started."
                                }
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {aidLetters.map(letter => (
                                    <Card 
                                        key={letter.id} 
                                        className={`cursor-pointer transition-all ${selectedLetters.includes(letter.id) ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-md'}`}
                                        onClick={() => toggleSelection(letter.id)}
                                    >
                                        <CardHeader>
                                            <CardTitle>{letter.college_name}</CardTitle>
                                            <CardDescription>Net Cost: <span className="font-bold text-lg text-gray-800">${letter.net_cost_usd?.toLocaleString()}</span></CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-1 text-sm">
                                            <p>Grants & Scholarships: ${((letter.grants_usd || 0) + (letter.scholarships_usd || 0)).toLocaleString()}</p>
                                            <p>Loans: ${(letter.loans_usd || 0).toLocaleString()}</p>
                                            <p>Work Study: ${(letter.work_study_usd || 0).toLocaleString()}</p>
                                        </CardContent>
                                         <div className="p-4 border-t">
                                            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(letter.id); }} className="text-red-500 hover:text-red-600">
                                                <Trash2 className="w-4 h-4 mr-2"/> Delete
                                            </Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <Button 
                            onClick={() => setView('compare')}
                            disabled={selectedLetters.length < 2}
                        >
                            <BarChart3 className="w-4 h-4 mr-2" />
                            Compare {selectedLetters.length} Offers
                        </Button>
                    </div>
                </>
            )}

            {view === 'compare' && (
                <div>
                    <Button variant="outline" onClick={() => setView('list')} className="mb-4">
                        &larr; Back to List
                    </Button>
                    <ComparisonView letters={lettersForComparison} student={student} />
                </div>
            )}

            <AidLetterForm
                isOpen={isFormOpen}
                onOpenChange={setIsFormOpen}
                onSuccess={handleFormSuccess}
                student={student}
                colleges={colleges}
            />
        </div>
    );
}