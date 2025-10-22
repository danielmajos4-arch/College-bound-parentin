
import React, { useState, useEffect } from 'react';
import { Webinar } from '@/api/entities';
import { PodcastEpisode } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Headphones, Video, Calendar, Clock, Mic, Plus, GraduationCap, BookOpen, Play, Users, Trash2, Edit, X, School, Award } from 'lucide-react';
import WebinarForm from '../components/strategic-insights/WebinarForm';
import PodcastEpisodeForm from '../components/podcast/PodcastEpisodeForm';
import { Skeleton } from '@/components/ui/skeleton';
import { AudioPlayerProvider, useAudioPlayer } from '../components/podcast/AudioPlayerContext';
import InlineAudioPlayer from '../components/podcast/InlineAudioPlayer';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import VideoPlayerWithEvents from '../components/insights/VideoPlayerWithEvents';
import AuthGuard from '../components/auth/AuthGuard';

const ContentItem = ({ item, type, userRole, onEdit, onDelete }) => {
  // Moved hook to top level to fix conditional call error
  const audioPlayerData = useAudioPlayer();
  const [showInlinePlayer, setShowInlinePlayer] = useState(false);

  if (type === 'podcast') {
    const { playEpisode, activeEpisode, isPlaying } = audioPlayerData;
    const isActive = activeEpisode?.id === item.id;

    return (
      <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                        <div className="flex flex-wrap gap-2 mb-2">
                            {item.tags?.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                            {item.is_featured && <Badge className="bg-orange-500">Featured</Badge>}
                        </div>
                        <h4 className="font-semibold text-lg mb-1">
                            <Link to={createPageUrl("PodcastDetail", { slug: item.slug })} className="hover:text-blue-600 transition-colors">{item.title}</Link>
                        </h4>
                        <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                            <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(item.publish_date).toLocaleDateString()}</span>
                            </div>
                            {item.duration &&
              <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    <span>{item.duration}</span>
                                </div>
              }
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
                    </div>
                    <div className="flex-shrink-0 self-center flex gap-2">
                        <Button variant="outline" onClick={() => playEpisode(item)}>
                            {isActive && isPlaying ? 'Pause' : 'Listen Now'}
                        </Button>
                        {userRole === 'admin' &&
            <>
                                <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
                                    <Edit className="w-4 h-4" />
                                </Button>
                                <Button variant="destructive" size="sm" onClick={() => onDelete(item)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </>
            }
                    </div>
                </div>
                {isActive && <InlineAudioPlayer />}
            </div>);

  }

  // --- Webinar Layout ---
  const dateField = item.webinar_date;
  const itemTypeIcon = <Video className="w-4 h-4" />;

  return (
    <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-50/50 via-white to-teal-50/50">
            <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-6 items-center">
                    {/* Left side: Video Player or Thumbnail */}
                    <div>
                        {showInlinePlayer ?
            <div className="relative">
                                <VideoPlayerWithEvents
                videoUrl={item.video_url}
                referenceSlug={item.slug}
                durationSec={item.video_duration_sec} />

                                <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 z-10 bg-black/50 text-white hover:bg-black/70 h-7 w-7 rounded-full"
                onClick={() => setShowInlinePlayer(false)}
                aria-label="Close video player">

                                    <X className="w-4 h-4" />
                                </Button>
                            </div> :

            <div className="relative group cursor-pointer" onClick={() => setShowInlinePlayer(true)}>
                                <img
                src={item.thumbnail_url || 'https://placehold.co/1280x720/e2e8f0/64748b?text=Content'}
                alt={item.title}
                className="w-full h-auto rounded-lg object-cover aspect-video transition-transform duration-300 group-hover:scale-105" />

                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center rounded-lg">
                                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center group-hover:bg-white transition-colors">
                                        <Play className="w-6 h-6 text-gray-900 ml-1" />
                                    </div>
                                </div>
                            </div>
            }
                    </div>

                    {/* Right side: Content Details */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                             <div className="flex flex-wrap gap-2">
                                {item.tags?.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                                {item.is_featured && <Badge className="bg-orange-500">Featured</Badge>}
                            </div>
                            {userRole === 'admin' &&
              <div className="flex gap-2">
                                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onEdit(item)}>
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => onDelete(item)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
              }
                        </div>
                        <Link to={createPageUrl("InsightDetail", { slug: item.slug })}>
                            <h3 className="text-2xl font-bold mb-2 hover:text-blue-600 transition-colors">{item.title}</h3>
                        </Link>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4" />
                                <span>{new Date(dateField).toLocaleDateString()}</span>
                            </div>
                            {item.duration &&
              <div className="flex items-center gap-1.5">
                                    <Clock className="w-4 h-4" />
                                    <span>{item.duration}</span>
                                </div>
              }
                            <div className="flex items-center gap-1.5">
                                {itemTypeIcon}
                                <span>Webinar</span>
                            </div>
                        </div>
                        <p className="text-gray-700 text-base mb-4">{item.description}</p>
                        {item.speakers && item.speakers.length > 0 &&
            <p className="text-sm text-gray-500">
                                <strong>Speakers:</strong> {item.speakers?.join(', ')}
                            </p>
            }
                    </div>
                </div>
            </CardContent>
        </Card>);

};

export default function StrategicInsights() {
  const [webinars, setWebinars] = useState([]);
  const [podcasts, setPodcasts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [isAddContentOpen, setIsAddContentOpen] = useState(false);
  const [addContentType, setAddContentType] = useState("webinar");
  const [activeTab, setActiveTab] = useState("college-prep-replays");
  const [editingItem, setEditingItem] = useState(null);

  // Define the Get Informed Foundation webinars in the requested order
  const getInformedWebinarsTitles = [
  "Begin with End in Mind",
  "College Requirements & Tracking",
  "College Admissions Timeline",
  "Primary Factors in College Admissions",
  "Secondary Factors in College Admissions",
  "Tertiary Factors in College Admissions"];


  // Helper function to sort items for College Prep Replays (featured first, then by date)
  const sortWithFeaturedFirst = (items, dateField) => {
    return [...items].sort((a, b) => {
      // First, sort by featured status (featured items first)
      if (a.is_featured && !b.is_featured) return -1;
      if (!a.is_featured && b.is_featured) return 1;
      // Then sort by date (newest first)
      return new Date(b[dateField]) - new Date(a[dateField]);
    });
  };

  // Helper function to sort items alphabetically (featured first, then alphabetical by title)
  const sortAlphabetically = (items, dateField) => {
    return [...items].sort((a, b) => {
      // First, sort by featured status (featured items first)
      if (a.is_featured && !b.is_featured) return -1;
      if (!a.is_featured && b.is_featured) return 1;
      // Then sort alphabetically by title
      const titleCompare = a.title.localeCompare(b.title);
      if (titleCompare !== 0) return titleCompare;
      // Fallback to date if titles are identical
      return new Date(b[dateField]) - new Date(a[dateField]);
    });
  };

  // Filter and order Get Informed webinars (featured first, then by specified order for non-featured)
  const foundationWebinars = getInformedWebinarsTitles.
  map((title) => webinars.find((w) => w.title === title)).
  filter(Boolean)
  .sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return 0;
  });

  // Filter and sort College Prep Replays sections (featured first, then by date)
  const parentFoundationWebinars = sortWithFeaturedFirst(
    webinars.filter((w) => w.tags?.includes("Parent Foundation")),
    'webinar_date'
  );

  const familyWisdomWebinars = sortAlphabetically(
    webinars.filter((w) => w.tags?.includes("CBP Journey")),
    'webinar_date'
  );

  const insideHBCUWebinars = sortAlphabetically(
    webinars.filter((w) => w.tags?.includes("Inside HBCU") || w.title === "Howard University Karsh stem scholars program webinar"),
    'webinar_date'
  );

  const prestigiousScholarshipWebinars = sortAlphabetically(
    webinars.filter((w) => w.tags?.includes("Prestigious Scholarship")),
    'webinar_date'
  );

  const seniorYearPrepWebinars = sortWithFeaturedFirst(
    webinars.filter((w) => w.tags?.includes("Senior Year Prep")),
    'webinar_date'
  );

  const collegeSuccessWebinars = sortWithFeaturedFirst(
    webinars.filter((w) => w.tags?.includes("College Success")),
    'webinar_date'
  );

  // Create a set of all categorized webinar IDs for efficient lookup
  const categorizedWebinarIds = new Set([
  ...foundationWebinars.map((w) => w.id),
  ...parentFoundationWebinars.map((w) => w.id),
  ...familyWisdomWebinars.map((w) => w.id),
  ...insideHBCUWebinars.map((w) => w.id),
  ...prestigiousScholarshipWebinars.map((w) => w.id),
  ...seniorYearPrepWebinars.map((w) => w.id),
  ...collegeSuccessWebinars.map((w) => w.id)]
  );

  // The "High School (9th-11th)" are all webinars NOT in the categorized set
  const collegePrep911Webinars = sortWithFeaturedFirst(
    webinars.filter((w) => !categorizedWebinarIds.has(w.id)),
    'webinar_date'
  );

  // Sort podcasts alphabetically (featured first, then alphabetical)
  const insideAdmissionsPodcasts = sortAlphabetically(podcasts, 'publish_date');

  useEffect(() => {
    loadContent();
    loadUser();
  }, []);

  const loadContent = async () => {
    setIsLoading(true);
    try {
      const webinarData = await Webinar.list('-webinar_date');
      const podcastData = await PodcastEpisode.list('-publish_date');
      setWebinars(webinarData);
      setPodcasts(podcastData);
    } catch (error) {
      console.error("Error loading strategic insights:", error);
    }
    setIsLoading(false);
  };

  const loadUser = async () => {
    try {
      const currentUser = await User.me();
      setUserRole(currentUser.role);
    } catch (error) {
      setUserRole(null);
    }
  };

  const handleContentAdded = () => {
    setIsAddContentOpen(false);
    setEditingItem(null);
    loadContent();
  };

  const handleAddOrEdit = async (data) => {
    try {
      if (editingItem) {
        if (addContentType === 'webinar') {
          await Webinar.update(editingItem.id, data);
        } else {
          await PodcastEpisode.update(editingItem.id, data);
        }
      } else {
        if (addContentType === 'webinar') {
          await Webinar.create(data);
        } else {
          await PodcastEpisode.create(data);
        }
      }
      handleContentAdded();
    } catch (error) {
      console.error('Error saving content:', error);
      alert('Failed to save content. Please try again.');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setAddContentType(item.webinar_date ? 'webinar' : 'podcast');
    setIsAddContentOpen(true);
  };

  const handleDelete = async (item) => {
    if (!confirm('Are you sure you want to delete this content? This action cannot be undone.')) {
      return;
    }

    try {
      if (item.webinar_date) {
        await Webinar.delete(item.id);
      } else {
        await PodcastEpisode.delete(item.id);
      }
      loadContent();
    } catch (error) {
      console.error('Error deleting content:', error);
      alert('Failed to delete content. Please try again.');
    }
  };

  // Scroll to section function
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>);

  }

  return (
    <AuthGuard>
      <AudioPlayerProvider>
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                            <Headphones className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Strategic Insights</h1>
                            <p className="text-gray-600">Expert advice through webinars and podcasts</p>
                        </div>
                    </div>

                    {userRole === 'admin' &&
          <Dialog open={isAddContentOpen} onOpenChange={(open) => {
            setIsAddContentOpen(open);
            if (!open) setEditingItem(null);
          }}>
                            <DialogTrigger asChild>
                                <Button className="bg-orange-600 hover:bg-orange-700 text-white">
                                    <Plus className="w-4 h-4 mr-2" />
                                    {editingItem ? 'Edit Content' : 'Add Content'}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>
                                        {editingItem ? `Edit ${addContentType === 'webinar' ? 'Webinar' : 'Podcast Episode'}` : 'Add New Content'}
                                    </DialogTitle>
                                </DialogHeader>
                                <Tabs value={addContentType} onValueChange={setAddContentType} className="w-full">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="webinar" disabled={!!editingItem}>Webinar/Insight</TabsTrigger>
                                        <TabsTrigger value="podcast" disabled={!!editingItem}>Podcast Episode</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="webinar">
                                        <WebinarForm
                    webinar={editingItem && addContentType === 'webinar' ? editingItem : null}
                    onSubmit={handleAddOrEdit}
                    onCancel={() => {
                      setIsAddContentOpen(false);
                      setEditingItem(null);
                    }} />

                                    </TabsContent>
                                    <TabsContent value="podcast">
                                        <PodcastEpisodeForm
                    episode={editingItem && addContentType === 'podcast' ? editingItem : null}
                    onSubmit={handleAddOrEdit}
                    onCancel={() => {
                      setIsAddContentOpen(false);
                      setEditingItem(null);
                    }} />

                                    </TabsContent>
                                </Tabs>
                            </DialogContent>
                        </Dialog>
          }
                </div>

                {/* Top Menu Bar */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList id="main-tabs-list" className="flex flex-wrap h-auto justify-start bg-gray-100 p-1 rounded-xl">
                        <TabsTrigger
              value="college-prep-replays"
              className="flex-1 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg transition-all">

                            <Video className="w-4 h-4" />
                            College Prep Replays
                        </TabsTrigger>
                        <TabsTrigger
              value="inside-admissions"
              className="flex-1 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg transition-all">

                            <Mic className="w-4 h-4" />
                            Inside Admissions
                        </TabsTrigger>
                        <TabsTrigger
              value="inside-hbcus"
              className="flex-1 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg transition-all">

                            <School className="w-4 h-4" />
                            Inside HBCUs
                        </TabsTrigger>
                        <TabsTrigger
              value="prestigious-scholarships"
              className="flex-1 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg transition-all">

                            <Award className="w-4 h-4" />
                            Prestigious Scholarships
                        </TabsTrigger>
                        <TabsTrigger
              value="family-wisdom"
              className="flex-1 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg transition-all">

                            <Users className="w-4 h-4" />
                            Family Wisdom
                        </TabsTrigger>
                    </TabsList>

                    {/* College Prep Replays Tab Content */}
                    <TabsContent value="college-prep-replays" className="mt-6 space-y-6">
                        {/* Sub-navigation for College Prep Replays */}
                        <div id="college-prep-replays-sub-nav" className="bg-white rounded-xl shadow-md p-4 sticky top-0 z-10">
                            <div className="flex flex-wrap gap-2 justify-center">
                                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('foundation-section')}
                    className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300">

                                    Get Informed (Foundation)
                                </Button>
                                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('middle-school-section')}
                    className="hover:bg-green-50 hover:text-green-700 hover:border-green-300">

                                    Middle School
                                </Button>
                                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('high-school-section')}
                    className="hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300">

                                    High School (9th-11th)
                                </Button>
                                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('senior-year-section')}
                    className="hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300">

                                    Senior Year Prep
                                </Button>
                                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('college-success-section')}
                    className="hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300">

                                    College Success
                                </Button>
                            </div>
                        </div>

                        {/* Get Informed - Foundation Section */}
                        {foundationWebinars.length > 0 &&
            <Card className="border-0 shadow-lg" id="foundation-section">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <GraduationCap className="w-5 h-5 text-blue-600" />
                                        Get Informed - (Foundation)
                                    </CardTitle>
                                    <CardDescription>
                                        Essential foundational sessions to build your college preparation knowledge.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {foundationWebinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                )}
                                </CardContent>
                            </Card>
            }

                        {/* Parent Foundation: Middle School */}
                        {parentFoundationWebinars.length > 0 &&
            <Card className="border-0 shadow-lg mt-6" id="middle-school-section">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                                                <BookOpen className="w-5 h-5 text-green-600" />
                                                Middle School
                                            </CardTitle>
                                            <CardDescription>
                                                Guidance for parents of younger students on laying the groundwork for success.
                                            </CardDescription>
                                        </div>
                                        <Button
                      variant="outline"
                      size="sm"
                      onClick={() => scrollToSection('college-prep-replays-sub-nav')}
                      className="flex items-center gap-2 hover:bg-gray-100">
                                            ↑ Back to Top
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {parentFoundationWebinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                )}
                                </CardContent>
                            </Card>
            }

                        {/* High School (9th - 11th) */}
                        {collegePrep911Webinars.length > 0 &&
            <Card className="border-0 shadow-lg mt-6" id="high-school-section">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                                                <School className="w-5 h-5 text-purple-600" />
                                                High School (9th - 11th)
                                            </CardTitle>
                                            <CardDescription>
                                                Targeted advice and strategies for freshmen through juniors navigating high school.
                                            </CardDescription>
                                        </div>
                                        <Button
                      variant="outline"
                      size="sm"
                      onClick={() => scrollToSection('college-prep-replays-sub-nav')}
                      className="flex items-center gap-2 hover:bg-gray-100">
                                            ↑ Back to Top
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {collegePrep911Webinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                )}
                                </CardContent>
                            </Card>
            }

                        {/* Senior Year Prep Section */}
                        {seniorYearPrepWebinars.length > 0 &&
            <Card className="border-0 shadow-lg mt-6" id="senior-year-section">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                                                <GraduationCap className="w-5 h-5 text-orange-600" />
                                                Senior Year Prep
                                            </CardTitle>
                                            <CardDescription>
                                                Critical guidance for seniors navigating applications, essays, and final decisions.
                                            </CardDescription>
                                        </div>
                                        <Button
                      variant="outline"
                      size="sm"
                      onClick={() => scrollToSection('college-prep-replays-sub-nav')}
                      className="flex items-center gap-2 hover:bg-gray-100">
                                            ↑ Back to Top
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {seniorYearPrepWebinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                )}
                                </CardContent>
                            </Card>
            }

                        {/* College Success Section */}
                        {collegeSuccessWebinars.length > 0 &&
            <Card className="border-0 shadow-lg mt-6" id="college-success-section">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                                                <Award className="w-5 h-5 text-teal-600" />
                                                College Success
                                            </CardTitle>
                                            <CardDescription>
                                                Strategies for thriving in college - academics, career prep, and campus life.
                                            </CardDescription>
                                        </div>
                                        <Button
                      variant="outline"
                      size="sm"
                      onClick={() => scrollToSection('college-prep-replays-sub-nav')}
                      className="flex items-center gap-2 hover:bg-gray-100">
                                            ↑ Back to Top
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {collegeSuccessWebinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                )}
                                </CardContent>
                            </Card>
            }

                        {/* Show message if no webinars at all */}
                        {webinars.length === 0 &&
            <Card className="border-0 shadow-lg">
                                <CardContent className="p-8 text-center">
                                    <p className="text-gray-500">No session replays available yet.</p>
                                </CardContent>
                            </Card>
            }
                    </TabsContent>

                    {/* Inside Admissions Tab Content */}
                    <TabsContent value="inside-admissions" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Mic className="w-5 h-5 text-purple-600" />
                                    Inside Admissions Podcast
                                </CardTitle>
                                <CardDescription>
                                    Listen to insights from admissions officers at top colleges and universities.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {insideAdmissionsPodcasts.length > 0 ? insideAdmissionsPodcasts.map((podcast) =>
                <ContentItem
                  key={podcast.id}
                  item={podcast}
                  type="podcast"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                ) :
                <p className="text-center text-gray-500 py-8">No podcast episodes available yet.</p>
                }
                            </CardContent>
                        </Card>
                    </TabsContent>
                    
                    {/* Inside HBCUs Tab Content */}
                    <TabsContent value="inside-hbcus" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <School className="w-5 h-5 text-indigo-600" />
                                            Inside HBCUs
                                        </CardTitle>
                                        <CardDescription>
                                            Explore the vibrant culture, history, and opportunities at Historically Black Colleges and Universities.
                                        </CardDescription>
                                    </div>
                                    <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('main-tabs-list')}
                    className="flex items-center gap-2 hover:bg-gray-100">
                                        ↑ Back to Top
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {insideHBCUWebinars.length > 0 ?
                insideHBCUWebinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                ) :

                <p className="text-center text-gray-500 py-8">No 'Inside HBCUs' replays available yet.</p>
                }
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Prestigious Scholarships Tab Content */}
                    <TabsContent value="prestigious-scholarships" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <Award className="w-5 h-5 text-amber-600" />
                                            Prestigious Scholarships
                                        </CardTitle>
                                        <CardDescription>
                                            Learn strategies and tips for winning competitive and prestigious scholarships.
                                        </CardDescription>
                                    </div>
                                    <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('main-tabs-list')}
                    className="flex items-center gap-2 hover:bg-gray-100">
                                        ↑ Back to Top
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {prestigiousScholarshipWebinars.length > 0 ?
                prestigiousScholarshipWebinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                ) :

                <p className="text-center text-gray-500 py-8">No 'Prestigious Scholarships' replays available yet.</p>
                }
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Family Wisdom Tab Content (formerly CBP Journey) */}
                    <TabsContent value="family-wisdom" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <Users className="w-5 h-5 text-orange-600" />
                                            Family Wisdom
                                        </CardTitle>
                                        <CardDescription>
                                            Hear directly from parents who have successfully navigated the college-bound journey.
                                        </CardDescription>
                                    </div>
                                    <Button
                    variant="outline"
                    size="sm"
                    onClick={() => scrollToSection('main-tabs-list')}
                    className="flex items-center gap-2 hover:bg-gray-100">
                                        ↑ Back to Top
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {familyWisdomWebinars.length > 0 ?
                familyWisdomWebinars.map((webinar) =>
                <ContentItem
                  key={webinar.id}
                  item={webinar}
                  type="webinar"
                  userRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete} />

                ) :

                <p className="text-center text-gray-500 py-8">No family wisdom replays available yet.</p>
                }
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AudioPlayerProvider>
    </AuthGuard>
  );
}
