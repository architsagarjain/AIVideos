import React from 'react';
import {Img, staticFile} from 'remotion';

// A full-frame background picture. scale 1 fills the frame; x and y (in px) move it; from/to mask it to a soft band at the bottom.
export const Plate: React.FC<{name: 'newyear' | 'wall' | 'mist' | 'sky' | 'yard'; scale?: number; x?: number; y?: number; blur?: number; opacity?: number; from?: number; to?: number}> = ({name, scale = 1, x = 0, y = 0, blur = 0, opacity = 1, from, to}) => {
  const mask = from === undefined ? undefined : `linear-gradient(to bottom, transparent ${from}%, #000 ${to}%)`;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity, maskImage: mask, WebkitMaskImage: mask}}>
      <Img src={staticFile(`bg/${name}.webp`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}} />
    </div>
  );
};
