import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, ExternalLink, Search, Filter, Video, FileText, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SAMPLE_RESOURCES = [
    {
        type: 'webinar',
        title: 'Supporting Your College Student Through Finals Stress',
        description: 'Learn how to provide emotional support during high-stress periods without overstepping boundaries.',
        url: '#',
        tags: ['wellness', 'finals', 'stress', 'boundaries']
    },
    {
        type: 'article',
        title: 'Financial Aid Renewal: A Parent\'s Checklist',
        description: 'Essential deadlines and documents to ensure your student\'s financial aid continues.',
        url: '#',
        tags: ['financial', 'aid', 'renewal', 'deadlines']
    },
    {
        type: 'toolkit',
        title: 'Conversation Starters for Different Personality Types',
        description: 'Customized approaches for connecting with introverted, extroverted, and sensitive students.',
        url: '#',
        tags: ['communication', 'personality', 'connection']
    },
    {
        type: 'webinar',
        title: 'Understanding Campus Mental Health Resources',
        description: 'Overview of counseling services, peer support, and when to encourage professional help.',
        url: '#',
        tags: ['mental-health', 'counseling', 'resources', 'professional-help']
    },
    {
        type: 'article',
        title: 'When Your Student Changes Their Major',
        description: 'How to respond supportively when academic plans shift, including financial implications.',
        url: '#',
        tags: ['major-change', 'academic', 'support', 'financial']
    },
    {
        type: 'toolkit',
        title: 'Care Package Ideas That Actually Help',
        description: 'Practical and meaningful ways to send support without overwhelming your student.',
        url: '#',
        tags: ['care-package', 'practical', 'support', 'thoughtful']
    }
];

export default function ParentResourcesLibrary({ resources, student }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState('all');
    const [selectedTag, setSelectedTag] = useState('all');

    const availableResources = resources.length > 0 ? resources : SAMPLE_RESOURCES;

    const filteredResources = useMemo(() => {
        return availableResources.filter(resource => {
            const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 resource.description.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = selectedType === 'all' || resource.type === selectedType;
            const matchesTag = selectedTag === 'all' || resource.tags.includes(selectedTag);
            
            return matchesSearch && matchesType && matchesTag;
        });
    }, [availableResources, searchTerm, selectedType, selectedTag]);

    const allTags = useMemo(() => {
        const tags = new Set();
        availableResources.forEach(resource => {
            resource.tags.forEach(tag => tags.add(tag));
        });
        return Array.from(tags).sort();
    }, [availableResources]);

    const getTypeIcon = (type) => {
        switch (type) {
            case 'webinar': return <Video className="w-4 h-4" />;
            case 'article': return <FileText className="w-4 h-4" />;
            case 'toolkit': return <Briefcase className="w-4 h-4" />;
            default: return <BookOpen className="w-4 h-4" />;
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'webinar': return 'bg-blue-100 text-blue-800';
            case 'article': return 'bg-green-100 text-green-800';
            case 'toolkit': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Search and Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5" />
                        Parent Resources Library
                    </CardTitle>
                    <p className="text-gray-600">
                        Curated resources to help you support {student?.first_name || 'your student'} effectively.
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-64">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Search resources..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Select value={selectedType} onValueChange={setSelectedType}>
                            <SelectTrigger className="w-32">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="webinar">Webinars</SelectItem>
                                <SelectItem value="article">Articles</SelectItem>
                                <SelectItem value="toolkit">Toolkits</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={selectedTag} onValueChange={setSelectedTag}>
                            <SelectTrigger className="w-32">
                                <SelectValue placeholder="Topic" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Topics</SelectItem>
                                {allTags.map(tag => (
                                    <SelectItem key={tag} value={tag}>
                                        {tag.replace('-', ' ')}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Resources Grid */}
            <div className="grid md:grid-cols-2 gap-6">
                <AnimatePresence>
                    {filteredResources.map((resource, index) => (
                        <motion.div
                            key={resource.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card className="h-full hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                {getTypeIcon(resource.type)}
                                                <Badge className={getTypeColor(resource.type)}>
                                                    {resource.type}
                                                </Badge>
                                            </div>
                                            <CardTitle className="text-lg leading-tight">
                                                {resource.title}
                                            </CardTitle>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-gray-600 mb-4">
                                        {resource.description}
                                    </p>
                                    <div className="flex flex-wrap gap-1 mb-4">
                                        {resource.tags.map(tag => (
                                            <Badge key={tag} variant="outline" className="text-xs">
                                                {tag.replace('-', ' ')}
                                            </Badge>
                                        ))}
                                    </div>
                                    <Button 
                                        asChild 
                                        className="w-full"
                                        variant="outline"
                                    >
                                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="w-4 h-4 mr-2" />
                                            View Resource
                                        </a>
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {filteredResources.length === 0 && (
                <Card className="text-center py-12">
                    <CardContent>
                        <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Resources Found</h3>
                        <p className="text-gray-600">
                            Try adjusting your search terms or filters to find relevant resources.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}