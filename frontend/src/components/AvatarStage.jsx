import React, { useRef, useEffect } from 'react';

const PARTICLES = Array.from({ length: 12 }, (_, i) => i);

const AvatarStage = ({ avatar, speaking, listening }) => {
    const canvasRef = useRef(null);

    // Animated sound bars for speaking
    const SoundBars = () => (
        <div className="flex items-end justify-center gap-[3px] h-7" style={{ color: '#4f6ef7' }}>
            {['bar1', 'bar2', 'bar3', 'bar4', 'bar5'].map((b, i) => (
                <div key={i} className={`sound-bar ${b}`} style={{ height: '6px' }} />
            ))}
        </div>
    );

    return (
        <div className="relative flex flex-col items-center justify-center select-none" style={{ width: 280, height: 320 }}>
            {/* Starfield background */}
            {PARTICLES.map((i) => (
                <div
                    key={i}
                    className="absolute rounded-full bg-white"
                    style={{
                        width: Math.random() > 0.7 ? 3 : 2,
                        height: Math.random() > 0.7 ? 3 : 2,
                        top: `${10 + Math.random() * 85}%`,
                        left: `${5 + Math.random() * 90}%`,
                        animation: `twinkle ${1.5 + Math.random() * 2}s ease-in-out infinite`,
                        animationDelay: `${Math.random() * 2}s`,
                        opacity: 0.2,
                    }}
                />
            ))}

            {/* Outer glowing orbit ring */}
            <div
                className="absolute rounded-full border border-blue-500/10"
                style={{ width: 240, height: 240, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}
            >
                {/* Orbiting dot */}
                {(speaking || listening) && (
                    <div
                        className="absolute w-2 h-2 rounded-full"
                        style={{
                            background: speaking ? '#4f6ef7' : '#22c55e',
                            top: '50%', left: '50%',
                            marginTop: -4, marginLeft: -4,
                            boxShadow: speaking
                                ? '0 0 8px 2px rgba(79,110,247,0.8)'
                                : '0 0 8px 2px rgba(34,197,94,0.8)',
                            animation: 'orbit 3s linear infinite',
                        }}
                    />
                )}
            </div>

            {/* Sonar rings */}
            {listening && (
                <>
                    <div className="sonar absolute rounded-full border-2 border-green-500/40"
                        style={{ width: 140, height: 140, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                    <div className="sonar-2 absolute rounded-full border-2 border-green-500/20"
                        style={{ width: 140, height: 140, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                </>
            )}

            {/* Speaking glow */}
            {speaking && (
                <div
                    className="absolute rounded-full"
                    style={{
                        width: 160, height: 160,
                        top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                        background: 'radial-gradient(circle, rgba(79,110,247,0.25) 0%, transparent 70%)',
                        animation: 'pulse 1s ease-in-out infinite',
                    }}
                />
            )}

            {/* Avatar image */}
            <div
                className="relative z-10 rounded-full overflow-hidden shadow-2xl"
                style={{
                    width: 140, height: 140, 
                    border: speaking
                        ? '3px solid rgba(79,110,247,0.8)'
                        : listening
                            ? '3px solid rgba(34,197,94,0.8)'
                            : '3px solid rgba(255,255,255,0.1)',
                    boxShadow: speaking
                        ? '0 0 30px rgba(79,110,247,0.5), inset 0 0 20px rgba(79,110,247,0.1)'
                        : listening
                            ? '0 0 30px rgba(34,197,94,0.4)'
                            : '0 8px 40px rgba(0,0,0,0.6)',
                    transition: 'border 0.4s, box-shadow 0.4s',
                }}
            >
                <img
                    src={avatar.image}
                    alt={avatar.name}
                    className={speaking ? 'avatar-talking w-full h-full object-cover' : 'w-full h-full object-cover'}
                    style={{ transition: 'filter 0.4s' }}
                />
                {/* Scan line on speaking */}
                {speaking && (
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{ overflow: 'hidden' }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                width: '100%',
                                height: 2,
                                background: 'linear-gradient(90deg, transparent, rgba(79,110,247,0.5), transparent)',
                                animation: 'scan 2s linear infinite',
                            }}
                        />
                    </div>
                )}
            </div>

            {/* Name + Role */}
            <div className="relative z-10 mt-5 text-center">
                <p className="font-black text-lg text-white tracking-wide">{avatar.name}</p>
                <p className="text-[11px] font-bold uppercase tracking-widest text-blue-400 opacity-70">{avatar.role}</p>
            </div>

            {/* Sound bars or status */}
            <div className="relative z-10 mt-3 h-8 flex items-center justify-center">
                {speaking ? (
                    <SoundBars />
                ) : listening ? (
                    <div className="flex items-center gap-2 text-green-400">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Listening…</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 opacity-30">
                        <div className="w-2 h-2 rounded-full bg-white" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Standby</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AvatarStage;
