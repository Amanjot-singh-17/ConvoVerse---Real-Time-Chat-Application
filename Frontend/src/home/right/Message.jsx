import React, { useRef, useState, useEffect } from "react";
import { FaPlay, FaPause, FaVolumeUp, FaVideo, FaClock } from "react-icons/fa";
import { Trash2, MoreVertical } from 'lucide-react';
import useDeleteMessage from '../../context/useDeleteMessage';
import useHideMessageForMe from '../../context/useHideMessageForMe';

const Message = React.memo(({ message }) => {
    const { loading, deleteMessage } = useDeleteMessage();
    const { loading: hideLoading, hideMessageForMe } = useHideMessageForMe();
    const [isHovered, setIsHovered] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const authUser = JSON.parse(localStorage.getItem("messenger"));
    const itsMe = message.senderId === authUser?.user?._id;
    const alignment = itsMe ? "chat-end" : "chat-start";
    const isPending = message.isPending || false;
    
    const getBubbleColor = () => {
        if (isPending) return "bg-gradient-to-r from-blue-600/70 to-purple-600/70"; // Dimmed for pending
        const score = typeof message.sentiment === 'number' ? message.sentiment : 0;
        if (score > 0) return "bg-gradient-to-r from-green-500 to-emerald-500"; // Positive sentiment
        if (score < 0) return "bg-gradient-to-r from-red-500 to-rose-500";   // Negative sentiment
        return "bg-gradient-to-r from-blue-600 to-purple-600";               // Neutral sentiment
    };

    // Prefer decrypted text (message.text) if present, else fall back to raw message
    const getDisplayText = () => {
        return (message && typeof message.text === 'string' && message.text.length > 0)
            ? message.text
            : (message?.message || "");
    };

    const bubbleColor = getBubbleColor();
    const [isPlaying, setIsPlaying] = useState(false);
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const [videoDuration, setVideoDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const audioRef = useRef(null);
    const videoRef = useRef(null);
    const progressInterval = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownRef]);

    // Format timestamp safely
    let formattedTime = "Just now";
    if (message?.createdAt) {
        const createdAt = new Date(message.createdAt);
        if (!isNaN(createdAt)) {
            formattedTime = createdAt.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }

    const togglePlayback = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    // Format time in MM:SS format
    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Handle video time update for progress bar
    const handleVideoTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    // Handle video metadata load
    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setVideoDuration(videoRef.current.duration);
        }
    };

    // Handle audio time update
    const handleTimeUpdate = (e) => {
        if (audioRef.current) {
            // Force re-render to update progress bar
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    // Toggle video playback
    const toggleVideoPlayback = () => {
        if (videoRef.current) {
            if (isVideoPlaying) {
                videoRef.current.pause();
                if (progressInterval.current) {
                    clearInterval(progressInterval.current);
                    progressInterval.current = null;
                }
            } else {
                videoRef.current.play();
                // Update progress every 100ms for smoother progress bar
                progressInterval.current = setInterval(() => {
                    if (videoRef.current) {
                        setCurrentTime(videoRef.current.currentTime);
                    }
                }, 100);
            }
            setIsVideoPlaying(!isVideoPlaying);
        }
    };

    // Clean up interval on unmount
    useEffect(() => {
        return () => {
            if (progressInterval.current) {
                clearInterval(progressInterval.current);
            }
        };
    }, []);

    return (
        <div 
            className={`chat ${alignment} px-4 py-2 relative`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className={`chat-bubble ${bubbleColor} text-white px-4 py-2 rounded-xl flex flex-col gap-1 max-w-xs md:max-w-md`}>
                {message.hiddenByMe ? (
                  <p className="break-words text-gray-200 opacity-70 italic">You deleted this message</p>
                ) : message.videoUrl ? (
                    <div className="relative group">
                        <div className="relative">
                            <video
                                ref={videoRef}
                                src={message.videoUrl}
                                className="rounded-lg max-h-80 w-full object-contain bg-black"
                                onClick={toggleVideoPlayback}
                                onPlay={() => setIsVideoPlaying(true)}
                                onPause={() => setIsVideoPlaying(false)}
                                onEnded={() => {
                                    setIsVideoPlaying(false);
                                    if (progressInterval.current) {
                                        clearInterval(progressInterval.current);
                                        progressInterval.current = null;
                                    }
                                }}
                                onTimeUpdate={handleVideoTimeUpdate}
                                onLoadedMetadata={handleLoadedMetadata}
                            />
                            <button
                                onClick={toggleVideoPlayback}
                                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-50 rounded-full p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                aria-label={isVideoPlaying ? 'Pause' : 'Play'}
                            >
                                {isVideoPlaying ? (
                                    <FaPause size={24} />
                                ) : (
                                    <FaPlay size={24} className="ml-1" />
                                )}
                            </button>
                        </div>
                        
                        {/* Video progress bar */}
                        <div className="relative w-full h-1 bg-gray-700 mt-1">
                            <div 
                                className="absolute top-0 left-0 h-full bg-blue-500"
                                style={{
                                    width: videoDuration > 0 
                                        ? `${(currentTime / videoDuration) * 100}%` 
                                        : '0%'
                                }}
                            />
                        </div>
                        
                        {/* Time display */}
                        <div className="flex justify-between text-xs text-gray-300 mt-1">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(videoDuration)}</span>
                        </div>
                        
                        {getDisplayText() && (
                            <p className="mt-2 break-words bg-black bg-opacity-50 p-2 rounded">
                                {getDisplayText()}
                            </p>
                        )}
                    </div>
                ) : message.imageUrl ? (
                    <div className="relative">
                        <img 
                            src={message.imageUrl} 
                            alt="Shared content" 
                            className="rounded-lg max-h-60 w-auto object-cover"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://via.placeholder.com/300x200?text=Image+Not+Available';
                            }}
                        />
                        {message.text && (
                            <p className="mt-2 break-words bg-black bg-opacity-50 p-2 rounded">
                                {message.text}
                            </p>
                        )}
                    </div>
                ) : message.audioUrl ? (
                    <div className="flex items-center gap-2 p-2 bg-black bg-opacity-20 rounded-lg">
                        <button 
                            onClick={togglePlayback}
                            className="flex items-center justify-center w-8 h-8 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 transition-colors"
                        >
                            {isPlaying ? <FaPause size={12} /> : <FaPlay size={12} className="ml-0.5" />}
                        </button>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <FaVolumeUp className="text-blue-300" />
                                <span className="text-sm truncate">
                                    {getDisplayText() || 'Audio message'}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-300">
                                <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
                                <div className="flex-1 h-1 bg-gray-600 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-blue-400 rounded-full"
                                        style={{ 
                                            width: audioRef.current 
                                                ? `${(audioRef.current.currentTime / audioRef.current.duration) * 100}%` 
                                                : '0%' 
                                        }}
                                    />
                                </div>
                                <span>{formatTime(audioRef.current?.duration || 0)}</span>
                            </div>
                        </div>
                        <audio
                            ref={audioRef}
                            src={message.audioUrl}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            onEnded={() => setIsPlaying(false)}
                            onTimeUpdate={handleTimeUpdate}
                            onLoadedMetadata={handleTimeUpdate}
                            className="hidden"
                        />
                    </div>
                ) : (
                    <p className="break-words">{getDisplayText()}</p>
                )}
                <div className="flex items-center gap-1 self-end mt-1">
                    <span className="text-xs text-gray-300">
                        {formattedTime}
                    </span>
                    {isPending && (
                        <FaClock className="text-gray-400 animate-pulse" size={10} title="Sending..." />
                    )}
                </div>
                {!message.hiddenByMe && isHovered && (
                     <div className="absolute top-1 right-1" ref={dropdownRef}>
                     <button 
                         className="p-1 text-white opacity-50 hover:opacity-100 transition-opacity bg-black bg-opacity-20 rounded-full"
                         onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                     >
                         <MoreVertical size={16} />
                     </button>
                     {isDropdownOpen && (
                         <div className="absolute top-full right-0 mt-1 bg-gray-900/95 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl z-10 w-44">
                             {/* Delete for me: available to both sender and receiver */}
                             <button
                                 className="flex items-center w-full px-4 py-2 text-sm text-left text-white hover:bg-white/10 rounded-t-xl"
                                 onClick={() => {
                                     hideMessageForMe(message._id);
                                     setIsDropdownOpen(false);
                                 }}
                                 disabled={hideLoading}
                             >
                                 <Trash2 size={14} className="mr-2" />
                                 Delete for me
                             </button>
                             {/* Delete for everyone: only if I am the sender */}
                             {itsMe && (
                               <button
                                   className="flex items-center w-full px-4 py-2 text-sm text-left text-white hover:bg-white/10 rounded-b-xl"
                                   onClick={() => {
                                       deleteMessage(message._id);
                                       setIsDropdownOpen(false);
                                   }}
                                   disabled={loading}
                               >
                                   <Trash2 size={14} className="mr-2" />
                                   Delete for everyone
                               </button>
                             )}
                         </div>
                     )}
                 </div>
                )}
            </div>
        </div>
    );
}, (prevProps, nextProps) => {
    // Custom comparison function - only re-render if message actually changed
    return (
        prevProps.message._id === nextProps.message._id &&
        prevProps.message.text === nextProps.message.text &&
        prevProps.message.isPending === nextProps.message.isPending &&
        prevProps.message.hiddenByMe === nextProps.message.hiddenByMe &&
        prevProps.message.sentiment === nextProps.message.sentiment
    );
});

export default Message;
