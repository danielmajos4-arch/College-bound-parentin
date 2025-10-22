import React, { createContext, useState, useContext, useRef, useEffect, useCallback } from 'react';

const AudioContext = createContext(null);

export const useAudioPlayer = () => {
    const context = useContext(AudioContext);
    if (!context) {
        throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
    }
    return context;
};

export const AudioPlayerProvider = ({ children }) => {
    const [activeEpisode, setActiveEpisode] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [hasError, setHasError] = useState(false);
    const audioRef = useRef(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // Effect to set up the single audio element and its listeners
    useEffect(() => {
        const audio = new Audio();
        audioRef.current = audio;
        audio.preload = 'none';

        const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
        const handleLoadedMetadata = () => {
            setDuration(audio.duration);
            setHasError(false);
        };
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => setIsPlaying(false);
        const handleError = (e) => {
            console.error("Audio error:", e);
            setHasError(true);
            setIsPlaying(false);
        };
        const handleLoadStart = () => setHasError(false);

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('error', handleError);
        audio.addEventListener('loadstart', handleLoadStart);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('error', handleError);
            audio.removeEventListener('loadstart', handleLoadStart);
            audio.pause();
        };
    }, []);

    const playEpisode = useCallback((episode) => {
        const audio = audioRef.current;
        
        // Validate audio URL
        if (!episode.audio_url || typeof episode.audio_url !== 'string') {
            console.error("No valid audio URL found for episode:", episode.title);
            setHasError(true);
            return;
        }

        if (activeEpisode?.id === episode.id) {
            if (audio.paused && !hasError) {
                audio.play().catch(e => {
                    console.error("Error playing audio:", e);
                    setHasError(true);
                });
            } else {
                audio.pause();
            }
        } else {
            setActiveEpisode(episode);
            setCurrentTime(0);
            setDuration(0);
            setHasError(false);
            
            // Set source and load
            audio.src = episode.audio_url;
            audio.load(); // Force reload of the new source
            
            audio.play().catch(e => {
                console.error("Error playing audio:", e);
                setHasError(true);
            });
        }
    }, [activeEpisode, hasError]);

    const seek = useCallback((time) => {
        if (audioRef.current && !hasError) {
            audioRef.current.currentTime = time;
            setCurrentTime(time);
        }
    }, [hasError]);

    const value = {
        playEpisode,
        activeEpisode,
        isPlaying,
        currentTime,
        duration,
        seek,
        hasError,
    };

    return (
        <AudioContext.Provider value={value}>
            {children}
        </AudioContext.Provider>
    );
}