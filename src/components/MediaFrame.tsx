import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  videoUrl?: string;
  posterUrl?: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
  eager?: boolean;
}

export function MediaFrame({
  src,
  alt,
  videoUrl,
  posterUrl,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  fallbackTitle,
  eager = false,
}: MediaFrameProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  if (videoUrl && !videoFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#181517] ${className}`}>
        <video
          src={videoUrl}
          poster={posterUrl || src}
          autoPlay
          loop
          muted
          playsInline
          preload={eager ? 'auto' : 'metadata'}
          onError={() => setVideoFailed(true)}
          className={imgClassName}
          aria-label={alt}
        />
      </div>
    );
  }

  if (imgFailed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1B171A] via-[#261E24] to-[#141113] p-6 text-center text-[#F7F3EE] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-7 h-7 text-[#E57BA3]" />
        <span className="font-display text-lg tracking-wide text-[#F7F3EE]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#181517] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
