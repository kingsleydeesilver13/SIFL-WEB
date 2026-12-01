import React, { useState } from 'react';

const CREST_IMAGE_MAP: Record<
  string,
  { src: string; alt: string; frameClass: string }
> = {
  UNILAG: {
    src: '/assets/aistudio/ew_cb45598e.jfif',
    alt: 'University of Lagos (UNILAG) Official Crest',
    frameClass: 'bg-white border-amber-400/35',
  },
  LASU: {
    src: '/assets/aistudio/ewe_4397eeee.jfif',
    alt: 'Lagos State University (LASU) Official Crest',
    frameClass: 'bg-white border-sky-400/35',
  },
  OOU: {
    src: '/assets/aistudio/ewew_cedb696c.jfif',
    alt: 'Olabisi Onabanjo University (OOU) Official Crest',
    frameClass: 'bg-white border-purple-400/35',
  },
  YABATECH: {
    src: '/assets/aistudio/ewewew_6294bcca.jfif',
    alt: 'Yaba College of Technology (YABATECH) Official Crest',
    frameClass: 'bg-[#0B0C10] border-emerald-400/35',
  },
};

export function UniversityEmblem({ code, accent }: { code: string; accent: string }) {
  const upper = code.toUpperCase();
  const crest = CREST_IMAGE_MAP[upper];
  const [imgFailed, setImgFailed] = useState(false);

  if (crest && !imgFailed) {
    return (
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-0.5 ${crest.frameClass}`}
        title={crest.alt}
      >
        <img
          src={crest.src}
          alt={crest.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#121318] font-display text-xs font-bold tracking-wider"
      style={{ color: accent }}
      aria-label={`${code} emblem`}
    >
      <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none">
        <path
          d="M20 4L33 9V19C33 27.2 27.4 34.4 20 36.5C12.6 34.4 7 27.2 7 19V9L20 4Z"
          stroke={accent}
          strokeWidth="1.6"
          fill={accent}
          fillOpacity="0.1"
        />
        <text
          x="20"
          y="23"
          textAnchor="middle"
          fill="#F5F5F7"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="Outfit, sans-serif"
        >
          {code.slice(0, 4)}
        </text>
      </svg>
    </div>
  );
}
