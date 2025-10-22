import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const newsStories = [
    {
        id: 'nbc1',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/NBC_News_2023_%28flat_version%29.svg/2560px-NBC_News_2023_%28flat_version%29.svg.png',
        headline: 'DEI cuts, soft job market weigh on Black college grads',
        url: 'https://www.nbcnews.com/news/nbcblk/dei-cuts-soft-job-market-black-college-grads-rcna201171',
        network: 'NBC News'
    },
    {
        id: 'cnn1',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/CNN.svg/2560px-CNN.svg.png',
        headline: 'FAFSA debacle creates problems for students and colleges',
        url: 'https://www.cnn.com/2024/04/17/opinions/fafsa-debacle-problem-students-colleges-perry',
        network: 'CNN'
    },
    {
        id: 'cnn2',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/CNN.svg/2560px-CNN.svg.png',
        headline: 'College admissions after affirmative action: More essays, more anxiety',
        url: 'https://www.cnn.com/2023/12/26/us/college-admissions-race-essays-reaj',
        network: 'CNN'
    }
];

export default function NewsMentions({ variant = 'default' }) {
    const isCompact = variant === 'compact';

    return (
        <div className={isCompact ? '' : 'py-12'}>
            <div className="text-center mb-8">
                <h2 className={`font-bold text-gray-900 ${isCompact ? 'text-xl' : 'text-3xl'} mb-2`}>
                    As Featured In
                </h2>
                <p className={`text-gray-600 ${isCompact ? 'text-sm' : 'text-lg'}`}>
                    Our experts and families have been featured in major news outlets
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {newsStories.map((story, index) => (
                    <motion.div
                        key={story.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                        <a 
                            href={story.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block h-full"
                        >
                            <Card className="h-full hover:shadow-xl transition-all duration-300 border-0 shadow-lg group">
                                <CardContent className="p-6 flex flex-col items-center text-center h-full">
                                    <div className="mb-4 h-16 flex items-center justify-center w-full">
                                        <img 
                                            src={story.logo} 
                                            alt={`${story.network} logo`}
                                            className="h-12 object-contain grayscale group-hover:grayscale-0 transition-all duration-300"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'block';
                                            }}
                                        />
                                        <div className="hidden text-2xl font-bold text-gray-600">
                                            {story.network}
                                        </div>
                                    </div>
                                    
                                    <h3 className="text-base font-semibold text-gray-900 mb-3 line-clamp-3 group-hover:text-blue-600 transition-colors">
                                        {story.headline}
                                    </h3>
                                    
                                    <div className="mt-auto flex items-center gap-2 text-sm text-blue-600 group-hover:gap-3 transition-all">
                                        <span>Read Article</span>
                                        <ExternalLink className="w-4 h-4" />
                                    </div>
                                </CardContent>
                            </Card>
                        </a>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}