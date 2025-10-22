
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Linkedin, Heart, ExternalLink, Plus, Edit, Trash2, Save, Upload, Link as LinkIcon, Loader2, Image, Briefcase, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { CBPTeamMember } from '@/api/entities';
import { User } from '@/api/entities';
import { UploadFile } from '@/api/integrations';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

const categoryStyles = {
  "CBP Mom": {
    icon: Heart,
    iconBg: "bg-pink-500",
    buttonBg: "bg-pink-500 hover:bg-pink-600",
    titleColor: "text-pink-600",
    gradient: "from-pink-500 to-purple-500"
  },
  "College Prep Expert": {
    icon: Award,
    iconBg: "bg-blue-500",
    buttonBg: "bg-blue-600 hover:bg-blue-700",
    titleColor: "text-blue-600",
    gradient: "from-blue-500 to-indigo-500"
  },
  "Partner": {
    icon: Briefcase,
    iconBg: "bg-green-500",
    buttonBg: "bg-green-600 hover:bg-green-700",
    titleColor: "text-green-600",
    gradient: "from-green-500 to-teal-500"
  },
  "Scholarship Coach": {
    icon: Award,
    iconBg: "bg-purple-500",
    buttonBg: "bg-purple-500 hover:bg-purple-600",
    titleColor: "text-purple-600",
    gradient: "from-purple-500 to-indigo-500"
  },
  "Financial Coach": {
    icon: Briefcase,
    iconBg: "bg-teal-500",
    buttonBg: "bg-teal-500 hover:bg-teal-600",
    titleColor: "text-teal-600",
    gradient: "from-teal-500 to-cyan-500"
  },
  "Test Prep Coach": {
    icon: Award,
    iconBg: "bg-orange-500",
    buttonBg: "bg-orange-500 hover:bg-orange-600",
    titleColor: "text-orange-600",
    gradient: "from-orange-500 to-red-500"
  }
};

