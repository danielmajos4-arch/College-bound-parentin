
import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, Heart, Briefcase, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import AuthGuard from '../components/auth/AuthGuard'; // Added import

const ActionCard = ({ icon, title, description, href, color }) => (
    <Link to={href} className="block group">
        <Card className="h-full shadow-lg border-0 rounded-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 transform">
            <CardContent className="p-6 text-center">
                <div className={`mb-4 w-16 h-16 rounded-full flex items-center justify-center bg-gradient-to-br ${color} mx-auto shadow-lg`}>
                    {React.cloneElement(icon, { className: "w-8 h-8 text-white" })}
                </div>
                <h3 className="font-bold text-gray-900 text-xl mb-2">{title}</h3>
                <p className="text-sm text-gray-600 mb-4">{description}</p>
                <div className="flex items-center justify-center text-sm font-semibold text-blue-600 group-hover:text-blue-800 transition-colors">
                    View Members <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                </div>
            </CardContent>
        </Card>
    </Link>
);

// Extracted the core content into a new component
function CommunityPageContent() {
    const communityLinks = [
        {
            title: "College Prep Experts",
            description: "Meet our dedicated team of coaches and specialists.",
            icon: <Award />,
            href: createPageUrl("CBPCollegeExpertsPage"),
            color: "from-blue-500 to-indigo-600"
        },
        {
            title: "CBP Mom Team",
            description: "Connect with experienced moms who have walked this journey.",
            icon: <Heart />,
            href: createPageUrl("CBPMomsPage"),
            color: "from-pink-500 to-purple-600"
        },
        {
            title: "Community Partners",
            description: "Explore our network of trusted partner organizations.",
            icon: <Briefcase />,
            href: createPageUrl("CommunityPartnersPage"),
            color: "from-green-500 to-teal-600"
        },
        {
            title: "The Village",
            description: "Connect with all fellow parents and students in the community.",
            icon: <Users />,
            href: createPageUrl("TheVillageDirectory"),
            color: "from-purple-500 to-indigo-600"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto">
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center py-12 md:py-20"
                >
                    <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900">
                        Welcome to the Village
                    </h1>
                    <p className="mt-4 text-lg md:text-xl text-gray-600 italic max-w-2xl mx-auto">
                        "If you want to go fast, go alone. If you want to go far, go together."
                    </p>
                    <p className="mt-2 text-md text-gray-500">— African Proverb</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-12">
                    {communityLinks.map((link, index) => (
                         <motion.div
                            key={link.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                        >
                            <ActionCard {...link} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Wrapped the content with AuthGuard
export default function CommunityPage() {
    return (
        <AuthGuard>
            <CommunityPageContent />
        </AuthGuard>
    );
}
