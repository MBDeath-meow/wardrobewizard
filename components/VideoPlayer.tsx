import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface VideoPlayerProps {
  videoPath: string;
  onComplete: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoPath, onComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleEnded = () => {
      onComplete();
    };

    video.addEventListener('ended', handleEnded);
    
    // Start playing when component mounts
    video.play().catch(error => {
      console.error('Error playing video:', error);
      // If autoplay fails, still call onComplete after a delay
      setTimeout(onComplete, 100);
    });

    return () => {
      video.removeEventListener('ended', handleEnded);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <motion.video
        ref={videoRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full h-full object-contain"
        src={videoPath}
        playsInline
        muted={false}
      />
    </div>
  );
};

export default VideoPlayer;

