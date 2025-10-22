import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { HBCU } from '@/api/entities';
import { AlumniStory } from '@/api/entities';
import { HBCUEvent } from '@/api/entities';
import { HBCUScholarship } from '@/api/entities';
import { InvokeLLM } from '@/api/integrations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    GraduationCap, 
    Search, 
    MapPin, 
    Calendar,
    Award,
    Users,
    Star,
    ExternalLink,
    Heart,
    MessageCircle,
    Filter,
    Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function HBCUHub() {
    const [user, setUser] = useState(null);
    const [hbcus, setHBCUs] = useState([]);
    const [alumniStories, setAlumniStories] = useState([]);
    const [events, setEvents] = useState([]);
    const [scholarships, setScholarships] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredHBCUs, setFilteredHBCUs] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [activeTab, setActiveTab] = useState('explore');
    const [selectedHBCU, setSelectedHBCU] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [userData, hbcuData, storiesData, eventsData, scholarshipData] = await Promise.all([
                User.me().catch(() => null),
                HBCU.list('-is_featured', 50),
                AlumniStory.filter({ status: 'Published', is_featured: true }, '-created_date', 6),
                HBCUEvent.filter({ is_featured: true }, 'start_date', 8),
                HBCUScholarship.filter({ is_featured: true }, 'deadline', 10)
            ]);

            setUser(userData);
            setHBCUs(hbcuData);
            setFilteredHBCUs(hbcuData.slice(0, 12));
            setAlumniStories(storiesData);
            setEvents(eventsData);
            setScholarships(scholarshipData);
        } catch (error) {
            console.error('Error loading HBCU data:', error);
        }
    };

    const handleAISearch = async () => {
        if (!searchQuery.trim()) return;
        
        setIsSearching(true);
        try {
            const prompt = `Based on this search query: "${searchQuery}", help find relevant HBCUs from this list: ${JSON.stringify(hbcus.map(h => ({name: h.name, location: h.location_city + ', ' + h.location_state, programs: h.notable_programs})))}. Return up to 10 most relevant matches with brief explanations.`;
            
            const response = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        matches: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    hbcu_name: { type: "string" },
                                    relevance_reason: { type: "string" }
                                }
                            }
                        }
                    }
                }
            });

            const matchedHBCUs = hbcus.filter(hbcu => 
                response.matches?.some(match => 
                    match.hbcu_name.toLowerCase().includes(hbcu.name.toLowerCase()) ||
                    hbcu.name.toLowerCase().includes(match.hbcu_name.toLowerCase())
                )
            );

            setFilteredHBCUs(matchedHBCUs.length > 0 ? matchedHBCUs : hbcus.slice(0, 12));
        } catch (error) {
            console.error('Error with AI search:', error);
            setFilteredHBCUs(hbcus.filter(hbcu => 
                hbcu.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                hbcu.location_city.toLowerCase().includes(searchQuery.toLowerCase()) ||
                hbcu.notable_programs?.some(program => 
                    program.toLowerCase().includes(searchQuery.toLowerCase())
                )
            ));
        }
        setIsSearching(false);
    };

    const HeroSection = () => (
        <div className="relative bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 text-white overflow-hidden">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative z-10 max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                >
                    <h1 className="text-4xl md:text-6xl font-bold">
                        🎓 Celebrate & Connect with HBCUs
                    </h1>
                    <p className="text-xl md:text-2xl max-w-4xl mx-auto">
                        Discover historically black colleges and universities, connect with alumni, 
                        and find opportunities that honor excellence and heritage.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                        <Button 
                            size="lg" 
                            className="bg-white text-orange-600 hover:bg-gray-100 text-lg px-8"
                            onClick={() => setActiveTab('explore')}
                        >
                            <GraduationCap className="w-5 h-5 mr-2" />
                            Explore HBCUs
                        </Button>
                        <Button 
                            size="lg" 
                            variant="outline" 
                            className="border-white text-white hover:bg-white hover:text-orange-600 text-lg px-8"
                            onClick={() => setActiveTab('scholarships')}
                        >
                            <Award className="w-5 h-5 mr-2" />
                            Find Scholarships
                        </Button>
                        <Button 
                            size="lg" 
                            variant="outline" 
                            className="border-white text-white hover:bg-white hover:text-orange-600 text-lg px-8"
                            onClick={() => setActiveTab('stories')}
                        >
                            <Star className="w-5 h-5 mr-2" />
                            Alumni Stories
                        </Button>
                    </div>
                </motion.div>
            </div>
        </div>
    );

    const AISearchSection = () => (
        <Card className="shadow-xl border-0">
            <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-3">
                    🤖 AI-Powered HBCU Finder
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="e.g., 'Affordable HBCUs with STEM and marching band programs'"
                            className="pl-10 text-lg py-6"
                            onKeyPress={(e) => e.key === 'Enter' && handleAISearch()}
                        />
                    </div>
                    <Button 
                        onClick={handleAISearch} 
                        disabled={isSearching}
                        size="lg"
                        className="bg-orange-600 hover:bg-orange-700 px-8"
                    >
                        {isSearching ? 'Searching...' : 'Find HBCUs'}
                    </Button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    {['STEM Programs', 'Affordable', 'Marching Band', 'Greek Life'].map((filter) => (
                        <Button
                            key={filter}
                            variant="outline"
                            onClick={() => setSearchQuery(filter)}
                            className="hover:bg-orange-50 hover:border-orange-300"
                        >
                            {filter}
                        </Button>
                    ))}
                </div>
            </CardContent>
        </Card>
    );

    const HBCUGrid = () => (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
                {filteredHBCUs.map((hbcu, index) => (
                    <motion.div
                        key={hbcu.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="hover:shadow-xl transition-shadow cursor-pointer group">
                            <div 
                                className="aspect-video bg-gradient-to-r from-orange-400 to-red-500 rounded-t-lg relative overflow-hidden"
                                onClick={() => setSelectedHBCU(hbcu)}
                            >
                                {hbcu.banner_image_url ? (
                                    <img src={hbcu.banner_image_url} alt={hbcu.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full">
                                        <GraduationCap className="w-12 h-12 text-white" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
                                <div className="absolute top-4 right-4">
                                    {hbcu.is_featured && <Badge className="bg-yellow-500">Featured</Badge>}
                                </div>
                            </div>
                            <CardContent className="p-6">
                                <h3 className="font-bold text-lg mb-2">{hbcu.name}</h3>
                                <div className="flex items-center gap-2 text-gray-600 mb-3">
                                    <MapPin className="w-4 h-4" />
                                    <span>{hbcu.location_city}, {hbcu.location_state}</span>
                                </div>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {hbcu.notable_programs?.slice(0, 3).map((program, i) => (
                                        <Badge key={i} variant="secondary">{program}</Badge>
                                    ))}
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500">Founded:</span>
                                        <div className="font-semibold">{hbcu.founded_year}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Enrollment:</span>
                                        <div className="font-semibold">{hbcu.enrollment?.toLocaleString()}</div>
                                    </div>
                                </div>
                                <Button className="w-full mt-4" variant="outline">
                                    Learn More
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );

    const AlumniSpotlight = () => (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-3xl font-bold mb-4">🌟 Alumni Spotlight</h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    Celebrating the achievements and stories of HBCU graduates who are making a difference.
                </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {alumniStories.map((story, index) => (
                    <motion.div
                        key={story.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="hover:shadow-lg transition-shadow">
                            <div className="p-6">
                                <div className="flex items-center gap-4 mb-4">
                                    <img 
                                        src={story.photo_url || '/api/placeholder/64/64'} 
                                        alt={story.alumnus_name}
                                        className="w-16 h-16 rounded-full object-cover"
                                    />
                                    <div>
                                        <h3 className="font-bold">{story.alumnus_name}</h3>
                                        <p className="text-sm text-gray-600">{story.current_position}</p>
                                        <p className="text-sm text-orange-600">{story.company}</p>
                                    </div>
                                </div>
                                <h4 className="font-semibold mb-2">{story.story_title}</h4>
                                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                                    {story.story_content}
                                </p>
                                <div className="flex items-center justify-between">
                                    <Badge variant="outline">Class of {story.graduation_year}</Badge>
                                    {story.video_url && (
                                        <Button size="sm" variant="ghost">
                                            <Play className="w-4 h-4 mr-1" />
                                            Watch
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>
        </div>
    );

    const ScholarshipHub = () => (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-3xl font-bold mb-4">💰 HBCU Scholarships & Opportunities</h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    Discover scholarships specifically for HBCU students and aspiring scholars.
                </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
                {scholarships.map((scholarship, index) => (
                    <Card key={scholarship.id} className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h3 className="font-bold text-lg">{scholarship.title}</h3>
                                    <p className="text-gray-600">{scholarship.sponsor}</p>
                                </div>
                                <Badge className="bg-green-100 text-green-800">
                                    ${scholarship.amount_max?.toLocaleString()}
                                </Badge>
                            </div>
                            <p className="text-gray-600 mb-4 line-clamp-2">
                                {scholarship.description}
                            </p>
                            <div className="space-y-2 mb-4">
                                {scholarship.gpa_requirement && (
                                    <div className="text-sm">
                                        <span className="font-medium">Min GPA:</span> {scholarship.gpa_requirement}
                                    </div>
                                )}
                                <div className="text-sm">
                                    <span className="font-medium">Deadline:</span> {new Date(scholarship.deadline).toLocaleDateString()}
                                </div>
                            </div>
                            <Button className="w-full" asChild>
                                <a href={scholarship.application_url} target="_blank" rel="noopener noreferrer">
                                    Apply Now
                                    <ExternalLink className="w-4 h-4 ml-2" />
                                </a>
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );

    const EventsCalendar = () => (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-3xl font-bold mb-4">📅 HBCU Events & Community</h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    Stay connected with upcoming HBCU events, homecomings, and community gatherings.
                </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {events.map((event, index) => (
                    <Card key={event.id} className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-4">
                            <div className="text-center mb-3">
                                <div className="text-2xl font-bold text-orange-600">
                                    {new Date(event.start_date).getDate()}
                                </div>
                                <div className="text-sm text-gray-600">
                                    {new Date(event.start_date).toLocaleDateString('en-US', { month: 'short' })}
                                </div>
                            </div>
                            <h3 className="font-semibold text-center mb-2">{event.title}</h3>
                            <Badge variant="outline" className="w-full justify-center mb-2">
                                {event.event_type}
                            </Badge>
                            <div className="text-sm text-gray-600 text-center">
                                {event.location}
                            </div>
                            {event.registration_url && (
                                <Button size="sm" className="w-full mt-3" asChild>
                                    <a href={event.registration_url} target="_blank" rel="noopener noreferrer">
                                        Register
                                    </a>
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );

    const CulturalHallOfFame = () => (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-8">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-4">🏛️ Cultural Hall of Fame</h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    Honoring the rich history, Divine 9 culture, and legendary achievements of HBCUs.
                </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <GraduationCap className="w-5 h-5" />
                            HBCU History
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Explore the founding stories and historical significance of HBCUs in American education.
                        </p>
                        <Button variant="outline" className="w-full">Explore Timeline</Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            Divine 9 Culture
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Learn about the National Pan-Hellenic Council and its impact on HBCU campus life.
                        </p>
                        <Button variant="outline" className="w-full">Learn More</Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Star className="w-5 h-5" />
                            Legendary Alumni
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Celebrating icons who graduated from HBCUs and changed the world.
                        </p>
                        <Button variant="outline" className="w-full">View Legends</Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <HeroSection />
            
            <div className="max-w-7xl mx-auto px-4 py-12 space-y-16">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-5 mb-12">
                        <TabsTrigger value="explore">Explore HBCUs</TabsTrigger>
                        <TabsTrigger value="stories">Alumni Stories</TabsTrigger>
                        <TabsTrigger value="scholarships">Scholarships</TabsTrigger>
                        <TabsTrigger value="events">Events</TabsTrigger>
                        <TabsTrigger value="culture">Hall of Fame</TabsTrigger>
                    </TabsList>

                    <TabsContent value="explore">
                        <div className="space-y-8">
                            <AISearchSection />
                            <HBCUGrid />
                        </div>
                    </TabsContent>

                    <TabsContent value="stories">
                        <AlumniSpotlight />
                    </TabsContent>

                    <TabsContent value="scholarships">
                        <ScholarshipHub />
                    </TabsContent>

                    <TabsContent value="events">
                        <EventsCalendar />
                    </TabsContent>

                    <TabsContent value="culture">
                        <CulturalHallOfFame />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}