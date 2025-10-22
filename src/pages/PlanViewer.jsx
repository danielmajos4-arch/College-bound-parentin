import React, { useState, useEffect } from 'react';
import { Plan } from '@/api/entities';
import { useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PlanSection = ({ title, data }) => {
    if (!data) return null;
    try {
        const parsedData = JSON.parse(data);
        return (
            <Card>
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                    {Object.entries(parsedData).map(([key, value]) => (
                        <div key={key} className="mb-2">
                            <h4 className="font-semibold capitalize">{key.replace(/_/g, ' ')}</h4>
                            {Array.isArray(value) 
                                ? <ul className="list-disc pl-5">{value.map((item, i) => <li key={i}>{item}</li>)}</ul>
                                : <p>{value.toString()}</p>
                            }
                        </div>
                    ))}
                </CardContent>
            </Card>
        );
    } catch (e) {
        return (
            <Card>
                <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
                <CardContent><p className="text-red-500">Error parsing plan data.</p></CardContent>
            </Card>
        )
    }
}

export default function PlanViewer() {
    const [plan, setPlan] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const planId = params.get('planId');

        if (!planId) {
            setError("No plan ID provided.");
            setIsLoading(false);
            return;
        }

        const fetchPlan = async () => {
            try {
                const planData = await Plan.get(planId);
                setPlan(planData);
            } catch (err) {
                setError("Could not find the specified plan. Please check the ID and try again.");
                console.error(err);
            }
            setIsLoading(false);
        };

        fetchPlan();
    }, [location]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8">
                <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            </div>
        );
    }
    
    if (!plan) return null;

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">Your Personalized College Prep Plan</h1>
            <p className="text-lg text-muted-foreground mb-6">Grade Band: {plan.grade_band}</p>

            <Tabs defaultValue="timeline">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="timeline">Timeline</TabsTrigger>
                    <TabsTrigger value="strategy">Strategies</TabsTrigger>
                    <TabsTrigger value="support">Support</TabsTrigger>
                </TabsList>
                <TabsContent value="timeline" className="mt-4">
                    <PlanSection title="Monthly Timeline" data={plan.timeline_monthly_json} />
                </TabsContent>
                <TabsContent value="strategy" className="mt-4 space-y-4">
                     <PlanSection title="Testing Plan" data={plan.testing_plan_json} />
                     <PlanSection title="College List Strategy" data={plan.college_list_strategy_json} />
                     <PlanSection title="Financial Plan" data={plan.finance_plan_json} />
                     <PlanSection title="Extracurricular Strategy" data={plan.ec_strategy_json} />
                </TabsContent>
                 <TabsContent value="support" className="mt-4 space-y-4">
                     <PlanSection title="Mentorship Plan" data={plan.mentorship_plan_json} />
                     <PlanSection title="Internship Plan" data={plan.internship_plan_json} />
                     <PlanSection title="Accommodations Action Plan" data={plan.accommodations_action_json} />
                </TabsContent>
            </Tabs>
        </div>
    );
}