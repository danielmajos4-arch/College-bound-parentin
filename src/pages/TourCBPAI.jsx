
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from '@/api/entities';
import { VideoPost } from '@/api/entities';
import {
  Sparkles,
  GraduationCap,
  Users,
  Target,
  ArrowRight,
  CheckCircle,
  BookOpen,
  Map,
  Heart,
  Calendar,
  DollarSign,
  Award,
  Briefcase,
  Headphones,
  UserCheck,
  Play,
  ChevronRight,
  Star,
  Home,
  CalendarClock,
  FileText,
  Flag,
  Banknote,
  School,
  Edit
} from 'lucide-react';
import { motion } from 'framer-motion';
import AuthGuard from '../components/auth/AuthGuard'; // Added AuthGuard import

function TourCBPAIContent() { // Renamed the functional component
  const [user, setUser] = useState(null);
  const [video, setVideo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPageData = async () => {
      setIsLoading(true);

      // Fetch user data
      try {
        const userData = await User.me();
        setUser(userData);
      } catch (error) {
        console.error('Error loading user:', error);
      }

      // Fetch video data specific to this page context
      try {
        const videoData = await VideoPost.filter({ page_context: 'tour_cbp_ai' }, '-published_at', 1);
        if (videoData.length > 0) {
          setVideo(videoData[0]);
        }
      } catch (error) {
        console.error('Error loading video:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPageData();
  }, []);

  // Helper function to get YouTube embed URL
  const getEmbedUrl = (url) => {
    if (!url) return null;
    let videoId;
    if (url.includes('youtube.com/watch')) {
      try {
        const urlParams = new URLSearchParams(new URL(url).search);
        videoId = urlParams.get('v');
      } catch (e) {
        console.error("Failed to parse YouTube watch URL:", url, e);
        return null;
      }
    } else if (url.includes('youtu.be')) {
      videoId = url.split('/').pop().split('?')[0];
    }
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0`;
    }
    return url; // Fallback to original URL if not a recognized YouTube format but might be embeddable
  };

  const tourFeatures = [
    {
      icon: Home,
      title: "Premium Members Dashboard",
      description: "Access your main hub for personalized recommendations, progress tracking, and quick actions.",
      link: createPageUrl("Dashboard"),
      color: "from-blue-500 to-sky-500"
    },
    {
      icon: Sparkles,
      title: "Ask Us Anything",
      description: "Get instant, expert answers to all your college prep questions with our 24/7 AI assistant.",
      link: createPageUrl("AskAnything"),
      color: "from-purple-500 to-indigo-500"
    },
    {
      icon: CalendarClock,
      title: "Upcoming Events",
      description: "Join live webinars, Q&As, and workshops with our team of college admissions experts.",
      link: createPageUrl("UpcomingEvents"),
      color: "from-teal-500 to-cyan-500"
    },
    {
      icon: Headphones,
      title: "Strategic Insights",
      description: "Access a library of expert advice through on-demand webinar replays and podcast episodes.",
      link: createPageUrl("StrategicInsights"),
      color: "from-orange-500 to-amber-500"
    },
    {
      icon: Map,
      title: "AI Roadmap Agent",
      description: "Generate a comprehensive, personalized 4-year college prep plan for your student.",
      link: createPageUrl("RoadmapAgent"),
      color: "from-rose-500 to-pink-500"
    },
    {
      icon: BookOpen,
      title: "Middle School Journey Roadmap",
      description: "Build a strong foundation for high school by exploring passions and developing key skills.",
      link: createPageUrl("JourneyMiddleSchoolPassions"),
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: GraduationCap,
      title: "High School Journey Roadmap",
      description: "Navigate course selection, extracurriculars, testing, and building your college list.",
      link: createPageUrl("JourneyHighSchoolCourses"),
      color: "from-blue-500 to-indigo-500"
    },
    {
      icon: Target,
      title: "Admissions Roadmap",
      description: "Master the application process, from writing essays to comparing financial aid offers.",
      link: createPageUrl("JourneyAdmissionsApply"),
      color: "from-red-500 to-orange-500"
    },
    {
      icon: Flag,
      title: "College Success Roadmap",
      description: "Prepare for a successful transition to college life, academically and personally.",
      link: createPageUrl("JourneyTransitionToCollege"),
      color: "from-sky-500 to-cyan-500"
    },
    {
      icon: Banknote,
      title: "Financial Academy",
      description: "A suite of tools to plan, manage, and optimize your college financing strategy.",
      link: createPageUrl("FinancialStrategy"),
      color: "from-emerald-500 to-lime-500"
    },
    {
      icon: DollarSign,
      title: "Financial Strategy",
      description: "Calculate college costs, compare aid packages, and monitor your family's financial health.",
      link: createPageUrl("FinancialStrategy"),
      color: "from-green-600 to-teal-600"
    },
    {
      icon: FileText,
      title: "FAFSA Assistance",
      description: "Get step-by-step guidance, checklists, and FAQs to confidently complete the FAFSA.",
      link: createPageUrl("FAFSAAssistance"),
      color: "from-indigo-500 to-violet-500"
    },
    {
      icon: Award,
      title: "Scholarship Coaching",
      description: "Get one-on-one expert guidance to find and win scholarships.",
      link: "https://cbp.scholarshiphelpnow.com/onboarding",
      external: true,
      color: "from-gold-500 to-yellow-500"
    },
    {
      icon: Target,
      title: "Scholarships AI",
      description: "Use our AI-powered finder to discover scholarships tailored to your student's profile.",
      link: createPageUrl("ScholarshipAIFinder"),
      color: "from-rose-400 to-red-500"
    },
    {
      icon: Briefcase,
      title: "My Toolbox",
      description: "Your personal space for organizing documents, tracking requests, and linking cloud folders.",
      link: createPageUrl("MyToolbox"),
      color: "from-slate-500 to-gray-500"
    }
  ];

  const journeyStages = [
    {
      stage: "Middle School",
      icon: BookOpen,
      description: "Explore passions and prepare for high school success",
      features: ["Passion Discovery", "PSAT Prep", "Foundation Building"]
    },
    {
      stage: "High School",
      icon: GraduationCap,
      description: "Strategic course selection and college preparation",
      features: ["Course Planning", "Extracurriculars", "Test Prep", "College List", "Essays"]
    },
    {
      stage: "Admissions",
      icon: Target,
      description: "Navigate the college application process",
      features: ["Application Strategy", "Decision Making", "Financial Aid Comparison"]
    },
    {
      stage: "College Success",
      icon: ArrowRight,
      description: "Successfully transition to college life",
      features: ["College Preparation", "Academic Success", "Campus Resources"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 pt-8">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
            Tour <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]">CBP AI</span>
          </h1>
        </motion.div>

        {/* Video Tour Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center">
          <Card className="shadow-xl border-0 bg-transparent relative">
            {user?.role === 'admin' && (
              <Link to={createPageUrl('ManageVideos') + '?page=tour_cbp_ai'}>
                <Button
                  variant="outline"
                  className="absolute top-4 right-4 z-10 bg-orange-500 text-white hover:bg-orange-600 border-orange-500 hover:border-orange-600"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Manage Video
                </Button>
              </Link>
            )}
            <CardContent className="p-0">
              <div className="aspect-video w-full bg-gray-200 rounded-lg overflow-hidden shadow-2xl flex items-center justify-center">
                {isLoading ? (
                  <div className="text-gray-600 font-medium">Loading Video...</div>
                ) : video ? (
                  <iframe
                    width="100%"
                    height="100%"
                    src={getEmbedUrl(video.video_url)}
                    title={video.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-gray-400 rounded-full flex items-center justify-center mx-auto">
                      <Play className="w-8 h-8 text-white ml-1" />
                    </div>
                    <p className="text-gray-600 font-medium">
                      Platform Video Tour Coming Soon
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Core Features Section */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Core Features</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore the powerful tools and resources that make CBP AI your complete college preparation platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tourFeatures.map((feature, index) => {
              const cardContent =
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="h-full">
                  <Card className="h-full bg-white/60 backdrop-blur-sm border-gray-200 hover:bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg bg-gradient-to-r ${feature.color} flex-shrink-0`}>
                          {React.createElement(feature.icon, { className: "w-6 h-6 text-white" })}
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1">{feature.title}</CardTitle>
                          <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex justify-end pt-2">
                      <Button variant="ghost" size="sm" className="text-[var(--primary)] hover:text-[var(--primary-light)]">
                        Learn More <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>;

              if (feature.external) {
                return (
                  <a key={index} href={feature.link} target="_blank" rel="noopener noreferrer" className="h-full block">
                    {cardContent}
                  </a>);
              }
              return (
                <Link key={index} to={feature.link} className="h-full block">
                  {cardContent}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Student Journey Section */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your Student's Journey</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">CBP AI guides you through every stage of the college preparation process, from middle school through college success.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {journeyStages.map((stage, index) =>
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}>
                <Card className="h-full text-center shadow-lg hover:shadow-xl transition-all duration-300 border-0">
                  <CardHeader>
                    <div className="flex justify-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] rounded-xl flex items-center justify-center">
                        {React.createElement(stage.icon, { className: "w-6 h-6 text-white" })}
                      </div>
                    </div>
                    <CardTitle className="text-xl">{stage.stage}</CardTitle>
                    <p className="text-sm text-gray-600">{stage.description}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {stage.features.map((feature, idx) =>
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </section>

        {/* Call to Action Section */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center"
        >
          <Card className="bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white border-0 shadow-2xl">
            <CardContent className="p-12">
              <div className="space-y-6">
                <div className="flex justify-center">
                  <Star className="w-16 h-16 text-white/80" />
                </div>
                <h2 className="text-4xl font-bold">Ready to Begin Your Journey?</h2>
                <p className="text-xl opacity-90 max-w-2xl mx-auto">Join thousands of black families who have successfully navigated college preparation with CBP AI's intelligent guidance.</p>
                <div className="flex justify-center">
                  <Link to={createPageUrl("UpgradeToPremium")}>
                    <Button size="lg" className="bg-white text-[var(--primary)] hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
                      Upgrade to Premium
                      <Star className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.section>
      </div>
    </div>
  );
}

export default function TourCBPAI() {
  return (
    <AuthGuard>
      <TourCBPAIContent />
    </AuthGuard>
  );
}
