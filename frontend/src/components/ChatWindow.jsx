import React, { useEffect, useRef } from 'react';

const ChatWindow = ({ messages, loading, avatar }) => {
    const scrollRef = useRef(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    return (
        <div
            className="flex-1 overflow-y-auto flex flex-col gap-5 py-4 px-2"
            style={{ maxHeight: 'calc(100vh - 380px)', minHeight: 200 }}
        >
            {messages.length === 0 && !loading && (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-700 py-16">
                    <div className="text-5xl mb-4 opacity-30">💬</div>
                    <p className="text-[11px] font-black uppercase tracking-[0.3em]">Start speaking to begin</p>
                </div>
            )}

            {messages.map((msg, index) => (
                <div
                    key={index}
                    className={`msg-animate flex gap-3 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                >
                    {/* Avatar icon */}
                    <div className="flex-shrink-0 mt-1">
                        {msg.type === 'ai' ? (
                            <img
                                src={avatar?.image}
                                alt=""
                                className="w-8 h-8 rounded-full object-cover"
                                style={{ border: '2px solid rgba(79,110,247,0.5)' }}
                            />
                        ) : (
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-black"
                                style={{ background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.1)' }}
                            >
                                U
                            </div>
                        )}
                    </div>

                    {/* Bubble */}
                    <div className={`flex flex-col max-w-[75%] ${msg.type === 'user' ? 'items-end' : 'items-start'}`}>
                        <div
                            className="px-5 py-3 rounded-2xl text-[14px] font-medium leading-relaxed"
                            style={msg.type === 'user' ? {
                                background: 'linear-gradient(135deg, #4f6ef7, #3b5bdb)',
                                borderRadius: '18px 4px 18px 18px',
                                color: '#fff',
                                boxShadow: '0 4px 20px rgba(79,110,247,0.3)',
                            } : {
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.07)',
                                borderRadius: '4px 18px 18px 18px',
                                color: '#e2e8f0',
                            }}
                        >
                            {msg.text}
                        </div>
                        <span className="text-[10px] font-bold text-gray-600 mt-1.5 px-1 uppercase tracking-wider">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                </div>
            ))}

            {loading && (
                <div className="msg-animate flex gap-3">
                    <img
                        src={avatar?.image}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-1"
                        style={{ border: '2px solid rgba(79,110,247,0.5)' }}
                    />
                    <div
                        className="px-5 py-4 rounded-2xl flex items-center gap-2"
                        style={{
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.07)',
                            borderRadius: '4px 18px 18px 18px',
                        }}
                    >
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0s' }} />
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.4s' }} />
                    </div>
                </div>
            )}

            <div ref={scrollRef} />
        </div>
    );
};

export default ChatWindow;
className = "absolute inset-0 rounded-xl blur-md opacity-40"
style = {{ background: avatar.accent || '#4f6ef7' }}
                            />
    < img
src = { avatar?.image }
alt = ""
className = "w-9 h-9 rounded-xl object-cover relative z-10 border border-white/10"
    />
                        </div >
    <div className="glass-panel px-6 py-4 rounded-2xl rounded-tl-none border-white/5 flex items-center gap-2">
        <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-blue-500" />
    </div>
                    </motion.div >
                )}
            </AnimatePresence >

    <div ref={scrollRef} />
        </div >
    );
};

export default ChatWindow;
