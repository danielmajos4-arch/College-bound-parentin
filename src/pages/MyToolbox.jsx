import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Briefcase, FileArchive, Users, Link as LinkIcon } from 'lucide-react';
import DocumentManager from '../components/toolbox/DocumentManager';
import RecommendationTracker from '../components/toolbox/RecommendationTracker';
import GoogleDriveLinker from '../components/toolbox/GoogleDriveLinker';

export default function MyToolbox() {
    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Toolbox</h1>
                    <p className="text-gray-600">Your personal space for documents, requests, and cloud folders.</p>
                </div>
            </div>

            <Tabs defaultValue="documents" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="documents">
                        <FileArchive className="w-4 h-4 mr-2"/>
                        My Documents
                    </TabsTrigger>
                    <TabsTrigger value="recommendations">
                        <Users className="w-4 h-4 mr-2"/>
                        Recommendation Requests
                    </TabsTrigger>
                    <TabsTrigger value="cloud">
                        <LinkIcon className="w-4 h-4 mr-2"/>
                        Cloud Folders
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="documents" className="mt-6">
                    <DocumentManager />
                </TabsContent>
                <TabsContent value="recommendations" className="mt-6">
                    <RecommendationTracker />
                </TabsContent>
                <TabsContent value="cloud" className="mt-6">
                    <GoogleDriveLinker />
                </TabsContent>
            </Tabs>
        </div>
    );
}