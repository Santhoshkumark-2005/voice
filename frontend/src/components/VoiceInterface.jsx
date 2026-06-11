import React, { useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';

const VoiceInterface = ({ onInput, isListening, setIsListening, speaking }) => {
    const recognition = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('SpeechRecognition not supported');
            return;
        }
        recognition.current = new SpeechRecognition();
        recognition.current.continuous = false;
        recognition.current.interimResults = false;
        recognition.current.lang = 'en-US';

        recognition.current.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            onInput(transcript);
            setIsListening(false);
        };

        recognition.current.onerror = () => setIsListening(false);
        recognition.current.onend = () => setIsListening(false);
    }, [onInput, setIsListening]);

    const toggle = () => {
        if (isListening) {
            recognition.current?.stop();
            setIsListening(false);
        } else {
            window.speechSynthesis?.cancel();
            try {
                recognition.current?.start();
                setIsListening(true);
            } catch (e) { console.error(e); }
        }
    };

    return (
        <div className="flex flex-col items-center gap-4">
            {/* Button */}
            <div className="relative flex items-center justify-center" style={{ width: 80, height: 80 }}>
                {/* Sonar rings */}
                {isListening && (
                    <>
                        <div className="sonar absolute w-full h-full rounded-full" style={{ border: '2px solid rgba(34,197,94,0.5)' }} />
                        <div className="sonar-2 absolute w-full h-full rounded-full" style={{ border: '2px solid rgba(34,197,94,0.3)' }} />
                    </>
                )}

                <button
                    onClick={toggle}
                    disabled={speaking}
                    style={{
                        width: 72, height: 72, borderRadius: '50%',
                        background: isListening
                            ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                            : speaking
                                ? 'rgba(30,32,60,0.8)'
                                : 'linear-gradient(135deg, #4f6ef7, #3b5bdb)',
                        border: speaking ? '2px solid rgba(79,110,247,0.3)' : '2px solid transparent',
                        boxShadow: isListening
                            ? '0 0 30px rgba(34,197,94,0.5), 0 8px 25px rgba(0,0,0,0.4)'
                            : speaking
                                ? 'none'
                                : '0 0 30px rgba(79,110,247,0.4), 0 8px 25px rgba(0,0,0,0.4)',
                        cursor: speaking ? 'not-allowed' : 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.4s cubic-bezier(.34,1.56,.64,1)',
                        transform: isListening ? 'scale(1.08)' : 'scale(1)',
                        opacity: speaking ? 0.5 : 1,
                    }}
                >
                    {isListening
                        ? <MicOff className="w-7 h-7 text-white" />
                        : <Mic className="w-7 h-7 text-white" />
                    }
                </button>
            </div>

            {/* Status text */}
            <div className="text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em]" style={{
                    color: isListening ? '#22c55e' : speaking ? '#4f6ef7' : '#475569',
                }}>
                    {isListening ? '● Recording' : speaking ? '◉ Speaking' : '○ Press to Talk'}
                </p>
            </div>
        </div>
    );
};

export default VoiceInterface;
<motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
    className="absolute inset-2 border-2 border-blue-500/20 rounded-xl"
/>
                    )}
                </motion.button >
            </div >

    {/* Futuristic Label */ }
    < div className = "flex flex-col items-center gap-1.5 overflow-hidden h-10" >
        <AnimatePresence mode="wait">
            {isListening ? (
                <motion.div
                    key="lit"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="text-[10px] font-black uppercase tracking-[0.4em] text-green-500"
                >
                    Listening for voice...
                </motion.div>
            ) : (
                <motion.div
                    key="id"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className={`text-[10px] font-black uppercase tracking-[0.4em] ${speaking ? 'text-blue-400' : 'text-gray-500 opacity-60'}`}
                >
                    {speaking ? 'Nexus active' : 'Link ready'}
                </motion.div>
            )}
        </AnimatePresence>
            </div >
        </div >
    );
};

export default VoiceInterface;
