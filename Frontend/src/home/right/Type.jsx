
import React, { useState, useRef, useEffect } from "react";
import { IoIosSend, IoMdAttach, IoMdClose, IoMdVideocam, IoMdImage } from "react-icons/io";
import { BsEmojiSmile } from "react-icons/bs";
import { FaMicrophone, FaStop, FaPlay, FaPause, FaFileAudio, FaVideo, FaImage } from "react-icons/fa";
import EmojiPicker from "emoji-picker-react";
import useSendMessage from "../../context/useSendMessage.js";
import { encryptMessage } from "../../utils/encryption.js";
import useBlockStatus from "../../context/useBlockStatus.js";
import useConversation from "../../statemanage/useConversation.js";

function Type() {
    const { loading, sendMessages } = useSendMessage();
    const { blockStatus } = useBlockStatus();
    const selectedConversation = useConversation((s) => s.selectedConversation);
    const [message, setMessage] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showAttachMenu, setShowAttachMenu] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [audioPreview, setAudioPreview] = useState(null);
    const [audioFile, setAudioFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState(null);
    const [videoFile, setVideoFile] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const mediaRecorder = useRef(null);
    const audioChunks = useRef([]);
    const fileInputRef = useRef(null);
    const audioInputRef = useRef(null);
    const videoInputRef = useRef(null);
    const audioRef = useRef(null);
    const videoRef = useRef(null);
    const inputRef = useRef(null);
    const timerRef = useRef(null);
    const attachMenuRef = useRef(null);

    // Start audio recording with optimized settings
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100
                }
            });
            
            // Use webm with opus codec for better compression and faster upload
            const options = { mimeType: 'audio/webm;codecs=opus' };
            
            // Fallback to other formats if webm is not supported
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                options.mimeType = 'audio/webm';
                if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                    options.mimeType = 'audio/ogg;codecs=opus';
                    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                        options.mimeType = ''; // Use default
                    }
                }
            }
            
            mediaRecorder.current = new MediaRecorder(stream, options);
            audioChunks.current = [];
            
            mediaRecorder.current.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunks.current.push(e.data);
                }
            };

            mediaRecorder.current.onstop = () => {
                const mimeType = mediaRecorder.current.mimeType || 'audio/webm';
                const audioBlob = new Blob(audioChunks.current, { type: mimeType });
                const audioUrl = URL.createObjectURL(audioBlob);
                setAudioPreview(audioUrl);
                
                // Use appropriate file extension based on mime type
                const extension = mimeType.includes('webm') ? 'webm' : 
                                 mimeType.includes('ogg') ? 'ogg' : 'wav';
                setAudioFile(new File([audioBlob], `recording.${extension}`, { type: mimeType }));
                setRecordingTime(0);
                clearInterval(timerRef.current);
            };

            // Start recording with timeslice for progressive data availability
            mediaRecorder.current.start(1000); // Collect data every 1 second
            setIsRecording(true);
            setRecordingTime(0);
            
            // Update recording time every second
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Could not access microphone. Please check permissions.');
        }
    };

    // Stop audio recording
    const stopRecording = () => {
        if (mediaRecorder.current && isRecording) {
            mediaRecorder.current.stop();
            mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
            setIsRecording(false);
        }
    };

    // Toggle audio playback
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

    // Handle file selection
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Check file type and handle accordingly
        if (file.type.startsWith('image/')) {
            // Reset other media
            setAudioFile(null);
            setAudioPreview(null);
            setVideoFile(null);
            setVideoPreview(null);
            
            // Handle image
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        } 
        else if (file.type.startsWith('audio/')) {
            // Reset other media
            setImageFile(null);
            setImagePreview(null);
            setVideoFile(null);
            setVideoPreview(null);
            
            // Handle audio
            setAudioFile(file);
            const audioUrl = URL.createObjectURL(file);
            setAudioPreview(audioUrl);
        }
        else if (file.type.startsWith('video/')) {
            // Reset other media
            setImageFile(null);
            setImagePreview(null);
            setAudioFile(null);
            setAudioPreview(null);
            
            // Handle video
            setVideoFile(file);
            const videoUrl = URL.createObjectURL(file);
            setVideoPreview(videoUrl);
        }
    };

    // Remove audio
    const removeAudio = () => {
        setAudioPreview(null);
        setAudioFile(null);
        if (audioInputRef.current) {
            audioInputRef.current.value = '';
        }
    };

    // Remove video
    const removeVideo = () => {
        setVideoPreview(null);
        setVideoFile(null);
        if (videoInputRef.current) {
            videoInputRef.current.value = '';
        }
    };

    // Format time in MM:SS format
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Toggle video playback
    const toggleVideoPlayback = () => {
        if (videoRef.current) {
            if (isVideoPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsVideoPlaying(!isVideoPlaying);
        }
    };

    // Close attach menu on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (attachMenuRef.current && !attachMenuRef.current.contains(event.target)) {
                setShowAttachMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (mediaRecorder.current && isRecording) {
                mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
            }
            clearInterval(timerRef.current);
        };
    }, [isRecording]);

    // Handle keyboard events for sending
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (blockStatus.theyBlockedMe) {
            // receiver has blocked me
            return;
        }
        if (blockStatus.iBlockedThem) {
            // I blocked them
            return;
        }
        if ((!message.trim() && !imageFile && !audioFile && !videoFile) || loading) return;

        try {
            const plainTextMessage = message; // Store plain text for optimistic update
            const encryptedMessage = message ? encryptMessage(message) : "";
            
            // Clear UI immediately for better perceived performance
            const tempImageFile = imageFile;
            const tempAudioFile = audioFile;
            const tempVideoFile = videoFile;
            
            setMessage('');
            setImageFile(null);
            setImagePreview(null);
            setAudioFile(null);
            setAudioPreview(null);
            setVideoFile(null);
            setVideoPreview(null);
            setShowEmojiPicker(false);
            
            // Reset file inputs
            if (fileInputRef.current) fileInputRef.current.value = '';
            if (audioInputRef.current) audioInputRef.current.value = '';
            if (videoInputRef.current) videoInputRef.current.value = '';
            
            // Send in background with both encrypted and plain text
            await sendMessages(encryptedMessage, tempImageFile, tempAudioFile, tempVideoFile, plainTextMessage);
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const handleEmojiClick = (emojiData) => {
        const cursorPos = inputRef.current.selectionStart;
        const textBefore = message.slice(0, cursorPos);
        const textAfter = message.slice(cursorPos);
        const updatedMessage = textBefore + emojiData.emoji + textAfter;
    
        setMessage(updatedMessage);
        setShowEmojiPicker(false);
    
        // Move cursor to after the inserted emoji
        setTimeout(() => {
            inputRef.current.focus();
            inputRef.current.selectionStart = inputRef.current.selectionEnd = cursorPos + emojiData.emoji.length;
        }, 0);
    };

    return (
        <div className="px-4 py-2 relative">
            {/* Block notices */}
            {selectedConversation && (blockStatus.theyBlockedMe || blockStatus.iBlockedThem) && (
                <div className="mb-2 text-center text-xs text-red-400">
                    {blockStatus.theyBlockedMe
                        ? "You can't send messages to this user because they have blocked you."
                        : "You have blocked this user. Unblock to send messages."}
                </div>
            )}
            {/* Media Previews */}
            <div className="absolute bottom-16 left-0 right-0 space-y-2 px-2">
                {/* Image Preview */}
                {imagePreview && (
                    <div className="relative mb-2 max-w-xs mx-auto">
                        <div className="relative inline-block">
                            <img 
                                src={imagePreview} 
                                alt="Preview" 
                                className="max-h-40 rounded-lg border border-gray-600"
                            />
                            <button
                                onClick={() => {
                                    setImagePreview(null);
                                    setImageFile(null);
                                    if (fileInputRef.current) {
                                        fileInputRef.current.value = '';
                                    }
                                }}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                type="button"
                            >
                                <IoMdClose size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Audio Preview - WhatsApp Style */}
                {audioPreview && (
                    <div className="bg-gradient-to-r from-teal-500/20 to-emerald-500/20 backdrop-blur-lg border border-teal-400/30 p-3 rounded-2xl shadow-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                                <button 
                                    onClick={togglePlayback} 
                                    className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 text-white flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                                >
                                    {isPlaying ? <FaPause size={14} /> : <FaPlay size={14} className="ml-0.5" />}
                                </button>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <FaMicrophone className="text-teal-400" size={16} />
                                        <span className="text-sm font-medium text-white">Voice Message</span>
                                    </div>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 rounded-full transition-all"
                                                style={{ 
                                                    width: audioRef.current 
                                                        ? `${(audioRef.current.currentTime / audioRef.current.duration) * 100}%` 
                                                        : '0%' 
                                                }}
                                            />
                                        </div>
                                        <span className="text-xs text-gray-300">
                                            {formatTime(audioRef.current?.duration || 0)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button 
                                onClick={removeAudio}
                                className="ml-2 text-gray-300 hover:text-red-400 transition-colors"
                            >
                                <IoMdClose size={20} />
                            </button>
                        </div>
                        <audio
                            ref={audioRef}
                            src={audioPreview}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            onEnded={() => setIsPlaying(false)}
                            className="hidden"
                        />
                    </div>
                )}

                {/* Video Preview */}
                {videoPreview && (
                    <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-lg relative">
                        <div className="relative">
                            <video
                                ref={videoRef}
                                src={videoPreview}
                                className="w-full rounded-lg max-h-48 object-contain bg-black"
                                onClick={toggleVideoPlayback}
                                onPlay={() => setIsVideoPlaying(true)}
                                onPause={() => setIsVideoPlaying(false)}
                                onEnded={() => setIsVideoPlaying(false)}
                            />
                            <button
                                onClick={toggleVideoPlayback}
                                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-50 rounded-full p-3 text-white"
                            >
                                {isVideoPlaying ? <FaPause size={24} /> : <FaPlay size={24} className="ml-1" />}
                            </button>
                        </div>
                        <button
                            onClick={removeVideo}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                        >
                            <IoMdClose size={16} />
                        </button>
                    </div>
                )}
            </div>

            {/* Recording Indicator - WhatsApp Style */}
            {isRecording && (
                <div className="mb-2 flex items-center justify-center">
                    <div className="bg-gradient-to-r from-red-500/20 to-rose-500/20 backdrop-blur-lg border border-red-400/30 px-6 py-3 rounded-full shadow-lg flex items-center gap-3">
                        <div className="relative">
                            <span className="w-3 h-3 bg-red-500 rounded-full block animate-pulse"></span>
                            <span className="absolute inset-0 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
                        </div>
                        <FaMicrophone className="text-red-400" size={16} />
                        <span className="text-white font-medium text-sm">
                            Recording: {formatTime(recordingTime)}
                        </span>
                    </div>
                </div>
            )}

            {/* Emoji Picker Panel */}
            {showEmojiPicker && (
                <div className="absolute bottom-16 left-4 z-50">
                    <EmojiPicker
                        theme="dark"
                        onEmojiClick={handleEmojiClick}
                    />
                </div>
            )}

            {/* WhatsApp-style Attachment Menu */}
            {showAttachMenu && (
                <div ref={attachMenuRef} className="absolute bottom-16 left-4 z-50">
                    <div className="bg-gray-900/95 backdrop-blur-lg border border-white/20 rounded-2xl shadow-2xl p-3 min-w-[200px]">
                        <div className="space-y-2">
                            {/* Image Option */}
                            <button
                                type="button"
                                onClick={() => {
                                    fileInputRef.current?.click();
                                    setShowAttachMenu(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all duration-200 group"
                            >
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FaImage className="text-white" size={18} />
                                </div>
                                <span className="text-white font-medium">Image</span>
                            </button>

                            {/* Video Option */}
                            <button
                                type="button"
                                onClick={() => {
                                    videoInputRef.current?.click();
                                    setShowAttachMenu(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all duration-200 group"
                            >
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FaVideo className="text-white" size={18} />
                                </div>
                                <span className="text-white font-medium">Video</span>
                            </button>

                            {/* Audio Option */}
                            <button
                                type="button"
                                onClick={() => {
                                    audioInputRef.current?.click();
                                    setShowAttachMenu(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all duration-200 group"
                            >
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FaFileAudio className="text-white" size={18} />
                                </div>
                                <span className="text-white font-medium">Audio</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <form 
                onSubmit={handleSubmit}
                className="w-full flex items-center px-4 py-2 relative overflow-hidden nova-glow-hover nova-transition"
                style={{ 
                    background: 'rgba(10, 15, 30, 0.7)', 
                    backdropFilter: 'blur(12px)', 
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '20px',
                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                }}
            >
                {/* Hidden file inputs */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />
                <input
                    type="file"
                    ref={audioInputRef}
                    onChange={handleFileChange}
                    accept="audio/*"
                    className="hidden"
                />
                <input
                    type="file"
                    ref={videoInputRef}
                    onChange={handleFileChange}
                    accept="video/*"
                    className="hidden"
                />

                {/* Attachment Menu Toggle Button */}
                <button
                    type="button"
                    onClick={() => setShowAttachMenu(!showAttachMenu)}
                    className="p-2 nova-transition"
                    style={{ color: '#94A3B8' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#22D3EE'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                    title="Attach files"
                >
                    <IoMdAttach size={24} />
                </button>

                {/* Audio record button */}
                {isRecording ? (
                    <button
                        type="button"
                        onClick={stopRecording}
                        className="text-xl mr-2 nova-transition"
                        style={{ color: '#ef4444' }}
                        title="Stop recording"
                    >
                        <FaStop />
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={startRecording}
                        className="text-xl mr-2 nova-transition"
                        style={{ color: '#94A3B8' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = '#22D3EE'}
                        onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                        title="Record audio"
                    >
                        <FaMicrophone />
                    </button>
                )}

                {/* Emoji picker button */}
                <button 
                    type="button"
                    className="text-xl mr-2 nova-transition"
                    style={{ color: '#94A3B8' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#22D3EE'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                    onClick={() => setShowEmojiPicker(prev => !prev)}
                >
                    <BsEmojiSmile />
                </button>

                <input
                    ref={inputRef}
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-grow bg-transparent outline-none text-sm"
                    style={{ color: '#E2E8F0' }}
                    onFocus={() => setShowEmojiPicker(false)}
                    disabled={blockStatus.theyBlockedMe || blockStatus.iBlockedThem}
                />

                <button 
                    type="submit"
                    className="text-2xl ml-2 disabled:opacity-50 nova-transition"
                    style={{ color: '#22D3EE' }}
                    onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.transform = 'scale(1.1)')}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    disabled={
                        loading ||
                        (!message.trim() && !imageFile && !audioFile && !videoFile) ||
                        blockStatus.theyBlockedMe || blockStatus.iBlockedThem
                    }
                >
                    <IoIosSend />
                </button>
            </form>
        </div>
    );
}

export default Type;
