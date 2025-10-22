
import React, { useState, useEffect, useMemo } from "react";
import { Resource } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
    BookOpen,
    Search,
    Filter,
    MapPin,
    Calendar,
    DollarSign,
    ExternalLink,
    GraduationCap,
    Building,
    Clock,
    Users,
    Heart,
    Share2,
    Plus
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import ResourceForm from "../components/resources/ResourceForm";
import ScholarshipForm from "../components/scholarships/ScholarshipForm";

const US_STATES = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
    'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
    'VA', 'WA', 'WV', 'WI', 'WY', 'National'
];

const SPECIALTY_OPTIONS = [
    'STEM', 'Health', 'Business', 'Arts', 'Humanities', 'Leadership', 'Public Policy',
    'CS', 'Finance', 'Journalism', 'Engineering', 'Medicine', 'Research', 'Education',
    'Environment', 'Social Justice', 'Technology', 'Marketing', 'Law', 'Psychology'
];

export default function Resources() {
    const [resources, setResources] = useState([]);
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null); // Add userRole state
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("all");
    const [isAddResourceOpen, setIsAddResourceOpen] = useState(false);
    const [addResourceType, setAddResourceType] = useState("program");

    // Search and Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStates, setSelectedStates] = useState([]);
    const [selectedSpecialties, setSelectedSpecialties] = useState([]);
    const [selectedGradeLevels, setSelectedGradeLevels] = useState([]);
    const [selectedModality, setSelectedModality] = useState("");
    const [deadlineWindow, setDeadlineWindow] = useState("");
    const [sortBy, setSortBy] = useState("relevance");

    // Type-specific filters
    const [paidOnly, setPaidOnly] = useState(false);
    const [financialAidAvailable, setFinancialAidAvailable] = useState(false);

    useEffect(() => {
        loadResources();
        loadUser();
    }, []);

    const loadResources = async () => {
        setIsLoading(true);
        try {
            const data = await Resource.filter({ status: "Published" }, '-last_verified');
            setResources(data);
        } catch (error) {
            console.error("Error loading resources:", error);
        }
        setIsLoading(false);
    };

    const loadUser = async () => {
        try {
            const userData = await User.me();
            setUser(userData);
            setUserRole(userData.role); // Set user role
        } catch (error) {
            console.error("Error loading user:", error);
            setUserRole(null); // Set role to null on error
        }
    };

    // Filter resources based on all criteria
    const filteredResources = useMemo(() => {
        let filtered = [...resources];

        // Resource type filter based on active tab
        if (activeTab !== "all") {
            const resourceType = activeTab === "programs" ? "Pre-College Program" : "Internship";
            filtered = filtered.filter(r => r.resource_type === resourceType);
        }

        // Keyword search
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(r =>
                r.title.toLowerCase().includes(term) ||
                r.organization.toLowerCase().includes(term) ||
                r.city?.toLowerCase().includes(term) ||
                r.description.toLowerCase().includes(term) ||
                r.specialty?.some(s => s.toLowerCase().includes(term))
            );
        }

        // State filter
        if (selectedStates.length > 0) {
            filtered = filtered.filter(r => selectedStates.includes(r.state));
        }

        // Specialty filter
        if (selectedSpecialties.length > 0) {
            filtered = filtered.filter(r =>
                r.specialty?.some(s => selectedSpecialties.includes(s))
            );
        }

        // Grade level filter
        if (selectedGradeLevels.length > 0) {
            filtered = filtered.filter(r =>
                r.grade_levels_eligible?.some(g => selectedGradeLevels.includes(g)) ||
                !r.grade_levels_eligible?.length // Include resources with no grade restriction
            );
        }

        // Modality filter
        if (selectedModality) {
            filtered = filtered.filter(r => r.modality === selectedModality);
        }

        // Deadline window filter
        if (deadlineWindow) {
            const now = new Date();
            const windowDays = {
                '30': 30,
                '60': 60,
                '90': 90,
                'semester': 120
            }[deadlineWindow];

            if (windowDays) {
                const futureDate = new Date(now.getTime() + windowDays * 24 * 60 * 60 * 1000);
                filtered = filtered.filter(r => {
                    if (!r.application_deadline) return false;
                    const deadline = new Date(r.application_deadline);
                    return deadline >= now && deadline <= futureDate;
                });
            }
        }

        // Type-specific filters
        if (paidOnly && activeTab === "internships") {
            filtered = filtered.filter(r => r.paid === true);
        }

        if (financialAidAvailable && activeTab === "programs") {
            filtered = filtered.filter(r => r.financial_aid_available === true);
        }

        // Sorting
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'deadline':
                    if (!a.application_deadline && !b.application_deadline) return 0;
                    if (!a.application_deadline) return 1;
                    if (!b.application_deadline) return -1;
                    return new Date(a.application_deadline) - new Date(b.application_deadline);
                case 'recent':
                    return new Date(b.last_verified || b.created_date) - new Date(a.last_verified || a.created_date);
                case 'alphabetical':
                    return a.title.localeCompare(b.title);
                default: // relevance
                    return 0;
            }
        });

        return filtered;
    }, [resources, activeTab, searchTerm, selectedStates, selectedSpecialties, selectedGradeLevels, selectedModality, deadlineWindow, sortBy, paidOnly, financialAidAvailable]);

    const ResourceCard = ({ resource }) => {
        const isDeadlineSoon = resource.application_deadline &&
            new Date(resource.application_deadline) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        return (
            <Card className="h-full hover:shadow-lg transition-all duration-200 card-hover">
                <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                        <Badge variant="secondary" className={
                            resource.resource_type === "Pre-College Program"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                        }>
                            {resource.resource_type}
                        </Badge>
                        <div className="flex gap-2">
                            <Button size="sm" variant="ghost">
                                <Heart className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                                <Share2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>

                    <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                        {resource.title}
                    </h3>

                    <div className="flex items-center gap-2 mb-3">
                        <Building className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-700 font-medium">{resource.organization}</span>
                        {resource.city && resource.state && (
                            <>
                                <MapPin className="w-4 h-4 text-gray-500 ml-2" />
                                <span className="text-gray-600">{resource.city}, {resource.state}</span>
                            </>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                        {resource.specialty?.slice(0, 3).map((spec, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                                {spec}
                            </Badge>
                        ))}
                        {resource.specialty?.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{resource.specialty.length - 3} more
                            </Badge>
                        )}
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {resource.description}
                    </p>

                    <div className="space-y-2 mb-4">
                        {resource.application_deadline && (
                            <div className="flex items-center gap-2 text-sm">
                                <Calendar className="w-4 h-4 text-gray-500" />
                                <span className={isDeadlineSoon ? "text-red-600 font-medium" : "text-gray-600"}>
                                    Deadline: {new Date(resource.application_deadline).toLocaleDateString()}
                                </span>
                                {isDeadlineSoon && <Badge variant="destructive" className="text-xs">Soon</Badge>}
                            </div>
                        )}

                        {resource.modality && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Users className="w-4 h-4 text-gray-500" />
                                <span>{resource.modality}</span>
                            </div>
                        )}

                        {resource.grade_levels_eligible?.length > 0 && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <GraduationCap className="w-4 h-4 text-gray-500" />
                                <span>Grades: {resource.grade_levels_eligible.map(g => g === 'college student' ? 'College' : g).join(", ")}</span>
                            </div>
                        )}

                        {/* Type-specific info */}
                        {resource.resource_type === "Internship" && resource.paid && (
                            <div className="flex items-center gap-2 text-sm text-green-600">
                                <DollarSign className="w-4 h-4" />
                                <span>Paid {resource.stipend_or_hourly_range && `(${resource.stipend_or_hourly_range})`}</span>
                            </div>
                        )}

                        {resource.resource_type === "Pre-College Program" && resource.financial_aid_available && (
                            <div className="flex items-center gap-2 text-sm text-blue-600">
                                <DollarSign className="w-4 h-4" />
                                <span>Financial Aid Available</span>
                            </div>
                        )}
                    </div>

                    <Button className="w-full" asChild>
                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                            View Details
                            <ExternalLink className="w-4 h-4 ml-2" />
                        </a>
                    </Button>
                </CardContent>
            </Card>
        );
    };

    const handleResourceAdded = () => {
        setIsAddResourceOpen(false);
        loadResources();
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto">
                <Skeleton className="h-8 w-64 mb-6" />
                <div className="grid md:grid-cols-3 gap-6">
                    {Array(6).fill(0).map((_, i) => (
                        <Skeleton key={i} className="h-80" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">🎓 Resources Hub</h1>
                    <p className="text-gray-600">Discover pre-college programs and internship opportunities</p>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={(value) => {
                setActiveTab(value);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }} className="space-y-6">
                <div className="flex items-center justify-between">
                    <TabsList className="grid grid-cols-3 max-w-md">
                        <TabsTrigger value="all">All Resources</TabsTrigger>
                        <TabsTrigger value="programs">Pre-College Programs</TabsTrigger>
                        <TabsTrigger value="internships">Internships</TabsTrigger>
                    </TabsList>
                    
                    {/* Admin-only "Add Resource" button */}
                    {userRole === 'admin' && (
                        <Dialog open={isAddResourceOpen} onOpenChange={setIsAddResourceOpen}>
                            <DialogTrigger asChild>
                                <Button className="bg-orange-600 hover:bg-orange-700 text-white">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Resource
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Add New Resource</DialogTitle>
                                </DialogHeader>
                                <Tabs value={addResourceType} onValueChange={setAddResourceType} className="w-full">
                                    <TabsList className="grid w-full grid-cols-3">
                                        <TabsTrigger value="program">Pre-College Program</TabsTrigger>
                                        <TabsTrigger value="internship">Internship</TabsTrigger>
                                        <TabsTrigger value="scholarship">Scholarship</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="program">
                                        <ResourceForm
                                            resourceType="Pre-College Program"
                                            onSuccess={handleResourceAdded}
                                        />
                                    </TabsContent>
                                    <TabsContent value="internship">
                                        <ResourceForm
                                            resourceType="Internship"
                                            onSuccess={handleResourceAdded}
                                        />
                                    </TabsContent>
                                    <TabsContent value="scholarship">
                                        <ScholarshipForm
                                            onSuccess={handleResourceAdded}
                                        />
                                    </TabsContent>
                                </Tabs>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>

                {/* Filters Section - Now Horizontal */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Filter className="w-5 h-5" />
                            Search & Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 items-end">
                            {/* Search */}
                            <div className="xl:col-span-2 space-y-2">
                                <Label htmlFor="search">Keyword</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="search"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Keyword, organization, etc..."
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            {/* States */}
                            <div className="space-y-2">
                                <Label>States</Label>
                                <Select value={selectedStates[0] || ""} onValueChange={(value) =>
                                    value ? setSelectedStates([value]) : setSelectedStates([])
                                }>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select state" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={null}>All States</SelectItem>
                                        {US_STATES.map(state => (
                                            <SelectItem key={state} value={state}>{state}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Specialties */}
                            <div className="space-y-2">
                                <Label>Specialties</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                                            {selectedSpecialties.length > 0 ? `${selectedSpecialties.length} selected` : "Select specialties"}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-0">
                                        <ScrollArea className="h-64">
                                            <div className="p-4 space-y-2">
                                                {SPECIALTY_OPTIONS.map(specialty => (
                                                    <label key={specialty} className="flex items-center space-x-2 text-sm">
                                                        <Checkbox
                                                            checked={selectedSpecialties.includes(specialty)}
                                                            onCheckedChange={(checked) => {
                                                                setSelectedSpecialties(prev => checked ? [...prev, specialty] : prev.filter(s => s !== specialty));
                                                            }}
                                                            className="border-orange-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                                        />
                                                        <span>{specialty}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </ScrollArea>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {/* Modality */}
                            <div className="space-y-2">
                                <Label>Format</Label>
                                <Select value={selectedModality} onValueChange={setSelectedModality}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Any format" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={null}>Any Format</SelectItem>
                                        <SelectItem value="In-Person">In-Person</SelectItem>
                                        <SelectItem value="Virtual">Virtual</SelectItem>
                                        <SelectItem value="Hybrid">Hybrid</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Grade Levels */}
                            <div className="space-y-2">
                                <Label>Grade Levels</Label>
                                <div className="flex flex-wrap gap-2 p-2 border rounded-md">
                                    {['9', '10', '11', '12', 'college student'].map(grade => (
                                        <label key={grade} className="flex items-center space-x-1 text-sm">
                                            <Checkbox
                                                checked={selectedGradeLevels.includes(grade)}
                                                onCheckedChange={(checked) => {
                                                    setSelectedGradeLevels(prev => checked ? [...prev, grade] : prev.filter(g => g !== grade));
                                                }}
                                                className="border-orange-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                            />
                                            <span className="capitalize">{grade === 'college student' ? 'College' : grade}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Deadline Window */}
                            <div className="space-y-2">
                                <Label>Deadline</Label>
                                <Select value={deadlineWindow} onValueChange={setDeadlineWindow}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Any deadline" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={null}>Any Deadline</SelectItem>
                                        <SelectItem value="30">Next 30 days</SelectItem>
                                        <SelectItem value="60">Next 60 days</SelectItem>
                                        <SelectItem value="90">Next 90 days</SelectItem>
                                        <SelectItem value="semester">This Semester</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Type-specific filters */}
                            {activeTab === "internships" && (
                                <div className="flex items-end h-full pb-2">
                                    <label className="flex items-center space-x-2 text-sm">
                                        <Checkbox checked={paidOnly} onCheckedChange={setPaidOnly} className="border-orange-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600" />
                                        <span>Paid positions only</span>
                                    </label>
                                </div>
                            )}
                            {activeTab === "programs" && (
                                <div className="flex items-end h-full pb-2">
                                    <label className="flex items-center space-x-2 text-sm">
                                        <Checkbox checked={financialAidAvailable} onCheckedChange={setFinancialAidAvailable} className="border-orange-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600" />
                                        <span>Financial aid available</span>
                                    </label>
                                </div>
                            )}

                            {/* Clear Filters Button */}
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => {
                                    setSearchTerm("");
                                    setSelectedStates([]);
                                    setSelectedSpecialties([]);
                                    setSelectedGradeLevels([]);
                                    setSelectedModality("");
                                    setDeadlineWindow("");
                                    setPaidOnly(false);
                                    setFinancialAidAvailable(false);
                                }}
                            >
                                Clear All Filters
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Results Section */}
                <div className="space-y-4">
                    {/* Results Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold">
                                {filteredResources.length} {activeTab === "all" ? "Resources" :
                                    activeTab === "programs" ? "Pre-College Programs" : "Internships"} Found
                            </h2>
                        </div>
                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="relevance">Sort by Relevance</SelectItem>
                                <SelectItem value="deadline">Soonest Deadline</SelectItem>
                                <SelectItem value="recent">Recently Added</SelectItem>
                                <SelectItem value="alphabetical">Alphabetical</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Results Grid */}
                    <TabsContent value={activeTab} className="mt-0">
                        {filteredResources.length === 0 ? (
                            <Card className="p-8 text-center">
                                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Results Found</h3>
                                <p className="text-gray-600">Try clearing filters or choosing a different state/specialty.</p>
                            </Card>
                        ) : (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <AnimatePresence>
                                    {filteredResources.map((resource, index) => (
                                        <motion.div
                                            key={resource.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <ResourceCard resource={resource} />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
