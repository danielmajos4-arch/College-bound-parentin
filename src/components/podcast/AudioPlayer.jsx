import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { 
    Play, 
    Pause, 
    SkipBack, 
    SkipForward, 
    Volume2, 
    VolumeX,
    Download 
} from 'lucide-react';

export default function AudioPlayer({ audioUrl, title, guest }) {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const updateDuration = () => {
            setDuration(audio.duration);
            setIsLoading(false);
        };
        const handleEnded = () => setIsPlaying(false);
        const handleLoadStart = () => setIsLoading(true);

        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('loadedmetadata', updateDuration);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('loadstart', handleLoadStart);

        return () => {
            audio.removeEventListener('timeupdate', updateTime);
            audio.removeEventListener('loadedmetadata', updateDuration);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('loadstart', handleLoadStart);
        };
    }, [audioUrl]);

    const togglePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleSeek = (value) => {
        const audio = audioRef.current;
        if (!audio) return;

        const seekTime = (value[0] / 100) * duration;
        audio.currentTime = seekTime;
        setCurrentTime(seekTime);
    };

    const handleVolumeChange = (value) => {
        const audio = audioRef.current;
        if (!audio) return;

        const newVolume = value[0] / 100;
        audio.volume = newVolume;
        setVolume(newVolume);
        setIsMuted(newVolume === 0);
    };

    const toggleMute = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isMuted) {
            audio.volume = volume;
            setIsMuted(false);
        } else {
            audio.volume = 0;
            setIsMuted(true);
        }
    };

    const skip = (seconds) => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.currentTime = Math.max(0, Math.min(duration, currentTime + seconds));
    };

    const formatTime = (time) => {
        if (isNaN(time)) return '0:00';
        
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = audioUrl;
        link.download = `${title || 'podcast-episode'}.mp3`;
        link.click();
    };

    return (
        <Card className="w-full">
            <CardContent className="p-6">
                <audio
                    ref={audioRef}
                    src={audioUrl}
                    preload="metadata"
                />

                {/* Episode Info */}
                <div className="mb-4">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">{title}</h3>
                    {guest && <p className="text-gray-600">with {guest}</p>}
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                    <Slider
                        value={[duration ? (currentTime / duration) * 100 : 0]}
                        onValueChange={handleSeek}
                        max={100}
                        step={0.1}
                        className="w-full"
                        disabled={isLoading || !duration}
                    />
                    <div className="flex justify-between text-sm text-gray-500 mt-2">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => skip(-15)}
                            disabled={isLoading}
                        >
                            <SkipBack className="w-4 h-4" />
                        </Button>
                        
                        <Button
                            variant="default"
                            size="icon"
                            onClick={togglePlayPause}
                            disabled={isLoading}
                            className="w-12 h-12"
                        >
                            {isPlaying ? (
                                <Pause className="w-5 h-5" />
                            ) : (
                                <Play className="w-5 h-5" />
                            )}
                        </Button>
                        
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => skip(15)}
                            disabled={isLoading}
                        >
                            <SkipForward className="w-4 h-4" />
                        </Button>
                    </div>

                    {/* Volume Control */}
                    <div className="flex items-center gap-2 flex-1 max-w-32 mx-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleMute}
                        >
                            {isMuted ? (
                                <VolumeX className="w-4 h-4" />
                            ) : (
                                <Volume2 className="w-4 h-4" />
                            )}
                        </Button>
                        <Slider
                            value={[isMuted ? 0 : volume * 100]}
                            onValueChange={handleVolumeChange}
                            max={100}
                            step={1}
                            className="flex-1"
                        />
                    </div>

                    {/* Download Button */}
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={handleDownload}
                        title="Download Episode"
                    >
                        <Download className="w-4 h-4" />
                    </Button>
                </div>

                {isLoading && (
                    <div className="mt-4 text-center text-gray-500">
                        Loading audio...
                    </div>
                )}
            </CardContent>
        </Card>
    );
}