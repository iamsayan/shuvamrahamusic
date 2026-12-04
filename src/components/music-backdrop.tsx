import { Fretboard, GuitarRosette } from '@/components/backdrop-art';

import {
  LuAudioWaveform,
  LuDisc3,
  LuGuitar,
  LuMusic,
  LuMusic2,
  LuMusic3,
  LuMusic4,
} from 'react-icons/lu';

/**
 * Site-wide decorative layer: six guitar strings that get "strummed" by a
 * light sweep every few seconds, plus faint floating notes and instruments.
 * Pure CSS (server component, no JS); works in both themes because it only
 * uses the theme-aware `white` ink and accent scales.
 */

// High e → low E: thinner plain strings on top, thicker wound strings below
const STRINGS = [
  { height: 'h-px', tone: 'via-white/8', delay: '[animation-delay:0s]' },
  { height: 'h-px', tone: 'via-white/8', delay: '[animation-delay:0.07s]' },
  {
    height: 'h-[1.5px]',
    tone: 'via-white/8',
    delay: '[animation-delay:0.14s]',
  },
  {
    height: 'h-[1.5px]',
    tone: 'via-amber-200/10',
    delay: '[animation-delay:0.21s]',
  },
  {
    height: 'h-[2px]',
    tone: 'via-amber-200/10',
    delay: '[animation-delay:0.28s]',
  },
  {
    height: 'h-[2.5px]',
    tone: 'via-amber-200/10',
    delay: '[animation-delay:0.35s]',
  },
];

const NOTES = [
  {
    Icon: LuMusic,
    className: 'top-[14%] left-[6%] size-7 text-cyan-400/15 animate-float-1',
  },
  {
    Icon: LuMusic2,
    className: 'top-[30%] right-[7%] size-9 text-violet-400/15 animate-float-2',
  },
  {
    Icon: LuMusic3,
    className:
      'top-[58%] left-[12%] size-6 text-amber-400/15 animate-float-3 hidden sm:block',
  },
  {
    Icon: LuMusic4,
    className:
      'top-[72%] right-[18%] size-8 text-cyan-400/12 animate-float-1 hidden md:block',
  },
  {
    Icon: LuMusic,
    className:
      'top-[44%] left-[46%] size-5 text-white/6 animate-float-2 hidden lg:block',
  },
  {
    Icon: LuMusic2,
    className:
      'top-[8%] right-[34%] size-6 text-white/6 animate-float-3 hidden md:block',
  },
  {
    Icon: LuAudioWaveform,
    className:
      'top-[86%] left-[30%] size-10 text-cyan-400/10 animate-float-2 hidden sm:block',
  },
];

export default function MusicBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Large instrument art, very faint */}
      <LuGuitar className="light:opacity-25 absolute -right-16 -bottom-10 size-80 -rotate-12 text-white/6 md:size-[28rem]" />

      {/* Sound-hole rosette mandala, slowly turning */}
      <GuitarRosette className="light:opacity-50 absolute top-[38%] -left-44 size-[26rem] animate-[spin_120s_linear_infinite_reverse] text-white/6 motion-reduce:animate-none md:-left-56 md:size-[38rem]" />

      {/* Fretboard along the right edge (large screens) */}
      <Fretboard className="light:opacity-60 absolute top-[6%] right-10 hidden h-[52vh] rotate-[8deg] text-white/5 xl:block" />
      <LuDisc3 className="light:opacity-50 absolute -top-20 -left-20 size-72 animate-[spin_60s_linear_infinite] text-white/3 motion-reduce:animate-none md:size-96" />

      {/* Floating notes */}
      {NOTES.map(({ Icon, className }, idx) => (
        <Icon
          key={idx}
          className={`absolute motion-reduce:animate-none ${className}`}
        />
      ))}

      {/* Guitar strings with a periodic strum sweep */}
      <div className="absolute inset-x-[-10%] bottom-[14%] flex -rotate-[4deg] flex-col gap-3 sm:gap-4">
        {STRINGS.map(({ height, tone, delay }, idx) => (
          <div
            key={idx}
            className={`relative w-full overflow-hidden bg-linear-to-r from-transparent ${tone} to-transparent ${height}`}
          >
            <span
              className={`animate-string-strum absolute inset-y-0 left-0 w-1/5 bg-linear-to-r from-transparent via-cyan-300/40 to-transparent motion-reduce:hidden ${delay}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
