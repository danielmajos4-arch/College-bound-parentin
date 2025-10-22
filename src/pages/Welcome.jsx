import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { VideoPost } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Sparkles,
  GraduationCap,
  ArrowRight,
  Calendar,
  Edit
} from 'lucide-react';
import { motion } from 'framer-motion';
import AuthGuard from '../components/auth/AuthGuard';

function WelcomeContent() {
  const [user, setUser] = useState(null);
  const [welcomeVideo, setWelcomeVideo] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await User.me();
        setUser(userData);
      } catch (error) {
        console.error('Error loading user:', error);
      }

      try {
        const videoData = await VideoPost.filter({ page_context: 'welcome' }, '-published_at', 1);
        if (videoData.length > 0) {
          setWelcomeVideo(videoData[0]);
        }
      } catch (error) {
        console.error('Error loading welcome video:', error);
      }
    };
    fetchData();
  }, []);

  const getEmbedUrl = (url) => {
    if (!url) return null;
    let videoId;
    let finalUrl;

    if (url.includes('youtube.com/watch')) {
      try {
        const urlObj = new URL(url);
        videoId = urlObj.searchParams.get('v');
        finalUrl = `https://www.youtube.com/embed/${videoId}`;
      } catch (e) {
        console.error("Invalid YouTube watch URL:", url, e);
        return null;
      }
    } else if (url.includes('youtu.be')) {
      videoId = url.split('/').pop().split('?')[0];
      finalUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtube.com/embed')) {
      finalUrl = url.split('?')[0];
    } else if (url.includes('vimeo.com')) {
      const videoIdMatch = url.match(/(?:vimeo\.com\/)(\d+)/);
      if (videoIdMatch && videoIdMatch[1]) {
        finalUrl = `https://player.vimeo.com/video/${videoIdMatch[1]}`;
      } else {
        console.error("Invalid Vimeo URL:", url);
        return null;
      }
    } else {
      return url;
    }

    const params = new URLSearchParams();
    params.set('rel', '0');

    const paramString = params.toString();
    return paramString ? `${finalUrl}?${paramString}` : finalUrl;
  };

  const quickStartSteps = [
    {
      icon: GraduationCap,
      title: "Explore the 9 Pillars",
      description: "Master the essential areas of college preparation with our structured approach.",
      link: createPageUrl("Pillars"),
      color: "bg-green-100 text-green-600",
      ctaText: "Explore"
    },
    {
      icon: Sparkles,
      title: "Tour CBP AI",
      description: "Discover the key features and tools that will power your college journey.",
      link: createPageUrl("TourCBPAI"),
      color: "bg-blue-100 text-blue-600",
      ctaText: "Tour"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 pt-8">
            Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">CBP AI</span>
          </h1>
        </motion.div>

        {/* Welcome Video Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="shadow-xl border-0 bg-transparent relative">
            {user?.role === 'admin' && (
              <Link to={createPageUrl('ManageVideos') + '?page=welcome'}>
                <Button variant="outline" className="absolute top-4 right-4 z-10 bg-orange-500 text-white hover:bg-orange-600 border-orange-500 hover:border-orange-600">
                  <Edit className="w-4 h-4 mr-2" />
                  Manage Video
                </Button>
              </Link>
            )}
            <CardContent className="p-0">
              <div className="aspect-video w-full bg-black rounded-lg overflow-hidden shadow-2xl">
                <iframe
                  width="100%"
                  height="100%"
                  src={getEmbedUrl(welcomeVideo?.video_url) || "https://www.youtube.com/embed/FigzU1RrRUI"}
                  title="Welcome to CBP AI"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Start Guide */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="shadow-xl border-0">
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-2xl font-bold text-gray-900">
                Quick Start Guide
              </CardTitle>
              <p className="text-gray-600">
                Get the most out of CBP AI with these essential first steps
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {quickStartSteps.map((step, index) => {
                  const stepContent = (
                    <div className="p-6 rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer group h-full flex flex-col">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${step.color} group-hover:scale-110 transition-transform`}>
                          <step.icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                            {step.title}
                          </h3>
                          <p className="text-gray-600 text-sm leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex-grow"></div>
                      <div className="flex items-center gap-1 text-blue-600 text-sm font-medium mt-3 group-hover:gap-2 transition-all self-start">
                        {step.ctaText}
                        <ArrowRight className="w-3 h-3" />
                      </div>
                    </div>
                  );

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="h-full"
                    >
                      <Link to={step.link} className="h-full block">
                        {stepContent}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Information Session CTA - Now Below Quick Start Guide */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <a href="https://news.collegeboundparenting.com/cbpinformationsession" target="_blank" rel="noopener noreferrer">
            <Card className="text-center p-8 border-2 border-orange-200 shadow-lg hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 cursor-pointer hover:scale-[1.02]">
              <CardContent className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Calendar className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">
                  RSVP for the New Member Onboarding Call
                </h3>
                <p className="text-xl md:text-2xl text-white/95 font-medium leading-relaxed drop-shadow">
                  Every Saturday morning at 9:30 AM ET / 8:30 AM CT
                </p>
                <div className="flex justify-center pt-2">
                  <Button variant="outline" className="bg-white text-orange-600 hover:bg-gray-100 hover:text-orange-700 border-2 border-white font-semibold px-8 py-6 text-lg shadow-xl hover:shadow-2xl transition-all">
                    Register Now
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </a>
        </motion.div>
      </div>
    </div>
  );
}

export default function Welcome() {
  return (
    <AuthGuard>
      <WelcomeContent />
    </AuthGuard>
  );
}