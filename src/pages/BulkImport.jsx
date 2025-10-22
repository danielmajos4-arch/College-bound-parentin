import React, { useState } from 'react';
import { PodcastEpisode } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, FileUp, AlertTriangle } from 'lucide-react';

export default function BulkImport() {
    const [pasteData, setPasteData] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successCount, setSuccessCount] = useState(0);
    const [errorCount, setErrorCount] = useState(0);

    // Pre-populate with extracted data from PDF
    const [showSampleData, setShowSampleData] = useState(false);

    const sampleData = `Adelphi University|https://example.com/adelphi.mp3
Agnes Scott College|https://example.com/agnes-scott.mp3
American University|https://example.com/american-university.mp3
Amherst College|https://example.com/amherst.mp3
Arizona State University|https://example.com/asu.mp3`;

    // Extracted data from PDF with Captivate URLs (these won't work as direct audio)
    const captivateData = `Adelphi University|https://player.captivate.fm/episode/a0bd8cdc-2ffa-4adb-ac3a-653045a602ce
Agnes Scott College|https://player.captivate.fm/episode/2157bfb5-db33-4030-bec3-551fa850af8c
American University|https://player.captivate.fm/episode/96ae932b-9c90-486c-b8ca-aff1fe09c7d1
Amherst College|https://player.captivate.fm/episode/a1eb4490-2e27-4a3d-8c49-1ee7b03ff32f
Arizona State University|https://player.captivate.fm/episode/a869e48c-d9c7-4a77-990e-4cab8df51070
Auburn University|https://player.captivate.fm/episode/8d16f737-02ad-4040-be3a-2f268d63bbd5
Babson College|https://player.captivate.fm/episode/e009af0a-4a40-49ec-b599-4d31763762ff
Bard College|https://player.captivate.fm/episode/8d23449f-2319-4bbc-9b5c-4000a1519c0e
Bates College|https://player.captivate.fm/episode/8aaa2dd1-7f89-4791-aa41-b42e2bc1aa16
Beloit College|https://player.captivate.fm/episode/3d43499b-d186-47f7-8e13-06795c54b7d4
Binghamton University|https://player.captivate.fm/episode/7cc70fa1-6014-4024-943c-af470e5c9dd0
Boston College|https://player.captivate.fm/episode/2f9d1e85-aee3-4e9f-ae0a-1b17d19a8acc
Boston University|https://player.captivate.fm/episode/4c17f8ad-5d26-459b-be1c-8f82b6cfc49e`;

    const handleImport = async () => {
        setIsLoading(true);
        setError(null);
        setSuccessCount(0);
        setErrorCount(0);

        const lines = pasteData.split('\n').filter(line => line.trim() !== '');
        if (lines.length === 0) {
            setError("Please paste some data to import.");
            setIsLoading(false);
            return;
        }

        const episodesToCreate = [];
        const validationErrors = [];

        lines.forEach((line, index) => {
            const parts = line.split('|');
            if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) {
                validationErrors.push(`Line ${index + 1}: Invalid format. Use "Title|URL".`);
                return;
            }
            
            const [title, audio_url] = parts.map(p => p.trim());

            // Check if it's a Captivate player URL (not direct audio)
            if (audio_url.includes('player.captivate.fm')) {
                validationErrors.push(`Line ${index + 1}: "${title}" - This is a Captivate player URL, not a direct audio file. You need the direct MP3 URL.`);
                return;
            }

            if (!audio_url.endsWith('.mp3') && !audio_url.endsWith('.m4a') && !audio_url.endsWith('.wav')) {
                 validationErrors.push(`Line ${index + 1}: URL does not appear to be a direct audio link (.mp3, .m4a, .wav).`);
            }

            episodesToCreate.push({
                title,
                guest_name: "Admissions Officer", // Default value
                description: `College admissions podcast episode featuring ${title}.`,
                publish_date: new Date().toISOString().split('T')[0], // Default to today
                audio_url,
                tags: ["College Admissions", title.split(' ')[0]] // Basic tagging
            });
        });

        if (validationErrors.length > 0) {
            setError(validationErrors.join('\n'));
            setIsLoading(false);
            return;
        }

        let successful = 0;
        let failed = 0;
        
        for (const episode of episodesToCreate) {
            try {
                await PodcastEpisode.create(episode);
                successful++;
            } catch (e) {
                console.error("Failed to create episode:", episode.title, e);
                failed++;
            }
        }
        
        setSuccessCount(successful);
        setErrorCount(failed);
        if (failed > 0) {
            setError(`${failed} episodes could not be created. Check the console for details.`);
        }
        setPasteData('');
        setIsLoading(false);
    };

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <FileUp className="w-6 h-6" />
                        Bulk Import Podcast Episodes
                    </CardTitle>
                    <CardDescription>
                        Import your college admissions podcast episodes with direct audio URLs.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Important: Direct Audio URLs Required</AlertTitle>
                        <AlertDescription>
                            Your PDF contains Captivate.fm player URLs (like https://player.captivate.fm/episode/...), but our inline player needs <strong>direct audio file URLs</strong> (ending in .mp3, .m4a, etc.).
                            <br/><br/>
                            <strong>To get direct audio URLs from Captivate.fm:</strong>
                            <ol className="list-decimal list-inside mt-2 space-y-1">
                                <li>Log into your Captivate.fm dashboard</li>
                                <li>Go to each episode's settings</li>
                                <li>Copy the "Media URL" or "Direct Download" link</li>
                                <li>Use that URL in the format below</li>
                            </ol>
                        </AlertDescription>
                    </Alert>

                    <div className="grid md:grid-cols-2 gap-4">
                        <Card className="p-4">
                            <h4 className="font-semibold text-red-600 mb-2">❌ Won't Work (Player URLs):</h4>
                            <code className="text-xs bg-red-50 p-2 rounded block">
                                Adelphi University|https://player.captivate.fm/episode/a0bd8cdc-2ffa-4adb-ac3a-653045a602ce
                            </code>
                        </Card>
                        
                        <Card className="p-4">
                            <h4 className="font-semibold text-green-600 mb-2">✅ Will Work (Direct Audio URLs):</h4>
                            <code className="text-xs bg-green-50 p-2 rounded block">
                                Adelphi University|https://podcasts.captivate.fm/media/adelphi.mp3
                            </code>
                        </Card>
                    </div>

                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
                        <h4 className="font-semibold">Instructions:</h4>
                        <ul className="list-disc pl-5 mt-2 text-sm space-y-1">
                            <li>Each podcast must be on a new line</li>
                            <li>Use the format: <code className="bg-blue-100 p-1 rounded font-mono">Podcast Title|Direct Audio URL</code></li>
                            <li>The URL must end in .mp3, .m4a, or .wav</li>
                            <li>Get direct audio URLs from your Captivate.fm dashboard</li>
                        </ul>
                    </div>

                    <div className="flex gap-2">
                        <Button 
                            variant="outline" 
                            onClick={() => {
                                setPasteData(sampleData);
                                setShowSampleData(true);
                            }}
                        >
                            Load Sample Data
                        </Button>
                        <Button 
                            variant="outline" 
                            onClick={() => {
                                setPasteData(captivateData);
                            }}
                        >
                            Load Your Captivate Data (Will Need Fixing)
                        </Button>
                    </div>
                    
                    <Textarea
                        value={pasteData}
                        onChange={(e) => setPasteData(e.target.value)}
                        placeholder="Adelphi University|https://podcasts.captivate.fm/media/adelphi.mp3&#10;Agnes Scott College|https://podcasts.captivate.fm/media/agnes-scott.mp3"
                        rows={15}
                        className="font-mono text-xs"
                    />

                    <Button onClick={handleImport} disabled={isLoading}>
                        {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Import Podcasts
                    </Button>
                    
                    {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Import Error</AlertTitle>
                            <AlertDescription className="whitespace-pre-wrap text-xs">{error}</AlertDescription>
                        </Alert>
                    )}

                    {successCount > 0 && (
                         <Alert variant="default" className="bg-green-50 border-green-200">
                            <AlertTitle className="text-green-800">Import Complete</AlertTitle>
                            <AlertDescription className="text-green-700">
                                Successfully imported {successCount} episodes.
                                {errorCount > 0 && ` Failed to import ${errorCount} episodes.`}
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}