export default function MeetCBPTeam() {
  const [allMembers, setAllMembers] = useState([]);
  const [cbpMoms, setCbpMoms] = useState([]);
  const [cbpExperts, setCbpExperts] = useState([]);
  const [cbpPartners, setCbpPartners] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [imageUploadMethod, setImageUploadMethod] = useState('url');
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    bio: '',
    image: '',
    linkedin: '',
    connection_type: 'linkedin', // Added new field
    order: 0,
    team_category: 'CBP Mom',
    is_featured: false,
    status: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [membersData, userData] = await Promise.all([
      CBPTeamMember.filter({ status: 'active' }, 'order'),
      User.me().catch(() => null) // Handle user.me() potentially failing if not logged in
      ]);

      const membersWithCategory = membersData.map((m) => ({
        ...m,
        team_category: m.team_category || 'CBP Mom' // Default category for existing members without one
      }));

      setAllMembers(membersWithCategory);
      setCbpMoms(membersWithCategory.filter((m) => m.team_category === 'CBP Mom'));
      setCbpExperts(membersWithCategory.filter((m) => m.team_category === 'College Prep Expert' || m.team_category === 'Scholarship Coach' || m.team_category === 'Financial Coach' || m.team_category === 'Test Prep Coach')); // Filter for all expert-like roles
      setCbpPartners(membersWithCategory.filter((m) => m.team_category === 'Partner'));
      setUser(userData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setIsLoading(false);
  };

  const handleOpenForm = (member = null) => {
    if (member) {
      setEditingMember(member);
      setFormData({
        ...member,
        connection_type: member.connection_type || 'linkedin' // Default for existing members
      });
    } else {
      setEditingMember(null);
      const nextOrder = allMembers.length > 0 ? Math.max(...allMembers.map((m) => m.order)) + 1 : 0;
      setFormData({
        name: '',
        title: '',
        bio: '',
        image: '',
        linkedin: '',
        connection_type: 'linkedin', // Set default for new members
        order: nextOrder,
        team_category: 'CBP Mom',
        is_featured: false,
        status: 'active'
      });
    }
    setIsFormOpen(true);
    setUploadError('');
    setSelectedImageFile(null);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingMember(null);
    setFormData({
      name: '',
      title: '',
      bio: '',
      image: '',
      linkedin: '',
      connection_type: 'linkedin', // Reset connection_type
      order: 0,
      team_category: 'CBP Mom',
      is_featured: false,
      status: 'active'
    });
    setUploadError('');
    setSelectedImageFile(null);
  };

  const handleImageFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      console.log("--- Profile Image Debug ---");
      console.log("File Name:", file.name);
      console.log("File Size (bytes):", file.size);
      const sizeInMB = file.size / (1024 * 1024);
      console.log("File Size (MB):", sizeInMB.toFixed(2));

      // Validate file type
      const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validImageTypes.includes(file.type)) {
        setUploadError('Please select a valid image file (JPEG, PNG, WebP)');
        return;
      }

      // Validate file size (10MB limit for images)
      if (file.size > 10 * 1024 * 1024) {
        setUploadError(`This image file is ${sizeInMB.toFixed(1)}MB, which exceeds our 10MB upload limit.`);
        return;
      }

      setSelectedImageFile(file);
      setUploadError('');
    }
  };

  const handleImageUpload = async () => {
    if (!selectedImageFile) return;

    setIsImageUploading(true);
    setUploadError('');

    try {
      const { file_url } = await UploadFile({ file: selectedImageFile });
      setFormData((prev) => ({ ...prev, image: file_url }));
      setSelectedImageFile(null);
      toast.success('Image uploaded successfully!');
    } catch (error) {
      console.error('Image upload error:', error);
      let errorMessage = 'Failed to upload image. Please try again.';

      if (error.message) {
        if (error.message.includes('413') || error.message.includes('Payload too large')) {
          errorMessage = 'Image file is too large. Please use an image under 10MB.';
        } else if (error.message.includes('Network Error') || error.message.includes('500') || error.message.includes('544') || error.message.includes('Timeout')) {
          errorMessage = 'A server error occurred during upload. This is often temporary. Please try again in a moment.';
        }
      }

      setUploadError(errorMessage);
      toast.error(errorMessage);
    }

    setIsImageUploading(false);
  };

  const handleSave = async () => {
    try {
      if (!formData.name || !formData.title || !formData.bio || !formData.team_category) {
        toast.error('Please fill in all required fields (Name, Title, Bio, Category)');
        return;
      }
      if (!formData.image) {
        toast.error('Please provide a profile image URL or upload an image.');
        return;
      }
      if (!formData.linkedin) { // 'linkedin' field now holds the generic connection URL/Email
        toast.error('Please provide a connection URL or Email.');
        return;
      }

      if (editingMember) {
        await CBPTeamMember.update(editingMember.id, formData);
        toast.success('Team member updated successfully');
      } else {
        await CBPTeamMember.create(formData);
        toast.success('Team member added successfully');
      }

      handleCloseForm();
      loadData();
    } catch (error) {
      console.error('Error saving team member:', error);
      toast.error('Failed to save team member');
    }
  };

  const handleDelete = async (memberId) => {
    if (!confirm('Are you sure you want to delete this team member?')) return;

    try {
      await CBPTeamMember.delete(memberId);
      toast.success('Team member deleted successfully');
      loadData();
    } catch (error) {
      console.error('Error deleting team member:', error);
      toast.error('Failed to delete team member');
    }
  };

  const TeamMemberCard = ({ member, index }) => {
    const styles = categoryStyles[member.team_category] || categoryStyles["CBP Mom"];
    const Icon = styles.icon;

    const getConnectUrl = (member) => {
      const type = member.connection_type || 'linkedin'; // Default to linkedin if not set
      if (type === 'email') {
        return `mailto:${member.linkedin}`;
      }
      return member.linkedin;
    };

    return (
      <motion.div
        key={member.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 * index }}
        className="h-full relative">

        <Card className="h-full bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
          {user?.role === 'admin' &&
          <div className="absolute top-2 right-2 flex gap-1 z-10">
              <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenForm(member)}
              className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm"
              title="Edit team member">

                <Edit className="w-3 h-3" />
              </Button>
              <Button
              size="sm"
              variant="destructive"
              onClick={() => handleDelete(member.id)}
              className="h-8 w-8 p-0 bg-red-500/90 hover:bg-red-600 shadow-sm"
              title="Delete team member">

                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          }
          <CardHeader className="text-center pb-4 flex-grow">
            <div className="relative mx-auto mb-4">
              <img
                src={member.image || 'https://via.placeholder.com/80'}
                alt={member.name}
                className="w-20 h-20 rounded-full object-cover shadow-md mx-auto" />

              <div className={`absolute -bottom-1 -right-1 w-6 h-6 ${styles.iconBg} rounded-full flex items-center justify-center shadow-sm`}>
                <Icon className="w-3 h-3 text-white" />
              </div>
            </div>
            <h3 className="font-bold text-lg text-gray-900">{member.name}</h3>
            <p className={`font-medium text-sm ${styles.titleColor}`}>{member.title}</p>
            <div className="flex-grow mt-2">
              <p className="text-gray-600 text-sm leading-relaxed">{member.bio}</p>
            </div>
          </CardHeader>
          <CardContent className="pt-0 pb-4 mt-auto">
            <a
              href={getConnectUrl(member)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full">

              <Button className={`w-full text-white ${styles.buttonBg}`} size="sm">
                <Linkedin className="w-4 h-4 mr-2" /> {/* Keep Linkedin icon as a generic connect icon */}
                Connect
                <ExternalLink className="w-3 h-3 ml-2" />
              </Button>
            </a>
          </CardContent>
        </Card>
      </motion.div>);

  };

  const Section = ({ title, members, gradient }) => {
    if (members.length === 0 && user?.role !== 'admin') {
      return null; // Don't render section if no members and not admin
    }
    return (
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6">
    
            <div className="flex justify-center">
                <div className={`h-1 w-24 rounded-full bg-gradient-to-r ${gradient}`}></div>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">{title}</h2>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {members.map((member, index) => <TeamMemberCard key={member.id} member={member} index={index} />)}
        </motion.div>
      </div>);

  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4 md:p-8">
                <div className="max-w-7xl mx-auto space-y-8">
                    <div className="text-center space-y-6">
                        <div className="animate-pulse">
                            <div className="h-16 w-16 bg-gray-200 rounded-2xl mx-auto mb-6"></div>
                            <div className="h-12 bg-gray-200 rounded w-1/2 mx-auto mb-4"></div>
                            <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto"></div>
                        </div>
                    </div>
                </div>
            </div>);

  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6">

          <div className="flex justify-center items-center gap-4 h-16">
              {user?.role === 'admin' &&
            <Button onClick={() => handleOpenForm()} className="bg-pink-500 hover:bg-pink-600">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Team Member
                  </Button>
            }
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
            Meet the <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">CBP Team</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">Our incredible team of college prep experts and experienced moms  who understand your journey because they've walked it themselves.

          </p>
        </motion.div>

        {/* CBP College Prep Experts Section */}
        <Section title="CBP College Prep Experts" members={cbpExperts} gradient={categoryStyles["College Prep Expert"].gradient} />

        {/* CBP Moms Section */}
        <Section title="CBP Moms" members={cbpMoms} gradient={categoryStyles["CBP Mom"].gradient} />
        
        {/* CBP Partners Section */}
        <Section title="CBP Partners" members={cbpPartners} gradient={categoryStyles["Partner"].gradient} />

        {/* Call to Action (optional, can be removed or kept) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center">

          <Card className="bg-gradient-to-r from-pink-500 to-purple-500 text-white border-0 shadow-xl max-w-2xl mx-auto">
            <CardContent className="p-8">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-90" />
              <h2 className="text-2xl font-bold mb-4">Ready to Join Our Community?</h2>
              <p className="text-lg opacity-90 mb-6">
                Connect with our team and thousands of other families on the same journey in The Village.
              </p>
              <Button
                className="bg-white text-pink-600 hover:bg-gray-100 px-6 py-3"
                size="lg">

                Join The Village
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Admin Form Dialog */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="max-w-4xl bg-white text-black max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-gray-900">
                {editingMember ? 'Edit Team Member' : 'Add New Team Member'}
              </DialogTitle>
            </DialogHeader>

            {uploadError &&
            <Alert className="mb-6" variant="destructive">
                <AlertDescription>{uploadError}</AlertDescription>
              </Alert>
            }

            <div className="space-y-6 py-4 bg-white">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="text-gray-900">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Full name"
                    className="bg-white border-gray-300 text-gray-900 mt-1" />

                </div>
                <div>
                  <Label htmlFor="title" className="text-gray-900">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Job title"
                    className="bg-white border-gray-300 text-gray-900 mt-1" />

                </div>
              </div>

                <div>
                    <Label htmlFor="category" className="text-gray-900">Category *</Label>
                    <Select value={formData.team_category} onValueChange={(value) => setFormData((prev) => ({ ...prev, team_category: value }))}>
                        <SelectTrigger className="w-full mt-1 bg-white border-gray-300 text-gray-900">
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="CBP Mom">CBP Mom</SelectItem>
                            <SelectItem value="College Prep Expert">College Prep Expert</SelectItem>
                            <SelectItem value="Partner">Partner</SelectItem>
                            <SelectItem value="Scholarship Coach">Scholarship Coach</SelectItem>
                            <SelectItem value="Financial Coach">Financial Coach</SelectItem>
                            <SelectItem value="Test Prep Coach">Test Prep Coach</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

              <div>
                <Label htmlFor="bio" className="text-gray-900">Bio *</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                  placeholder="Brief biography"
                  rows={3}
                  className="bg-white border-gray-300 text-gray-900 mt-1" />

              </div>

              {/* Profile Image Upload Section */}
              <div className="space-y-4">
                                <Label className="text-gray-900">Profile Image *</Label>
                                <Tabs value={imageUploadMethod} onValueChange={setImageUploadMethod}>
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="url" className="flex items-center gap-2">
                                            <LinkIcon className="w-4 h-4" />
                                            Image URL
                                        </TabsTrigger>
                                        <TabsTrigger value="upload" className="flex items-center gap-2">
                                            <Upload className="w-4 h-4" />
                                            Upload Image
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="url" className="space-y-2">
                                        <Input
                      value={formData.image}
                      onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                      placeholder="https://example.com/profile-image.jpg"
                      className="bg-white border-gray-300 text-gray-900" />

                                        <p className="text-sm text-gray-500">
                                            Direct link to profile image (JPG, PNG, WebP)
                                        </p>
                                    </TabsContent>

                                    <TabsContent value="upload" className="space-y-4">
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                            <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileSelect}
                        className="hidden"
                        id="image-upload"
                        disabled={isImageUploading} />

                                            <label htmlFor="image-upload" className="cursor-pointer">
                                                <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                <p className="text-lg font-medium text-gray-900 mb-2">
                                                    Click to select profile image
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Supports JPEG, PNG, WebP (max 10MB)
                                                </p>
                                            </label>
                                        </div>

                                        {selectedImageFile &&
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                        <Image className="w-5 h-5 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{selectedImageFile.name}</p>
                                                        <p className="text-sm text-gray-500">
                                                            {(selectedImageFile.size / (1024 * 1024)).toFixed(1)} MB
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button
                        type="button"
                        onClick={handleImageUpload}
                        disabled={isImageUploading}
                        className="bg-blue-600 hover:bg-blue-700">

                                                    {isImageUploading ?
                        <>
                                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                            Uploading...
                                                        </> :

                        'Upload Image'
                        }
                                                </Button>
                                            </div>
                    }

                                        {formData.image && imageUploadMethod === 'upload' &&
                    <div className="p-3 bg-green-50 rounded-lg">
                                                <p className="text-sm text-green-800">
                                                    ✅ Image uploaded successfully
                                                </p>
                                            </div>
                    }
                                    </TabsContent>
                                </Tabs>
                            </div>

              <div className="space-y-4">
                <Label htmlFor="connection_type" className="text-gray-900">Connection Type</Label>
                <Select value={formData.connection_type} onValueChange={(value) => setFormData((prev) => ({ ...prev, connection_type: value }))}>
                  <SelectTrigger className="w-full bg-white border-gray-300 text-gray-900">
                    <SelectValue placeholder="Select connection type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="linkedin">LinkedIn</SelectItem>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>

                <Label htmlFor="linkedin" className="text-gray-900">Connect URL *</Label>
                <Input
                  id="linkedin"
                  value={formData.linkedin}
                  onChange={(e) => setFormData((prev) => ({ ...prev, linkedin: e.target.value }))}
                  placeholder={
                    formData.connection_type === 'linkedin' ? 'https://linkedin.com/in/username' :
                    formData.connection_type === 'website' ? 'https://example.com' :
                    'email@example.com'
                  }
                  className="bg-white border-gray-300 text-gray-900 mt-1" />

              </div>

              <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="order" className="text-gray-900">Display Order</Label>
                                    <Input
                    id="order"
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData((prev) => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    className="bg-white border-gray-300 text-gray-900 mt-1" />

                                </div>
                                <div className="flex items-center space-x-2 mt-6">
                                    <Switch
                    id="is_featured"
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_featured: checked }))} />

                                    <Label htmlFor="is_featured" className="text-gray-900">Featured Member</Label>
                                </div>
                            </div>

              <div className="flex justify-end gap-3 pt-4">
                                <Button variant="outline" onClick={handleCloseForm} className="bg-white text-gray-900 border-gray-300 hover:bg-gray-50">
                                    Cancel
                                </Button>
                                <Button onClick={handleSave} disabled={isImageUploading} className="bg-pink-600 hover:bg-pink-700 text-white">
                                    <Save className="w-4 h-4 mr-2" />
                                    {editingMember ? 'Update' : 'Add'} Member
                                </Button>
                            </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>);

}
