
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import { User } from "@/api/entities";
import { Scholarship } from "@/api/entities";
import { UserScholarship } from "@/api/entities";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calculator, Search, Award, Bookmark, DollarSign } from "lucide-react";

import CostCalculatorTab from "../components/financial-academy/CostCalculatorTab";
import ScholarshipSearchTab from "../components/scholarship-academy/ScholarshipSearchTab";
import MyScholarshipsTab from "../components/scholarship-academy/MyScholarshipsTab";
import MeritScholarshipEngineTab from "../components/financial-academy/MeritScholarshipEngineTab";

export default function FinancialAcademy() {
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [allScholarships, setAllScholarships] = useState([]);
    const [userScholarships, setUserScholarships] = useState([]);
    const [scholarshipDetails, setScholarshipDetails] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const lastRefreshRef = useRef(0);
    const [activeTab, setActiveTab] = useState("calculator");

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tab = params.get('tab');
        if (tab && ['calculator', 'search', 'my-scholarships', 'merit-engine'].includes(tab)) {
            setActiveTab(tab);
        }
    }, [location.search]);

    const loadSavedScholarships = useCallback(async (userId) => {
        try {
            setError(null);
            const savedSchols = await UserScholarship.filter({ user_id: userId }, '-created_date');
            setUserScholarships(savedSchols);

            const neededIds = savedSchols
                .map(us => us.scholarship_id)
                .filter(id => !scholarshipDetails[id]);

            if (neededIds.length > 0) {
                const newDetails = await Scholarship.filter({ id: { '$in': neededIds } });
                setScholarshipDetails(prev => ({
                    ...prev,
                    ...newDetails.reduce((acc, schol) => ({ ...acc, [schol.id]: schol }), {})
                }));
            }
        } catch (err) {
            console.error("Error loading saved scholarships:", err);
            setError("Could not load your saved scholarships.");
        }
    }, [scholarshipDetails]);

    const loadInitialData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [userData, scholarshipData] = await Promise.all([
                User.me().catch(() => null),
                Scholarship.filter({ is_active: true }, '-priority').catch(() => [])
            ]);
            setUser(userData);
            setAllScholarships(scholarshipData);
            if (userData) {
                await loadSavedScholarships(userData.id);
            }
        } catch (err) {
            console.error("Error loading initial data:", err);
            setError("Error loading data. Please refresh the page.");
        }
        setIsLoading(false);
    }, [loadSavedScholarships]);

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    const savedScholarshipIds = useMemo(() => new Set(userScholarships.map(us => us.scholarship_id)), [userScholarships]);

    const handleSaveToggle = useCallback(async (scholarship, isCurrentlySaved) => {
        if (!user) {
            alert("Please log in to save scholarships.");
            return;
        }
        if (isCurrentlySaved) {
            const userSchol = userScholarships.find(us => us.scholarship_id === scholarship.id);
            if (userSchol) {
                setUserScholarships(prev => prev.filter(us => us.scholarship_id !== scholarship.id));
                try {
                    await UserScholarship.delete(userSchol.id);
                } catch (err) {
                    setUserScholarships(prev => [...prev, userSchol]);
                    setError("Failed to unsave scholarship.");
                }
            }
        } else {
            const optimisticRecord = { id: `temp-${Date.now()}`, user_id: user.id, scholarship_id: scholarship.id, status: 'saved' };
            setUserScholarships(prev => [...prev, optimisticRecord]);
            try {
                const newRecord = await UserScholarship.create({ user_id: user.id, scholarship_id: scholarship.id, status: 'saved' });
                setUserScholarships(prev => prev.map(us => us.id === optimisticRecord.id ? newRecord : us));
            } catch (err) {
                setUserScholarships(prev => prev.filter(us => us.id !== optimisticRecord.id));
                setError("Failed to save scholarship.");
            }
        }
    }, [user, userScholarships]);

    const handleDataChange = useCallback(() => {
        const now = Date.now();
        if (now - lastRefreshRef.current < 2000) return;
        lastRefreshRef.current = now;
        if (user) {
            loadSavedScholarships(user.id);
        }
    }, [user, loadSavedScholarships]);

    const hydratedUserScholarships = useMemo(() => {
        return userScholarships
            .map(us => ({
                ...us,
                scholarship: scholarshipDetails[us.scholarship_id] || allScholarships.find(s => s.id === us.scholarship_id)
            }))
            .filter(item => item.scholarship);
    }, [userScholarships, scholarshipDetails, allScholarships]);

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                <Skeleton className="h-10 w-72 mb-4" />
                <Skeleton className="h-10 w-full mb-4" />
                <Skeleton className="h-64" />
            </div>
        );
    }
    
    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Financial Strategy</h1>
                    <p className="text-gray-600">Develop your plan to fund college, from calculating costs to finding aid.</p>
                </div>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                    <TabsTrigger value="calculator"><Calculator className="w-4 h-4 mr-2" />Cost Calculator</TabsTrigger>
                    <TabsTrigger value="search"><Search className="w-4 h-4 mr-2" />Scholarship Search</TabsTrigger>
                    <TabsTrigger value="my-scholarships"><Bookmark className="w-4 h-4 mr-2" />My Scholarships ({hydratedUserScholarships.length})</TabsTrigger>
                    <TabsTrigger value="merit-engine"><Award className="w-4 h-4 mr-2" />Merit Engine</TabsTrigger>
                </TabsList>
                <TabsContent value="calculator" className="mt-6">
                    <CostCalculatorTab user={user} />
                </TabsContent>
                <TabsContent value="search" className="mt-6">
                    <ScholarshipSearchTab
                        allScholarships={allScholarships}
                        user={user}
                        savedScholarshipIds={savedScholarshipIds}
                        onSaveToggle={handleSaveToggle}
                    />
                </TabsContent>
                <TabsContent value="my-scholarships" className="mt-6">
                    <MyScholarshipsTab
                        savedScholarships={hydratedUserScholarships}
                        user={user}
                        onDataChange={handleDataChange}
                    />
                </TabsContent>
                <TabsContent value="merit-engine" className="mt-6">
                    <MeritScholarshipEngineTab user={user} allScholarships={allScholarships} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
