'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Props {
  images: string[];
  name: string;
  featured?: boolean;
  discount?: number;
}

export default function ProductImageGallery({ images, name, featured, discount }: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const validImages = images?.filter(Boolean) || [];
  const activeImage = validImages[activeIdx];

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div
        className="relative aspect-square bg-white dark:bg-slate-700 rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-600 cursor-zoom-in group"
        onClick={() => setZoomed(true)}
      >
        {activeImage ? (
          <Image
            src={activeImage}
            alt={`${name} - image ${activeIdx + 1}`}
            fill
            className="object-contain p-6 transition-transform duration-300 group-hover:scale-105"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-8xl">📦</div>
        )}

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {featured && (
            <span className="badge-featured">⭐ Editor's Choice</span>
          )}
          {discount && discount >= 10 && (
            <span className="badge-deal">{discount}% OFF</span>
          )}
        </div>

        {/* Zoom hint */}
        <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
          🔍 Click to zoom
        </div>

        {/* Navigation arrows for multiple images */}
        {validImages.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); setActiveIdx(i => (i - 1 + validImages.length) % validImages.length); }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 dark:bg-slate-800/80 rounded-full flex items-center justify-center shadow text-gray-600 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-slate-700"
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setActiveIdx(i => (i + 1) % validImages.length); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 dark:bg-slate-800/80 rounded-full flex items-center justify-center shadow text-gray-600 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-slate-700"
              aria-label="Next image"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {validImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {validImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIdx(i)}
              className={`relative w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                i === activeIdx
                  ? 'border-orange-500 shadow-md scale-105'
                  : 'border-gray-100 dark:border-slate-600 hover:border-orange-300'
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image
                src={img}
                alt={`${name} thumbnail ${i + 1}`}
                fill
                className="object-contain p-1"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Image counter */}
      {validImages.length > 1 && (
        <p className="text-center text-xs text-gray-400 dark:text-slate-500">
          {activeIdx + 1} / {validImages.length} images
        </p>
      )}

      {/* Lightbox / zoom modal */}
      {zoomed && activeImage && (
        <div
          className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <button
            className="absolute top-4 right-4 text-white text-3xl w-10 h-10 flex items-center justify-center hover:bg-white/20 rounded-full transition-colors"
            onClick={() => setZoomed(false)}
            aria-label="Close zoom"
          >
            ×
          </button>
          <div className="relative w-full max-w-2xl aspect-square" onClick={e => e.stopPropagation()}>
            <Image
              src={activeImage}
              alt={name}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 672px"
            />
          </div>
          {validImages.length > 1 && (
            <div className="absolute bottom-6 flex gap-2">
              {validImages.map((_, i) => (
                <button
                  key={i}
                  onClick={e => { e.stopPropagation(); setActiveIdx(i); }}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${i === activeIdx ? 'bg-white' : 'bg-white/40 hover:bg-white/70'}`}
                  aria-label={`Image ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
