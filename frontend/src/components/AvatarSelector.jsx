import React from 'react';

const AvatarSelector = ({ onSelect, onHover }) => {
    const avatars = [
        {
            id: 'male', name: 'Alex',
            image: '/assets/male_avatar.png',
            role: 'Professional Assistant',
            bio: 'Precise, reliable, task-focused.',
            gradient: 'from-blue-600/20 to-indigo-800/20',
            ring: 'rgba(79,110,247,0.7)',
            glow: 'rgba(79,110,247,0.3)',
        },
        {
            id: 'female', name: 'Sophia',
            image: '/assets/female_avatar.png',
            role: 'Support Specialist', 
            
            bio: 'Empathetic, creative, supportive.',
            gradient: 'from-purple-600/20 to-pink-800/20',
            ring: 'rgba(168,85,247,0.7)',
            glow: 'rgba(168,85,247,0.3)',
        },
    ];

    return (
        <div className="flex flex-col items-center justify-center w-full px-4 py-12 min-h-screen">
            {/* Header */}
            <div className="text-center mb-16">
                <div className="inline-block mb-4 px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.3em] text-blue-400 bg-blue-500/10 border border-blue-500/20">
                    AI Voice Assistant
                </div>
                <h1 className="text-6xl font-black tracking-tight text-white mb-4 leading-none">
                    Choose Your <br />
                    <span style={{ background: 'linear-gradient(135deg, #4f6ef7, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        AI Companion
                    </span>
                </h1>
                <p className="text-gray-500 text-base max-w-md mx-auto font-medium">
                    Select a persona. They will guide you, remember you, and assist you with anything — using your voice.
                </p>
            </div>

            {/* Avatar Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
                {avatars.map((avatar) => (
                    <div
                        key={avatar.id}
                        className="group relative cursor-pointer"
                        onMouseEnter={() => onHover && onHover(`Hi there! I am ${avatar.name}. I'd love to be your assistant. Click to choose me!`, avatar)}
                        onClick={() => onSelect(avatar)}
                    >
                        {/* Glow border effect */}
                        <div
                            className="absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                            style={{ background: `linear-gradient(135deg, ${avatar.ring}, transparent, ${avatar.ring})` }}
                        />

                        <div
                            className={`relative bg-gradient-to-br ${avatar.gradient} rounded-3xl p-8 border border-white/5 flex flex-col items-center gap-5 overflow-hidden transition-transform duration-500 group-hover:-translate-y-2`}
                            style={{ background: 'rgba(13,14,31,0.95)' }}
                        >
                            {/* Background glow blob */}
                            <div
                                className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full opacity-20 blur-3xl group-hover:opacity-40 transition-opacity duration-500 -translate-y-1/2"
                                style={{ background: avatar.glow }}
                            />

                            {/* Avatar Image */}
                            <div className="relative z-10">
                                <div className="relative">
                                    {/* Pulsing ring on hover */}
                                    <div
                                        className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse"
                                        style={{ background: avatar.glow, filter: 'blur(12px)' }}
                                    />
                                    <img
                                        src={avatar.image}
                                        alt={avatar.name}
                                        className="w-28 h-28 rounded-full object-cover relative z-10 transition-transform duration-500 group-hover:scale-105"
                                        style={{
                                            border: `3px solid ${avatar.ring}`,
                                            boxShadow: `0 0 30px ${avatar.glow}`,
                                        }}
                                    />
                                    {/* Live dot */}
                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 shadow-lg" style={{ borderColor: 'var(--color-card)' }}>
                                        <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                    </div>
                                </div>
                            </div>

                            {/* Info */}
                            <div className="text-center z-10">
                                <h3 className="text-2xl font-black text-white">{avatar.name}</h3>
                                <p className="text-[10px] font-black uppercase tracking-[0.25em] mt-1" style={{ color: avatar.id === 'male' ? '#4f6ef7' : '#a855f7' }}>
                                    {avatar.role}
                                </p>
                                <p className="text-gray-500 text-sm mt-3 font-medium">{avatar.bio}</p>
                            </div>

                            {/* CTA */}
                            <button
                                className="relative z-10 w-full py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest border border-white/10 transition-all duration-300 group-hover:text-white"
                                style={{
                                    background: 'rgba(255,255,255,0.05)',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = avatar.id === 'male'
                                        ? 'linear-gradient(135deg, #4f6ef7, #3b5bdb)'
                                        : 'linear-gradient(135deg, #a855f7, #7c3aed)';
                                    e.currentTarget.style.borderColor = 'transparent';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                                }}
                            >
                                Talk to {avatar.name} →
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <p className="mt-12 text-gray-600 text-[11px] font-bold uppercase tracking-widest">
                Voice · Memory · Intelligence
            </p>
        </div>
    );
};

export default AvatarSelector;
