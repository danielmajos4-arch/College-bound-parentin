import React from 'react';
import { useAudioPlayer } from './AudioPlayerContext';
import { Play, Pause, AlertCircle } from 'lucide-react';

export default function InlineAudioPlayer() {
    const { activeEpisode, isPlaying, currentTime, duration, seek, playEpisode, hasError } = useAudioPlayer();

    if (!activeEpisode) return null;

    const formatTime = (time) => {
        if (!isFinite(time) || time < 0) return '0:00';
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const handleSeekChange = (e) => {
        if (duration > 0 && !hasError) {
            seek((parseFloat(e.target.value) / 100) * duration);
        }
    };

    return (
        <>
            <style>{`
                .inline-player { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 12px; background: #f6f7f9; margin-top: 12px; }
                .inline-player .pp-btn { flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background-color: #e2e8f0; border: none; cursor: pointer; transition: background-color 0.2s; }
                .inline-player .pp-btn:hover { background-color: #cbd5e1; }
                .inline-player .pp-btn:disabled { opacity: 0.5; cursor: not-allowed; }
                .inline-player .meta { flex-grow: 1; min-width: 0; display: flex; flex-direction:column; gap: 4px; }
                .inline-player .title-container { display: flex; justify-content: space-between; align-items: center; }
                .inline-player .title { font-size: 0.875rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .inline-player .time { font-size: 0.75rem; color: #64748b; flex-shrink: 0; }
                .inline-player .seek { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; background: #e0e0e0; outline: none; border-radius: 2px; }
                .inline-player .seek:disabled { opacity: 0.5; }
                .inline-player .seek::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 12px; height: 12px; background: #f97316; cursor: pointer; border-radius: 50%; }
                .inline-player .seek::-moz-range-thumb { width: 12px; height: 12px; background: #f97316; cursor: pointer; border-radius: 50%; }
                .inline-player .error { color: #dc2626; font-size: 0.75rem; display: flex; align-items: center; gap: 4px; }
            `}</style>
            <div className="inline-player" data-episode-id={activeEpisode.id}>
                <button 
                    className="pp-btn" 
                    aria-label={hasError ? "Error" : (isPlaying ? "Pause" : "Play")} 
                    onClick={() => !hasError && playEpisode(activeEpisode)}
                    disabled={hasError}
                >
                    {hasError ? <AlertCircle className="w-4 h-4" /> : (isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />)}
                </button>
                <div className="meta">
                    <div className="title-container">
                        <span className="title" title={activeEpisode.title}>{activeEpisode.title}</span>
                        {!hasError && (
                            <span className="time">{formatTime(currentTime)} / {formatTime(duration)}</span>
                        )}
                    </div>
                    {hasError ? (
                        <div className="error">
                            <AlertCircle className="w-3 h-3" />
                            Audio unavailable
                        </div>
                    ) : (
                        <input 
                            type="range" 
                            className="seek" 
                            min="0" 
                            max="100" 
                            value={duration > 0 ? (currentTime / duration) * 100 : 0} 
                            onInput={handleSeekChange}
                            disabled={hasError}
                        />
                    )}
                </div>
            </div>
        </>
    );
}