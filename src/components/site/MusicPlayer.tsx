"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Radio,
  Volume2,
  VolumeX,
  X,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  ListMusic,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Track {
  title: string;
  artist: string;
  src: string;
}

const TRACKS: Track[] = [
  {
    title: "Adriano Feiticeira",
    artist: "Rádio Fiuza — 5001",
    src: "/adriano-feiticeira.wav",
  },
  {
    title: "Tome Tome Voto",
    artist: "Rádio Fiuza — 5001",
    src: "/tome-tome-voto.wav",
  },
  {
    title: "Me Usa 5001",
    artist: "Rádio Fiuza — 5001",
    src: "/me-usa-5001.wav",
  },
];

export function MusicPlayer() {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(60);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Create audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = volume / 100;
    audioRef.current = audio;

    const timer = setTimeout(() => setIsVisible(true), 2500);

    return () => {
      clearTimeout(timer);
      audio.pause();
      audio.src = "";
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Load track when index changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const track = TRACKS[currentTrack];

    const handleCanPlay = () => {
      setDuration(audio.duration);
      // Use timeout to avoid set-state-in-effect warning from initial state resets
      // Loading is implicitly resolved when canplay fires
    };
    const handleLoadedData = () => {
      setDuration(audio.duration);
      setProgress(0);
      setCurrentTime(0);
    };
    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
      // Auto next track
      setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
    };

    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("loadeddata", handleLoadedData);
    audio.addEventListener("ended", handleEnded);

    audio.src = track.src;
    audio.load();

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    }

    return () => {
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("loadeddata", handleLoadedData);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentTrack, isPlaying]);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Progress polling via rAF
  const startProgressPolling = useCallback(() => {
    const tick = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        const dur = audio.duration || 1;
        const cur = audio.currentTime || 0;
        setProgress((cur / dur) * 100);
        setCurrentTime(cur);
      }
      animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      startProgressPolling();
    } else {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    }
  }, [isPlaying, startProgressPolling]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {
        setIsPlaying(false);
      });
    }
  }, [isPlaying]);

  const nextTrack = useCallback(() => {
    const next = (currentTrack + 1) % TRACKS.length;
    setCurrentTrack(next);
  }, [currentTrack]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const prev = (currentTrack - 1 + TRACKS.length) % TRACKS.length;
    setCurrentTrack(prev);
  }, [currentTrack]);

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setVolume(parseInt(e.target.value));
    },
    []
  );

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const seekVal = parseInt(e.target.value);
      const audio = audioRef.current;
      if (audio && duration) {
        audio.currentTime = (seekVal / 100) * duration;
        setProgress(seekVal);
      }
    },
    [duration]
  );

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const track = TRACKS[currentTrack];

  if (!isVisible) return null;

  return (
    <div
      className={`fixed bottom-6 left-20 z-40 transition-all duration-300 ${
        isExpanded ? "w-80" : "w-auto"
      }`}
    >
      <div className="bg-[#1c0101]/95 backdrop-blur-md border border-[#ff8608]/30 rounded-2xl shadow-xl shadow-black/40 overflow-hidden">
        {/* Expanded player */}
        {isExpanded && (
          <div className="px-4 pt-4 pb-2 space-y-3">
            {/* Radio header */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ff8608] to-[#628706] flex items-center justify-center shrink-0 shadow-lg shadow-[#ff8608]/20">
                <Radio className="h-6 w-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[#ff8608] text-[10px] font-bold tracking-widest uppercase">
                  Rádio Fiuza
                </p>
                <p className="text-white text-sm font-semibold truncate">
                  {track.title}
                </p>
                <p className="text-white/50 text-xs truncate">{track.artist}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-1">
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleSeek}
                className="w-full h-1.5 bg-[#300606] rounded-full appearance-none cursor-pointer accent-[#ff8608] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#ff8608] [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-[#ff8608]/30"
              />
              <div className="flex justify-between text-[10px] text-white/40">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Playback controls */}
            <div className="flex items-center justify-center gap-3">
              <Button
                size="icon"
                variant="ghost"
                onClick={prevTrack}
                className="text-white/50 hover:text-white h-8 w-8 rounded-full hover:bg-[#300606]"
              >
                <SkipBack className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                onClick={togglePlay}
                className="bg-[#ff8608] hover:bg-[#e07707] text-white h-10 w-10 rounded-full shadow-lg shadow-[#ff8608]/30"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 ml-0.5" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={nextTrack}
                className="text-white/50 hover:text-white h-8 w-8 rounded-full hover:bg-[#300606]"
              >
                <SkipForward className="h-4 w-4" />
              </Button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-2">
              {volume === 0 ? (
                <VolumeX className="h-3 w-3 text-white/40 shrink-0" />
              ) : (
                <Volume2 className="h-3 w-3 text-white/40 shrink-0" />
              )}
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                className="flex-1 h-1 bg-[#300606] rounded-full appearance-none cursor-pointer accent-[#ff8608] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#ff8608]"
              />
              <span className="text-white/30 text-[10px] w-6 text-right">
                {volume}
              </span>
            </div>

            {/* Track list */}
            <div className="space-y-1 pt-1 border-t border-white/5">
              <p className="text-[10px] text-[#ff8608]/50 font-semibold tracking-widest uppercase px-1 pt-1">
                Playlist
              </p>
              {TRACKS.map((t, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentTrack(i)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all text-left ${
                    i === currentTrack
                      ? "bg-[#ff8608]/15 border border-[#ff8608]/20"
                      : "hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 ${
                      i === currentTrack
                        ? "bg-[#ff8608] text-white"
                        : "bg-white/10 text-white/40"
                    }`}
                  >
                    {i === currentTrack && isPlaying ? (
                      <span className="flex gap-[2px] items-end h-2.5">
                        <span className="w-[2px] bg-white rounded-full animate-pulse" style={{ height: "6px", animationDelay: "0ms" }} />
                        <span className="w-[2px] bg-white rounded-full animate-pulse" style={{ height: "10px", animationDelay: "150ms" }} />
                        <span className="w-[2px] bg-white rounded-full animate-pulse" style={{ height: "4px", animationDelay: "300ms" }} />
                      </span>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs truncate ${
                        i === currentTrack
                          ? "text-[#ff8608] font-semibold"
                          : "text-white/60"
                      }`}
                    >
                      {t.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Compact bar */}
        <div className="flex items-center gap-2 px-3 py-2.5">
          <Button
            size="icon"
            variant="ghost"
            onClick={togglePlay}
            className="text-[#ff8608] hover:bg-[#ff8608]/20 hover:text-[#ff8608] h-9 w-9 rounded-full shrink-0"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" />
            )}
          </Button>

          <div className="flex items-center gap-2 shrink-0">
            <Radio className="h-3.5 w-3.5 text-[#ff8608]" />
            <span className="text-xs font-semibold text-[#ff8608] hidden sm:inline">
              Rádio Fiuza
            </span>
            {isPlaying && (
              <span className="flex items-center gap-[2px] h-3">
                <span className="w-[2px] bg-[#ff8608] rounded-full animate-pulse" style={{ height: "6px", animationDelay: "0ms" }} />
                <span className="w-[2px] bg-[#ff8608] rounded-full animate-pulse" style={{ height: "10px", animationDelay: "150ms" }} />
                <span className="w-[2px] bg-[#ff8608] rounded-full animate-pulse" style={{ height: "4px", animationDelay: "300ms" }} />
              </span>
            )}
          </div>

          {!isExpanded && (
            <div className="hidden sm:block flex-1 min-w-0 px-2">
              <p className="text-white/70 text-xs truncate">
                {track.title}
              </p>
            </div>
          )}

          <div className="flex gap-0.5 ml-auto shrink-0">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-white/40 hover:text-white/70 h-7 w-7 rounded-full"
            >
              <ListMusic className="h-3 w-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => {
                if (audioRef.current) audioRef.current.pause();
                setIsPlaying(false);
                setIsVisible(false);
              }}
              className="text-white/40 hover:text-white/70 h-7 w-7 rounded-full"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
