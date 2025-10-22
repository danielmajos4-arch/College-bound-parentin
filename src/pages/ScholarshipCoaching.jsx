
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ExternalLink, Calendar, Clock, Award, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ScholarshipCoaching() {
    const coachingSessions = [
        {
            name: "Find Money Sunday",
            time: "Every Sunday at 7 PM EST",
            description: "Learn scholarship search strategies, build a list of scholarships, and receive coaching on writing winning essays and applications.",
            icon: Award,
            color: "from-blue-500 to-indigo-500"
        },
        {
            name: "Winning Words Wednesday",
            time: "Every Wednesday at 8 PM EST",
            description: "Improve application competitiveness through expert coaching.",
            icon: Star,
            color: "from-purple-500 to-pink-500"
        },
        {
            name: "Thursday Night Scholarship Talk",
            time: "Every Thursday at 8 PM EST",
            description: "Continue learning scholarship search strategies and receive essay/application coaching.",
            icon: Calendar,
            color: "from-green-500 to-teal-500"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-6"
                >
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
                        Welcome To <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-orange-500">Scholarship Coaching</span>
                    </h1>
                </motion.div>

                {/* Video Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="shadow-xl border-0">
                        <CardContent className="p-0">
                            <div className="aspect-video w-full bg-black rounded-lg overflow-hidden">
                                <iframe
                                    width="100%"
                                    height="100%"
                                    src="https://www.youtube.com/embed/xg1CH8UTXvA"
                                    title="Scholarship Coaching Introduction"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Registration Notice and Button */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-6"
                >
                    <Alert className="border-blue-200 bg-blue-50">
                        <AlertDescription className="text-center text-lg font-medium text-blue-800">
                            ****Scholarship Academy requires an additional registration. Members will receive a link to the scholarship coaching session 15 minutes before the session begins.*****
                        </AlertDescription>
                    </Alert>

                    <div className="flex justify-center">
                        <a href="https://cbp.scholarshiphelpnow.com/onboarding" target="_blank" rel="noopener noreferrer">
                            <Button size="lg" className="bg-gradient-to-r from-blue-500 to-orange-500 hover:from-blue-600 hover:to-orange-600 text-white px-8 py-4 text-lg font-semibold shadow-lg">
                                Register for Scholarship Coaching
                                <ExternalLink className="w-5 h-5 ml-2" />
                            </Button>
                        </a>
                    </div>
                </motion.div>

                {/* Scholarship Coaching Schedule */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Card className="shadow-xl border-0">
                        <CardHeader className="text-center">
                            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-2">
                                <Calendar className="w-6 h-6 text-orange-500" />
                                Scholarship Coaching Schedule
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {coachingSessions.map((session, index) => (
                                <motion.div
                                    key={session.name}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.8 + index * 0.1 }}
                                    className="p-6 rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={`p-3 rounded-lg bg-gradient-to-r ${session.color} shadow-md`}>
                                            <session.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-bold text-xl text-gray-900 mb-2">
                                                {session.name}
                                            </h3>
                                            <div className="flex items-center gap-2 mb-3">
                                                <Clock className="w-4 h-4 text-gray-500" />
                                                <span className="font-medium text-gray-700">
                                                    {session.time}
                                                </span>
                                            </div>
                                            <p className="text-gray-600 leading-relaxed">
                                                {session.description}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
