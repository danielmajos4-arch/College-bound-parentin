import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Plus, Award } from "lucide-react";

import AidLetterForm from "./AidLetterForm";
import ComparisonView from "./ComparisonView";

export default function AidComparatorContent({ user }) {
    const [aidLetters, setAidLetters] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Mock data for now - replace with actual data loading
        setAidLetters([
            {
                id: '1',
                college_name: 'Stanford University',
                coa_usd: 75000,
                grants_usd: 45000,
                scholarships_usd: 10000,
                work_study_usd: 3000,
                loans_usd: 15000,
                net_cost_usd: 20000
            },
            {
                id: '2', 
                college_name: 'UC Berkeley',
                coa_usd: 65000,
                grants_usd: 35000,
                scholarships_usd: 8000,
                work_study_usd: 2500,
                loans_usd: 12000,
                net_cost_usd: 22500
            }
        ]);
        setIsLoading(false);
    }, [user]);

    if (isLoading) {
        return <div>Loading aid comparisons...</div>;
    }

    if (aidLetters.length === 0) {
        return (
            <Card className="border-dashed border-2 p-8 text-center">
                <Award className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Compare Financial Aid Packages</h3>
                <p className="text-gray-600 mb-4">Upload or enter your financial aid letters to compare offers side-by-side.</p>
                <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Aid Letter
                </Button>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Aid Package Comparison</h2>
                <Button onClick={() => setShowForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Aid Letter
                </Button>
            </div>

            {showForm && (
                <AidLetterForm 
                    onSubmit={(data) => {
                        setAidLetters(prev => [...prev, { ...data, id: Date.now().toString() }]);
                        setShowForm(false);
                    }}
                    onCancel={() => setShowForm(false)}
                />
            )}

            <ComparisonView aidLetters={aidLetters} />
        </div>
    );
}