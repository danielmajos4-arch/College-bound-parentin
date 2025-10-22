
import React, { useState, useEffect } from "react";
import { Template } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Copy, Edit, Mail, PenTool, Calendar } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

export default function Templates() {
    const [templates, setTemplates] = useState([]);
    const [user, setUser] = useState(null);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [customizedContent, setCustomizedContent] = useState("");
    const [templateVariables, setTemplateVariables] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadTemplates();
        loadUser();
    }, []);

    const loadTemplates = async () => {
        const data = await Template.list();
        setTemplates(data);
        setIsLoading(false);
    };

    const loadUser = async () => {
        try {
            const userData = await User.me();
            setUser(userData);
        } catch (error) {
            console.error("Error loading user:", error);
        }
    };

    const templateIcons = {
        email: Mail,
        essay_outline: PenTool,
        application_tracker: Calendar,
        recommendation_request: Mail,
        scholarship_application: FileText,
        college_visit_notes: FileText
    };

    const templateCategories = {
        email: "📧 Email Templates",
        essay_outline: "✍️ Essay Outlines", 
        application_tracker: "📊 Application Trackers",
        recommendation_request: "📝 Recommendation Requests",
        scholarship_application: "💰 Scholarship Applications",
        college_visit_notes: "🏫 College Visit Notes"
    };

    const handleTemplateSelect = (template) => {
        setSelectedTemplate(template);
        setCustomizedContent(template.content);
        
        // Pre-fill variables with user data where possible
        const variables = {};
        template.variables?.forEach(variable => {
            switch(variable) {
                case "STUDENT_NAME":
                    variables[variable] = user?.student_name || "";
                    break;
                case "GRADE_LEVEL":
                    variables[variable] = user?.grade_level || "";
                    break;
                case "MAJOR/FIELD":
                    variables[variable] = user?.interests?.[0] || "";
                    break;
                case "COLLEGE_NAMES":
                    variables[variable] = user?.target_colleges?.join(", ") || "";
                    break;
                default:
                    variables[variable] = "";
            }
        });
        setTemplateVariables(variables);
    };

    const handleVariableChange = (variable, value) => {
        const newVariables = { ...templateVariables, [variable]: value };
        setTemplateVariables(newVariables);
        
        // Update customized content with new variable values
        let updatedContent = selectedTemplate.content;
        Object.entries(newVariables).forEach(([key, val]) => {
            updatedContent = updatedContent.replace(new RegExp(`\\[${key}\\]`, 'g'), val);
        });
        setCustomizedContent(updatedContent);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(customizedContent);
        // Could add a toast notification here
    };

    const groupedTemplates = templates.reduce((groups, template) => {
        const category = template.template_type;
        if (!groups[category]) {
            groups[category] = [];
        }
        groups[category].push(template);
        return groups;
    }, {});

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">📄 Communication Templates</h1>
                    <p className="text-gray-600">Professional templates for emails, essays, and applications</p>
                </div>
            </div>

            <Tabs defaultValue="browse" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger 
                        value="browse"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        Browse Templates
                    </TabsTrigger>
                    <TabsTrigger 
                        value="customize"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        Customize & Use
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="browse" className="space-y-6">
                    {Object.entries(groupedTemplates).map(([category, categoryTemplates]) => {
                        const categoryName = templateCategories[category] || category;
                        
                        return (
                            <Card key={category} className="border-0 shadow-lg">
                                <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50">
                                    <CardTitle className="text-lg">{categoryName}</CardTitle>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {categoryTemplates.map((template) => {
                                            const IconComponent = templateIcons[template.template_type] || FileText;
                                            
                                            return (
                                                <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow border border-gray-200">
                                                    <CardContent className="p-4">
                                                        <div className="flex items-start gap-3">
                                                            <div className="p-2 bg-blue-100 rounded-lg">
                                                                <IconComponent className="w-4 h-4 text-blue-600" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <h3 className="font-semibold text-gray-900 mb-1">{template.title}</h3>
                                                                <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => handleTemplateSelect(template)}
                                                                    className="bg-blue-600 hover:bg-blue-700"
                                                                >
                                                                    Use Template
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </TabsContent>

                <TabsContent value="customize" className="space-y-6">
                    {!selectedTemplate ? (
                        <Card className="border-0 shadow-lg">
                            <CardContent className="p-8 text-center">
                                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Template Selected</h3>
                                <p className="text-gray-600">Choose a template from the Browse tab to customize it</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Variables Panel */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader>
                                    <CardTitle>✏️ Customize Your Template</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="mb-4">
                                        <h3 className="font-semibold text-gray-900 mb-2">{selectedTemplate.title}</h3>
                                        <p className="text-sm text-gray-600">{selectedTemplate.description}</p>
                                    </div>
                                    
                                    {selectedTemplate.variables?.map((variable) => (
                                        <div key={variable} className="space-y-2">
                                            <Label htmlFor={variable}>{variable.replace(/_/g, ' ')}</Label>
                                            <Input
                                                id={variable}
                                                value={templateVariables[variable] || ""}
                                                onChange={(e) => handleVariableChange(variable, e.target.value)}
                                                placeholder={`Enter ${variable.toLowerCase().replace(/_/g, ' ')}`}
                                            />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Preview Panel */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>👁️ Preview</CardTitle>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={copyToClipboard}
                                    >
                                        <Copy className="w-4 h-4 mr-2" />
                                        Copy
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    <Textarea
                                        value={customizedContent}
                                        onChange={(e) => setCustomizedContent(e.target.value)}
                                        className="min-h-96 font-mono text-sm"
                                        placeholder="Your customized template will appear here..."
                                    />
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
