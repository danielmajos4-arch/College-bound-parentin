import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Sample sponsor/partner data - in a real app, this would come from your database
const sampleAds = [
    {
        id: 1,
        title: "Khan Academy",
        subtitle: "Free SAT Prep & Practice Tests",
        description: "Get personalized practice and prep for the SAT with Khan Academy's official partnership with College Board.",
        imageUrl: "https://cdn.kastatic.org/images/khan-logo-dark-background.png",
        ctaText: "Start Free Prep",
        ctaUrl: "https://www.khanacademy.org/sat",
        badgeText: "Official Partner",
        backgroundColor: "from-blue-500 to-teal-500"
    },
    {
        id: 2,
        title: "Scholarships.com",
        subtitle: "Find $19 Billion in Scholarships",
        description: "Access the largest scholarship database with over 3.7 million scholarships worth $19 billion.",
        imageUrl: "https://www.scholarships.com/images/scholarships-logo-white.png",
        ctaText: "Search Now",
        ctaUrl: "https://www.scholarships.com",
        badgeText: "Sponsor",
        backgroundColor: "from-green-500 to-emerald-500"
    },
    {
        id: 3,
        title: "Coursera",
        subtitle: "University Courses & Certificates",
        description: "Earn certificates from top universities and build job-ready skills. Financial aid available.",
        imageUrl: "https://d3njjcbhbojbot.cloudfront.net/api/utilities/v1/imageproxy/https://coursera.s3.amazonaws.com/media/coursera-logo-square.png",
        ctaText: "Explore Courses",
        ctaUrl: "https://www.coursera.org",
        badgeText: "Education Partner",
        backgroundColor: "from-purple-500 to-indigo-500"
    }
];

export default function AdBannerWidget() {
    const [currentAdIndex, setCurrentAdIndex] = useState(0);
    const [isAutoRotating, setIsAutoRotating] = useState(true);

    // Auto-rotate ads every 8 seconds
    useEffect(() => {
        if (!isAutoRotating) return;
        
        const timer = setInterval(() => {
            setCurrentAdIndex((prev) => (prev + 1) % sampleAds.length);
        }, 8000);

        return () => clearInterval(timer);
    }, [isAutoRotating]);

    const nextAd = () => {
        setCurrentAdIndex((prev) => (prev + 1) % sampleAds.length);
        setIsAutoRotating(false);
        // Resume auto-rotation after 10 seconds
        setTimeout(() => setIsAutoRotating(true), 10000);
    };

    const prevAd = () => {
        setCurrentAdIndex((prev) => (prev - 1 + sampleAds.length) % sampleAds.length);
        setIsAutoRotating(false);
        // Resume auto-rotation after 10 seconds
        setTimeout(() => setIsAutoRotating(true), 10000);
    };

    const currentAd = sampleAds[currentAdIndex];

    return (
        <Card className="shadow-brand border-0 rounded-brand-lg overflow-hidden relative">
            <div className={`bg-gradient-to-r ${currentAd.backgroundColor} p-1`}>
                <div className="bg-white rounded-brand">
                    <CardContent className="p-0">
                        <div className="relative">
                            {/* Sponsor Badge */}
                            <div className="absolute top-4 left-4 z-10">
                                <Badge className="bg-white/90 text-gray-800 shadow-sm">
                                    <Star className="w-3 h-3 mr-1" />
                                    {currentAd.badgeText}
                                </Badge>
                            </div>

                            {/* Navigation Arrows */}
                            {sampleAds.length > 1 && (
                                <>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-1/2 left-2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-sm"
                                        onClick={prevAd}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-1/2 right-2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-sm"
                                        onClick={nextAd}
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </>
                            )}

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentAdIndex}
                                    initial={{ opacity: 0, x: 50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50 }}
                                    transition={{ duration: 0.3 }}
                                    className="flex flex-col md:flex-row items-center p-6 gap-6"
                                >
                                    {/* Logo/Image */}
                                    <div className="flex-shrink-0">
                                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-brand bg-gray-100 flex items-center justify-center overflow-hidden">
                                            <img
                                                src={currentAd.imageUrl}
                                                alt={currentAd.title}
                                                className="w-full h-full object-contain"
                                                onError={(e) => {
                                                    e.target.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="%23f3f4f6"/><text x="32" y="32" text-anchor="middle" dy="0.35em" font-family="Arial" font-size="12" fill="%236b7280">${currentAd.title}</text></svg>`;
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 text-center md:text-left">
                                        <h3 className="text-lg font-bold text-gray-900 mb-1">
                                            {currentAd.title}
                                        </h3>
                                        <p className="text-sm font-medium text-gray-700 mb-2">
                                            {currentAd.subtitle}
                                        </p>
                                        <p className="text-xs text-gray-600 mb-4 leading-relaxed">
                                            {currentAd.description}
                                        </p>
                                        
                                        <a 
                                            href={currentAd.ctaUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-block"
                                        >
                                            <Button 
                                                className={`bg-gradient-to-r ${currentAd.backgroundColor} hover:opacity-90 text-white shadow-sm`}
                                                size="sm"
                                            >
                                                {currentAd.ctaText}
                                                <ExternalLink className="w-3 h-3 ml-2" />
                                            </Button>
                                        </a>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            {/* Dot Indicators */}
                            {sampleAds.length > 1 && (
                                <div className="flex justify-center space-x-2 pb-4">
                                    {sampleAds.map((_, index) => (
                                        <button
                                            key={index}
                                            className={`w-2 h-2 rounded-full transition-colors ${
                                                index === currentAdIndex 
                                                    ? 'bg-gray-600' 
                                                    : 'bg-gray-300 hover:bg-gray-400'
                                            }`}
                                            onClick={() => {
                                                setCurrentAdIndex(index);
                                                setIsAutoRotating(false);
                                                setTimeout(() => setIsAutoRotating(true), 10000);
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </div>
            </div>
        </Card>
    );
}