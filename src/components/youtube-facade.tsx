'use client';

import { useState } from 'react';

import Image from 'next/image';

import { LuPlay } from 'react-icons/lu';

export default function YouTubeFacade({ videoId }: { videoId: string }) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (isPlaying) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
        title="YouTube Video"
        className="absolute inset-0 size-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <div
      className="group bg-surface/50 absolute inset-0 size-full cursor-pointer"
      onClick={() => setIsPlaying(true)}
    >
      {/* Thumbnail Facade */}
      <Image
        width={300}
        height={300}
        src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
        alt="Video Thumbnail Placeholder"
        className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
        loading="lazy"
        unoptimized
      />

      {/* Dark Ambient Overlay */}
      <div className="absolute inset-0 bg-black/30 transition-colors duration-500 group-hover:bg-black/10" />

      {/* Beautiful Glassmorphic Play Button */}
      <div
        data-theme="dark"
        className="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-white/40 group-hover:bg-white/20 sm:h-16 sm:w-16"
      >
        <LuPlay className="ml-1 size-5 fill-white text-white opacity-90 group-hover:opacity-100 sm:h-6 sm:w-6" />
      </div>
    </div>
  );
}
