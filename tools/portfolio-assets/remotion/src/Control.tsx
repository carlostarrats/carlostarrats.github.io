import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/IBMPlexMono';
import {Beat, FontFaces, Phone, Tap, easeOut, prog} from './shared';

const {fontFamily: mono} = loadFont('normal', {weights: ['400', '600'], subsets: ['latin']});

// Control pilot: one phone on Control's coral, doing a few things in a row.
// The setup, ring and model-download screens are the real app (Simulator
// captures at 600x1304, shown at half size). The chat is rebuilt in code
// from the app's own chat screen so it can type and answer on cue.

const FIELD = '#F0F0F0';
const SW = 300; // screen width in the frame
const S = SW / 600; // capture px -> screen px

const Clip: React.FC<{src: string; from: number}> = ({src, from}) => (
  <OffthreadVideo
    src={staticFile(src)}
    startFrom={from}
    muted
    style={{width: SW, height: SW * (1304 / 600), display: 'block'}}
  />
);

const Q = 'What can you do offline?';
const A: Array<Array<[string, boolean?]>> = [
  [['Everything runs on this phone.']],
  [],
  [['- '], ['Answer questions', true]],
  [['- '], ['Summarize your files', true]],
  [['- '], ['Draft and rewrite text', true]],
  [],
  [['No connection needed. Nothing']],
  [['leaves the device.']],
];

const Chat: React.FC = () => {
  const f = useCurrentFrame(); // local to the chat sequence
  const typed = Math.max(0, Math.min(Q.length, Math.floor((f - 8) / 1.6)));
  const sent = f >= 52;
  const bubble = prog(f, 54, 12);
  // answer streams in word by word
  const shown = Math.max(0, Math.floor((f - 70) / 1.15));
  let count = 0;
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill style={{background: '#1C1C1C', fontFamily: mono, color: '#E8E8E8'}}>
      <div style={{position: 'absolute', top: 16, left: 36, fontFamily: '-apple-system, Helvetica', fontWeight: 600, fontSize: 12, color: '#fff'}}>9:41</div>
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 16,
          right: 16,
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 8,
          letterSpacing: '0.04em',
          color: '#8C8C8C',
        }}
      >
        <span>▢ {sent ? '9:41 AM' : 'INTERFACE'}</span>
        <span style={{color: '#E8A33D', fontSize: 11, lineHeight: '9px'}}>×</span>
      </div>

      {sent && (
        <div
          style={{
            position: 'absolute',
            top: 92,
            right: 16,
            padding: '7px 9px',
            background: '#2B2B2B',
            borderRadius: 4,
            fontSize: 9.5,
            color: '#A3A3A3',
            opacity: bubble,
            transform: `translateY(${(1 - bubble) * 10}px)`,
          }}
        >
          {Q}
        </div>
      )}

      <div style={{position: 'absolute', top: 134, left: 16, right: 22, fontSize: 10.5, lineHeight: '17px'}}>
        {A.map((line, i) => (
          <div key={i} style={{minHeight: 17}}>
            {line.map(([t, bold], j) =>
              t.split(' ').map((w, k) => {
                count++;
                if (count > shown) return null;
                return (
                  <span key={`${j}-${k}`} style={{fontWeight: bold ? 600 : 400, color: bold ? '#FFFFFF' : '#DADADA'}}>
                    {w}
                    {k < t.split(' ').length - 1 || t.endsWith(' ') ? ' ' : ''}
                  </span>
                );
              }),
            )}
          </div>
        ))}
      </div>

      {/* input */}
      <div style={{position: 'absolute', left: 14, right: 14, bottom: 46, display: 'flex', gap: 8, alignItems: 'center'}}>
        <span style={{color: '#8C8C8C', fontSize: 14, width: 18, textAlign: 'center'}}>+</span>
        <div
          style={{
            flex: 1,
            height: 30,
            background: '#2B2B2B',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            padding: '0 8px',
            fontSize: 9.5,
            color: !sent && typed > 0 ? '#9FB4FF' : '#6E6E6E',
          }}
        >
          {!sent && typed > 0 ? Q.slice(0, typed) : 'Ask anything…'}
          {!sent && caret && <span style={{width: 1, height: 12, background: '#7F9CFF', marginLeft: 1}} />}
          {!sent && typed === Q.length && (
            <span
              style={{
                marginLeft: 'auto',
                width: 18,
                height: 18,
                borderRadius: 3,
                background: '#7B8FE0',
                color: '#fff',
                fontSize: 11,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ↑
            </span>
          )}
        </div>
      </div>
      <Tap x={258} y={652 - 46 - 15} at={48} />
    </AbsoluteFill>
  );
};

export const ControlReel: React.FC = () => {
  const f = useCurrentFrame();
  // the models sheet rises over the chat
  const sheet = prog(f, 335, 20, easeOut);
  const zoom = interpolate(f, [0, 420], [1, 1.025]);
  const phoneX = 1376 - 300 - 26 - 250; // right of center
  return (
    <AbsoluteFill style={{background: FIELD, fontFamily: 'TASA Orbiter'}}>
      <FontFaces />

      <div style={{position: 'absolute', left: 96, top: 380, width: 660, height: 120, fontSize: 44, lineHeight: '50px', letterSpacing: '-0.04em', color: '#151515'}}>
        <Beat from={4} to={122}>Runs entirely on your iPhone.</Beat>
        <Beat from={124} to={198}>No account. No cloud.</Beat>
        <Beat from={200} to={333}>Ask anything, offline.</Beat>
        <Beat from={335} to={420}>Pick a model. Download once.</Beat>
      </div>

      <Phone screenW={SW} style={{left: phoneX, top: (820 - 678) / 2, transform: `scale(${zoom})`}}>
        <Sequence from={0} durationInFrames={80}>
          <Clip src="control-hd/raw.mp4" from={4 * 30} />
        </Sequence>
        <Sequence from={80} durationInFrames={45}>
          <Clip src="control-hd/raw.mp4" from={14 * 30} />
          <Tap x={300 * S} y={1152 * S} at={32} />
        </Sequence>
        <Sequence from={125} durationInFrames={75}>
          <Clip src="control-hd/raw.mp4" from={24 * 30} />
          <Tap x={300 * S} y={1132 * S} at={60} />
        </Sequence>
        <Sequence from={200} durationInFrames={220}>
          <Chat />
        </Sequence>
        <Sequence from={330} durationInFrames={90}>
          <AbsoluteFill style={{transform: `translateY(${(1 - sheet) * 100}%)`}}>
            <Clip src="control-hd/download.mp4" from={6 * 30} />
          </AbsoluteFill>
        </Sequence>
      </Phone>
    </AbsoluteFill>
  );
};
