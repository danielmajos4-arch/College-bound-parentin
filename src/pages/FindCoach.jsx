
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Coach } from '@/api/entities';
import { UserCoach } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, Heart, ExternalLink, Star, DollarSign, Calendar } from 'lucide-react';

export default function FindCoach() {
    const [user, setUser] = useState(null);
    const [coaches, setCoaches] = useState([]);
    const [savedCoaches, setSavedCoaches] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState('all');
    const [isLoading, setIsLoading] = useState(true);

    const specialties = ['all', 'Admissions', 'Scholarships', 'Test Prep', 'Financial Planning', 'Essay Writing', 'Interview Prep'];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const userData = await User.me();
            setUser(userData);
            
            // Load coaches or create seed data
            let coachData = await Coach.list();
            
            if (coachData.length === 0) {
                // Seed with placeholder coaches
                const seedCoaches = [
                    {
                        name: "Dr. Sarah Johnson",
                        photo_url: "https://images.unsplash.com/photo-1494790108755-2616b5c917fc?w=400",
                        specialty: ["Admissions", "Essay Writing"],
                        bio: "Former Harvard admissions officer with 15 years of experience helping students craft compelling applications. Specialized in Ivy League admissions strategy.",
                        experience_years: 15,
                        booking_url: "https://calendly.com/dr-sarah-johnson",
                        hourly_rate: 200,
                        credentials: ["Former Harvard Admissions Officer", "M.Ed Harvard Graduate School of Education"],
                        is_featured: true
                    },
                    {
                        name: "Marcus Williams",
                        photo_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400",
                        specialty: ["Test Prep", "Academic Coaching"],
                        bio: "SAT/ACT specialist who has helped over 500 students improve their test scores by an average of 250+ points. Former Princeton Review instructor.",
                        experience_years: 8,
                        booking_url: "https://calendly.com/marcus-williams",
                        hourly_rate: 120,
                        credentials: ["Perfect SAT Score (1600)", "Certified Test Prep Instructor"],
                        is_featured: true
                    },
                    {
                        name: "Jennifer Chen",
                        photo_url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
                        specialty: ["Scholarships", "Financial Planning"],
                        bio: "Financial aid expert who has helped families secure over $2M in scholarship funding. Specializes in merit-based aid and FAFSA optimization.",
                        experience_years: 12,
                        booking_url: "https://calendly.com/jennifer-chen",
                        hourly_rate: 150,
                        credentials: ["Certified Financial Planner", "Former College Financial Aid Director"],
                        is_featured: false
                    },
                    {
                        name: "Dr. Robert Taylor",
                        photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
                        specialty: ["Interview Prep", "Leadership Development"],
                        bio: "Executive coach and former corporate recruiter who helps students excel in college interviews and develop leadership skills.",
                        experience_years: 20,
                        booking_url: "https://calendly.com/dr-robert-taylor",
                        hourly_rate: 175,
                        credentials: ["Ph.D. Organizational Psychology", "20+ Years Corporate Recruiting"],
                        is_featured: false
                    },
                    {
                        name: "Amanda Rodriguez",
                        photo_url: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400",
                        specialty: ["Essay Writing", "Creative Arts"],
                        bio: "Award-winning writer and former English professor who specializes in helping students find their unique voice in college essays.",
                        experience_years: 10,
                        booking_url: "https://calendly.com/amanda-rodriguez",
                        hourly_rate: 135,
                        credentials: ["MFA Creative Writing", "Published Author", "Former College Professor"],
                        is_featured: true
                    }
                ];
                
                for (const coach of seedCoaches) {
                    await Coach.create(coach);
                }
                
                coachData = await Coach.list();
            }
            
            setCoaches(coachData);
            
            // Load saved coaches
            const userCoaches = await UserCoach.filter({ user_id: userData.id });
            setSavedCoaches(userCoaches.map(uc => uc.coach_id));
            
        } catch (error) {
            console.error('Error loading coach data:', error);
        }
        setIsLoading(false);
    };

    const handleSaveCoach = async (coachId) => {
        try {
            if (savedCoaches.includes(coachId)) {
                // Remove from saved
                const userCoach = await UserCoach.filter({ user_id: user.id, coach_id: coachId });
                if (userCoach[0]) {
                    await UserCoach.delete(userCoach[0].id);
                }
                setSavedCoaches(prev => prev.filter(id => id !== coachId));
            } else {
                // Add to saved
                await UserCoach.create({
                    user_id: user.id,
                    coach_id: coachId,
                    status: 'saved'
                });
                setSavedCoaches(prev => [...prev, coachId]);
            }
            
            // Analytics
            if (typeof window !== 'undefined' && window.analytics) {
                window.analytics.track('pillar8_coach_saved', {
                    coach_id: coachId
                });
            }
        } catch (error) {
            console.error('Error saving coach:', error);
        }
    };

    const handleBookCoach = (coach) => {
        // Analytics
        if (typeof window !== 'undefined' && window.analytics) {
            window.analytics.track('pillar8_coach_booked', {
                coach_id: coach.id
            });
        }
        
        window.open(coach.booking_url, '_blank');
    };

    const filteredCoaches = coaches.filter(coach => {
        const matchesSearch = coach.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            coach.bio.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSpecialty = selectedSpecialty === 'all' || (coach.specialty && coach.specialty.includes(selectedSpecialty));
        return matchesSearch && matchesSpecialty && coach.is_active;
    });

    const featuredCoaches = filteredCoaches.filter(coach => coach.is_featured);
    const regularCoaches = filteredCoaches.filter(coach => !coach.is_featured);

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-12 bg-gray-200 rounded"></div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array(6).fill(0).map((_, i) => (
                            <div key={i} className="h-64 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const CoachCard = ({ coach, isFeatured = false }) => (
        <Card className={`h-full ${isFeatured ? 'border-2 border-orange-200 bg-orange-50' : ''}`}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                            <AvatarImage src={coach.photo_url} alt={coach.name} />
                            <AvatarFallback>{coach.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-lg">{coach.name}</CardTitle>
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Star className="w-3 h-3 fill-current text-yellow-500" />
                                {coach.experience_years} years exp.
                            </div>
                        </div>
                    </div>
                    {isFeatured && (
                        <Badge className="bg-orange-600 text-white">Featured</Badge>
                    )}
                </div>
                
                <div className="flex flex-wrap gap-1 mt-2">
                    {coach.specialty?.map(spec => (
                        <Badge key={spec} variant="secondary" className="text-xs">
                            {spec}
                        </Badge>
                    ))}
                </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
                <p className="text-gray-600 text-sm line-clamp-3">{coach.bio}</p>
                
                {coach.credentials && (
                    <div className="space-y-1">
                        <h4 className="font-medium text-xs text-gray-700">Credentials:</h4>
                        <ul className="text-xs text-gray-600">
                            {coach.credentials.slice(0, 2).map((cred, index) => (
                                <li key={index}>• {cred}</li>
                            ))}
                        </ul>
                    </div>
                )}
                
                <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1 text-green-600 font-semibold">
                        <DollarSign className="w-4 h-4" />
                        ${coach.hourly_rate}/hr
                    </div>
                    
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSaveCoach(coach.id)}
                            className={savedCoaches.includes(coach.id) ? 'bg-red-50 border-red-200 text-red-600' : ''}
                        >
                            <Heart className={`w-4 h-4 ${savedCoaches.includes(coach.id) ? 'fill-current' : ''}`} />
                        </Button>
                        
                        <Button
                            size="sm"
                            onClick={() => handleBookCoach(coach)}
                            className="bg-orange-600 hover:bg-orange-700 text-white"
                        >
                            <Calendar className="w-4 h-4 mr-1" />
                            Book
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="space-y-3">
                <h1 className="text-3xl font-bold text-gray-900">Find a Coach</h1>
                <p className="text-lg text-gray-600">
                    Connect with expert coaches who specialize in college admissions, test preparation, scholarships, 
                    and financial planning. Get personalized guidance to achieve your college goals.
                </p>
            </div>

            {/* Search & Filter */}
            <Card className="shadow-lg border-0 rounded-lg">
                <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Search by name or expertise..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="w-full md:w-48">
                            <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Filter by specialty" />
                                </SelectTrigger>
                                <SelectContent>
                                    {specialties.map(specialty => (
                                        <SelectItem key={specialty} value={specialty}>
                                            {specialty === 'all' ? 'All Specialties' : specialty}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Featured Coaches */}
            {featuredCoaches.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-gray-900">Featured Coaches</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {featuredCoaches.map(coach => (
                            <CoachCard key={coach.id} coach={coach} isFeatured={true} />
                        ))}
                    </div>
                </div>
            )}

            {/* All Coaches */}
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900">
                    {featuredCoaches.length > 0 ? 'All Coaches' : `All Coaches (${filteredCoaches.length})`}
                </h2>
                {regularCoaches.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {regularCoaches.map(coach => (
                            <CoachCard key={coach.id} coach={coach} />
                        ))}
                    </div>
                ) : (
                    <Card className="p-8 text-center">
                        <p className="text-gray-500">No coaches found matching your criteria.</p>
                        <Button 
                            variant="outline" 
                            className="mt-4" 
                            onClick={() => {
                                setSearchTerm('');
                                setSelectedSpecialty('all');
                            }}
                        >
                            Clear Filters
                        </Button>
                    </Card>
                )}
            </div>
        </div>
    );
}
