import React, { useState, useEffect, useRef } from 'react';
import { apiService } from './services/api.service';

/* ── colours ── */
const BG = '#07080f', SURFACE = '#0d0f1e', CARD = '#10122a',
    BORDER = 'rgba(255,255,255,0.07)', BLUE = '#4f6ef7',
    PURPLE = '#a855f7', GREEN = '#22c55e', TEXT = '#e2e8f0', MUTED = '#64748b';

/* ── avatars ── */
const AVATARS = [
    { id: 'male', name: 'Alex', image: '/assets/male_avatar.png', role: 'AI Assistant', color: BLUE, bio: 'Precise & professional' },
    { id: 'female', name: 'Sophia', image: '/assets/female_avatar.png', role: 'Support AI', color: PURPLE, bio: 'Warm & empathetic' },
];

/* ─────────────────── SPEECH ENGINE ──────────────────────────────────────────
   Problem: speechSynthesis is blocked unless called from a user-gesture.
   Fix: On first user click anywhere, we call speechSynthesis.speak() with an
   empty utterance to "unlock" the engine. After that, it works from anywhere
   including inside async callbacks.
────────────────────────────────────────────────────────────────────────────── */
let ttsUnlocked = false;
let globalVoices = [];

// Pre-load voices immediately
if (typeof window !== 'undefined' && window.speechSynthesis) {
    globalVoices = window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
        globalVoices = window.speechSynthesis.getVoices();
        console.log(`[TTS] Voices loaded: ${globalVoices.length} available.`);
    };
}

function unlockTTS() {
    if (ttsUnlocked) return;
    const s = window.speechSynthesis;
    if (!s) return;
    const u = new SpeechSynthesisUtterance('');
    u.volume = 0;
    s.speak(u);
    ttsUnlocked = true;
    console.log('[TTS] Engine Unlocked');
}

function tts(text, female, onStart, onEnd) {
    const synth = window.speechSynthesis;
    if (!synth) { onEnd && onEnd(); return; }

    synth.resume();
    synth.cancel();

    // Detect if text contains Tamil characters
    const isTamil = /[\u0B80-\u0BFF]/.test(text);

    requestAnimationFrame(() => {
        const u = new SpeechSynthesisUtterance(text);
        u.volume = 1;

        // Force a discovery update if list is still empty
        if (globalVoices.length === 0) globalVoices = synth.getVoices();

        if (isTamil) {
            u.lang = 'ta-IN';
            const taVoices = globalVoices.filter(v => v.lang.startsWith('ta') || v.name.toLowerCase().includes('tamil'));
            
            // Comprehensive Tamil Gender Map
            const maleT = ['Valluvar', 'Karthik', 'Google Tamil Male', 'Microsoft Valluvar', 'Rishi', 'Kannan'];
            const femT = ['Heera', 'Pallavi', 'Google Tamil Female', 'Microsoft Pallavi', 'Microsoft Heera', 'Vani', 'Lekha'];
            
            const list = female ? femT : maleT;
            let pick = list.reduce((f, n) => f || taVoices.find(v => v.name.toLowerCase().includes(n.toLowerCase())), null);
            
            // If no gendered match, fallback to any Tamil voice but adjust parameters heavily
            u.voice = pick || taVoices[0];
            
            // Check if we actually found a voice with the target gender in its name
            const foundGendered = pick && pick.name.toLowerCase().includes(female ? 'female' : 'male');
            
            u.pitch = female ? 1.25 : 0.55; 
            u.rate = female ? 1.0 : 0.85;

            console.log(`[TTS] Tamil (${female ? 'F' : 'M'}): Picked "${u.voice?.name || 'Default'}" (P:${u.pitch}, R:${u.rate})`);
        } else {
            u.lang = 'en-US';
            const femV = ['Samantha', 'Zira', 'Microsoft Zira', 'Google US English Female', 'Susan', 'Victoria', 'Karen', 'Me-Joy', 'Linda'];
            const malV = ['David', 'Daniel', 'Microsoft David', 'Google US English Male', 'Microsoft Mark', 'Mark', 'Alex', 'Ravi', 'Arthur'];
            
            const list = female ? femV : malV;
            const pick = list.reduce((f, n) => f || globalVoices.find(v => v.name.toLowerCase().includes(n.toLowerCase())), null)
                || globalVoices.find(v => {
                    const n = v.name.toLowerCase();
                    return female ? (n.includes('female') || n.includes('girl')) : (n.includes('male') || n.includes('boy'));
                });
            
            u.voice = pick || globalVoices.find(v => v.lang.startsWith('en')) || globalVoices[0];
            u.pitch = female ? 1.15 : 0.8;
            u.rate = 1.0;
            console.log(`[TTS] English (${female ? 'F' : 'M'}): Picked "${u.voice?.name || 'Default'}" (P:${u.pitch})`);
        }

        u.onstart = () => { onStart && onStart(); };
        u.onend = () => { onEnd && onEnd(); };
        u.onerror = (e) => { if (e.error !== 'interrupted') console.warn('[TTS Error]:', e.error); onEnd && onEnd(); };

        synth.speak(u);

        // Chrome stall workaround
        const kick = setInterval(() => {
            if (!synth.speaking) { clearInterval(kick); return; }
            synth.pause(); synth.resume();
        }, 5000);
    });
}

/* ─────────────────── STEP CONSTANTS ─────────────────────────────────────── */

const STEP = { SELECT: 0, NAME: 1, PHONE: 2, EMAIL: 3, CHAT: 4 };

/* ═══════════════════════════════════════════════════════════════════════
   APP
═══════════════════════════════════════════════════════════════════════ */
export default function App() {
    const [step, setStep] = useState(STEP.SELECT);
    const [avatar, setAvatar] = useState(null);
    const [user, setUser] = useState(null);
    const [msgs, setMsgs] = useState([]);
    const [hist, setHist] = useState([]);
    const [listen, setListen] = useState(false);
    const [speak, setSpeak] = useState(false);   // speaking state
    const [load, setLoad] = useState(false);
    const [typed, setTyped] = useState('');
    const [reg, setReg] = useState({ name: '', phone: '', email: '' });
    const [bar, setBar] = useState(false);
    const [lang, setLang] = useState('en-US'); // en-US or ta-IN

    // refs — keep in sync so async callbacks always read current values
    const stepRef = useRef(STEP.SELECT);
    const avatarRef = useRef(null);
    const recRef = useRef(null);
    const scrollRef = useRef(null);
    const regRef = useRef({ name: '', phone: '', email: '' });   // mirrors reg state

    /* sync helpers */
    function goStep(s) { setStep(s); stepRef.current = s; }
    function goAv(a) { setAvatar(a); avatarRef.current = a; }
    function goReg(updater) {
        setReg(prev => {
            const next = updater(prev);
            regRef.current = next;   // keep ref in sync
            return next;
        });
    }

    /* ── preload voices on mount ── */
    useEffect(() => {
        const s = window.speechSynthesis;
        if (!s) return;
        s.getVoices();
        s.addEventListener('voiceschanged', () => s.getVoices());
    }, []);

    /* ── setup SpeechRecognition once ── */
    useEffect(() => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) return;
        const r = new SR();
        r.continuous = false; r.interimResults = false;
        r.lang = lang; // Use dynamic language from state
        r.onresult = (e) => { setListen(false); handleInput(e.results[0][0].transcript); };
        r.onerror = (e) => { console.error('SR Error:', e.error); setListen(false); };
        r.onend = () => setListen(false);
        recRef.current = r;
    }, [lang]); // Re-initialize when language changes

    /* ── auto-scroll ── */
    useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, load]);

    /* ── say text + add to chat ── */
    function aiSay(text) {
        setMsgs(p => [...p, { text, role: 'ai', ts: new Date() }]);
        const av = avatarRef.current;
        // unlockTTS ensures engine works even after async await
        unlockTTS();
        tts(text, av?.id === 'female', () => setSpeak(true), () => setSpeak(false));
    }

    /* ── select avatar ── */
    function selectAvatar(av) {
        // MUST unlock here — this is the first real click gesture
        unlockTTS();
        goAv(av);
        goStep(STEP.NAME);
        const msg = `Hello! Welcome. I am ${av.name}. What is your name?`;
        setMsgs([{ text: msg, role: 'ai', ts: new Date() }]);
        tts(msg, av.id === 'female', () => setSpeak(true), () => setSpeak(false));
    }

    /* ── state machine for user input ── */
    async function handleInput(raw) {
        const text = (raw || '').trim();
        if (!text) return;
        setMsgs(p => [...p, { text, role: 'user', ts: new Date() }]);

        if (stepRef.current === STEP.NAME) {
            setLoad(true);
            try {
                const { data } = await apiService.checkUser(text);
                if (data.exists) {
                    setUser(data.user);
                    aiSay(`Welcome back, ${data.user.name}! How can I help you today?`);
                    goStep(STEP.CHAT);
                    apiService.getConversations(data.user.id).then(r => setHist(r.data)).catch(() => { });
                } else {
                    // goReg keeps regRef in sync so next async step sees updated value
                    goReg(p => ({ ...p, name: text }));
                    aiSay("You're a new user! Please tell me your 10-digit phone number.");
                    goStep(STEP.PHONE);
                }
            } catch (err) {
                const msg = err?.response?.data?.error || "Sorry, I couldn't process that. Please try again.";
                aiSay(msg);
            }
            finally { setLoad(false); }

        } else if (stepRef.current === STEP.PHONE) {
            const phone = text.replace(/\D/g, '');
            if (/^\d{10}$/.test(phone)) {
                // goReg keeps regRef in sync
                goReg(p => ({ ...p, phone }));
                aiSay("Got it! Now please tell me your email address.");
                goStep(STEP.EMAIL);
            } else {
                aiSay("I need exactly 10 digits. Please try again.");
            }

        } else if (stepRef.current === STEP.EMAIL) {
            const email = text.toLowerCase().replace(/\s/g, '');
            if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setLoad(true);
                try {
                    // Use regRef.current (not stale reg state) + fresh email
                    const payload = { ...regRef.current, email };
                    console.log('Registering:', payload); // debug
                    const { data } = await apiService.registerUser(payload);
                    setUser(data.user);
                    aiSay(`You're all set, ${regRef.current.name}! How can I assist you today?`);
                    goStep(STEP.CHAT);
                } catch (err) {
                    const msg = err?.response?.data?.error || 'Registration failed';
                    aiSay(`${msg}. Please try again.`);
                }
                finally { setLoad(false); }
            } else {
                aiSay("That doesn't look like a valid email. Please try again.");
            }

        } else if (stepRef.current === STEP.CHAT) {
            setLoad(true);
            try {
                if (!user?.id) {
                    aiSay("I lost your session. Please click 'Sign Out' and tell me your name again.");
                    return;
                }
                const { data } = await apiService.askAI(text, user.id);
                aiSay(data.response);
                apiService.getConversations(user.id).then(r => setHist(r.data)).catch(() => { });
            } catch (err) {
                const is503 = err?.response?.status === 503;
                let msg = err?.response?.data?.error || "I'm having trouble connecting to my brain. Please try again.";
                
                if (is503) {
                    msg = "I'm currently a bit overwhelmed with requests. Please wait about 10 seconds and try again!";
                }
                
                console.error('AI Error:', err);
                aiSay(msg);
            }
            finally { setLoad(false); }
        }
    }

    /* ── mic toggle ── */
    function toggleMic() {
        if (listen) { recRef.current?.stop(); setListen(false); }
        else {
            window.speechSynthesis?.cancel(); setSpeak(false);
            try { recRef.current?.start(); setListen(true); }
            catch (e) { console.error(e); }
        }
    }

    /* ── text submit ── */
    function submitText(e) {
        e.preventDefault();
        const v = typed.trim();
        if (!v) return;
        setTyped('');
        handleInput(v);
    }

    /* ══════════════════════════════════════════════
       SCREEN A — Avatar Selection
    ══════════════════════════════════════════════ */
    if (step === STEP.SELECT) return (
        <div onClick={unlockTTS} style={{ minHeight: '100vh', background: BG, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' }}>
            {/* blobs */}
            <div style={{ position: 'fixed', top: -80, left: -80, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(79,110,247,0.14) 0%,transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: -80, right: -80, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(168,85,247,0.12) 0%,transparent 70%)', pointerEvents: 'none' }} />

            {/* logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#4f6ef7,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18, color: '#fff' }}>N</div>
                <span style={{ fontSize: 22, fontWeight: 900, color: TEXT, letterSpacing: '-0.03em' }}>Nexus<span style={{ color: BLUE }}>.AI</span></span>
            </div>

            {/* heading */}
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <div style={{ display: 'inline-block', padding: '5px 16px', borderRadius: 99, background: 'rgba(79,110,247,0.1)', border: '1px solid rgba(79,110,247,0.25)', color: BLUE, fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: 16 }}>
                    AI Voice Assistant
                </div>
                <h1 style={{ fontSize: 44, fontWeight: 900, color: TEXT, letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: 12 }}>
                    Choose Your<br />
                    <span style={{ background: 'linear-gradient(135deg,#4f6ef7,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AI Companion</span>
                </h1>
                <p style={{ color: MUTED, fontSize: 14, fontWeight: 500 }}>Hover to hear · Click to begin</p>
            </div>

            {/* cards */}
            <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'nowrap', gap: 24, justifyContent: 'center', width: '100%', maxWidth: 800 }}>
                {AVATARS.map(av => (
                    <AvatarCard key={av.id} av={av}
                        onSelect={() => selectAvatar(av)}
                        onPreview={() => tts(`Hi there! I am ${av.name}. Click to choose me!`, av.id === 'female', () => setSpeak(true), () => setSpeak(false))}
                    />
                ))}
            </div>

            <p style={{ marginTop: 40, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3em', color: MUTED }}>Voice · Memory · Intelligence</p>

            {/* Test voice button */}
            <button
                onClick={() => {
                    unlockTTS();
                    tts('Hello! I am your AI assistant. I am ready to help you.', false, () => setSpeak(true), () => setSpeak(false));
                }}
                style={{ marginTop: 20, padding: '10px 24px', borderRadius: 99, border: `1px solid ${BORDER}`, background: 'rgba(255,255,255,0.05)', color: MUTED, fontSize: 12, fontWeight: 700, cursor: 'pointer', letterSpacing: '0.15em', textTransform: 'uppercase' }}
            >
                🔊 Test Voice
            </button>
        </div>
    );

    /* ══════════════════════════════════════════════
       SCREEN B — Chat App
    ══════════════════════════════════════════════ */
    return (
        <div style={{ height: '100vh', display: 'flex', background: BG, overflow: 'hidden' }}>

            {/* sidebar */}
            <div style={{ width: bar ? 256 : 0, overflow: 'hidden', transition: 'width 0.3s', flexShrink: 0, background: SURFACE, borderRight: `1px solid ${BORDER}`, display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '18px 16px 12px', borderBottom: `1px solid ${BORDER}` }}>
                    <p style={{ fontSize: 10, fontWeight: 900, color: BLUE, textTransform: 'uppercase', letterSpacing: '0.3em' }}>History</p>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
                    {hist.length > 0 ? hist.slice().reverse().map(h => (
                        <div key={h.id} style={{ padding: '8px 11px', borderRadius: 10, marginBottom: 5, background: 'rgba(255,255,255,0.03)', border: `1px solid ${BORDER}` }}>
                            <p style={{ fontSize: 12, fontWeight: 600, color: TEXT, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.message}</p>
                            <p style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>{new Date(h.created_at).toLocaleDateString()}</p>
                        </div>
                    )) : (
                        <p style={{ fontSize: 11, color: MUTED, textAlign: 'center', marginTop: 32, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em' }}>No history yet</p>
                    )}
                </div>
            </div>

            {/* main column */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

                {/* header */}
                <div style={{ height: 56, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', background: 'rgba(13,15,30,0.95)', backdropFilter: 'blur(20px)', borderBottom: `1px solid ${BORDER}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {user && <button onClick={() => setBar(b => !b)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: MUTED, fontSize: 18 }}>{bar ? '◀' : '▶'}</button>}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#4f6ef7,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13, color: '#fff' }}>N</div>
                            <span style={{ fontSize: 16, fontWeight: 900, color: TEXT, letterSpacing: '-0.03em' }}>Nexus<span style={{ color: BLUE }}>.AI</span></span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                            onClick={() => setLang(l => l === 'en-US' ? 'ta-IN' : 'en-US')}
                            style={{
                                padding: '4px 12px', borderRadius: 99, border: `1px solid ${lang === 'ta-IN' ? GREEN : BORDER}`,
                                background: lang === 'ta-IN' ? `${GREEN}22` : 'rgba(255,255,255,0.05)',
                                color: lang === 'ta-IN' ? GREEN : MUTED, fontSize: 10, fontWeight: 900, cursor: 'pointer',
                                transition: 'all 0.3s', marginRight: 8
                            }}
                        >
                            {lang === 'ta-IN' ? 'TAMIL' : 'ENGLISH'}
                        </button>
                        {user && <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '5px 14px', borderRadius: 99, background: 'rgba(255,255,255,0.05)', border: `1px solid ${BORDER}` }}>
                            <div style={{ width: 7, height: 7, borderRadius: '50%', background: GREEN, boxShadow: `0 0 8px ${GREEN}` }} />
                            <span style={{ fontSize: 11, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.15em' }}>{user.name}</span>
                        </div>}
                        <button onClick={() => { goStep(STEP.SELECT); goAv(null); setUser(null); setMsgs([]); setHist([]); }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: MUTED, fontSize: 12, fontWeight: 700 }}>Sign Out</button>
                    </div>
                </div>

                {/* body: avatar panel + chat */}
                <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

                    {/* left — avatar */}
                    <div style={{ width: 270, flexShrink: 0, borderRight: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,11,24,0.6)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${BORDER} 1px,transparent 1px),linear-gradient(90deg,${BORDER} 1px,transparent 1px)`, backgroundSize: '36px 36px', maskImage: 'radial-gradient(ellipse at center,black 30%,transparent 80%)', pointerEvents: 'none' }} />
                        {avatar && <AvatarStage av={avatar} speaking={speak} listening={listen} />}
                    </div>

                    {/* right — chat */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

                        {/* messages */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                            {msgs.map((m, i) => <Bubble key={i} msg={m} av={avatar} />)}
                            {load && <TypingBubble av={avatar} />}
                            <div ref={scrollRef} />
                        </div>

                        {/* input bar */}
                        <div style={{ flexShrink: 0, padding: '10px 18px 14px', background: 'rgba(8,9,20,0.97)', backdropFilter: 'blur(12px)', borderTop: `1px solid ${BORDER}` }}>
                            <p style={{ textAlign: 'center', fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.25em', marginBottom: 10, color: listen ? GREEN : speak ? BLUE : MUTED }}>
                                {listen ? '● Listening…' : speak ? '◉ Speaking…' : '○ Speak or type'}
                            </p>
                            <form onSubmit={submitText} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <input
                                    value={typed}
                                    onChange={e => setTyped(e.target.value)}
                                    placeholder="Type a message…"
                                    disabled={speak}
                                    style={{ flex: 1, padding: '11px 18px', borderRadius: 50, border: `1px solid ${BORDER}`, background: 'rgba(255,255,255,0.05)', color: TEXT, fontSize: 14, fontFamily: 'inherit', outline: 'none' }}
                                    onFocus={e => e.target.style.borderColor = BLUE}
                                    onBlur={e => e.target.style.borderColor = BORDER}
                                />
                                {/* mic */}
                                <button type="button" onClick={toggleMic} disabled={speak}
                                    style={{
                                        width: 48, height: 48, borderRadius: '50%', border: 'none', flexShrink: 0, cursor: speak ? 'not-allowed' : 'pointer',
                                        background: listen ? 'linear-gradient(135deg,#22c55e,#16a34a)' : `linear-gradient(135deg,${BLUE},#3b5bdb)`,
                                        boxShadow: listen ? `0 0 20px ${GREEN}88` : `0 0 16px ${BLUE}66`,
                                        fontSize: 20, color: '#fff', opacity: speak ? 0.5 : 1, transition: 'all 0.3s'
                                    }}>
                                    {listen ? '⏹' : '🎤'}
                                </button>
                                {/* send */}
                                <button type="submit" disabled={!typed.trim() || speak}
                                    style={{
                                        width: 48, height: 48, borderRadius: '50%', border: 'none', flexShrink: 0, fontSize: 18, color: '#fff',
                                        cursor: typed.trim() && !speak ? 'pointer' : 'default',
                                        background: typed.trim() ? `linear-gradient(135deg,${BLUE},#3b5bdb)` : 'rgba(255,255,255,0.07)',
                                        transition: 'all 0.3s'
                                    }}>
                                    ➤
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════ SUB-COMPONENTS ═══════════════════════════════════════ */

function AvatarCard({ av, onSelect, onPreview }) {
    const [hover, setHover] = useState(false);
    return (
        <div style={{ flex: '1 1 240px', maxWidth: 320, minWidth: 140, borderRadius: 22, border: `1px solid ${hover ? av.color : BORDER}`, background: CARD, padding: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, cursor: 'pointer', transition: 'all 0.3s', transform: hover ? 'translateY(-6px)' : 'none', boxShadow: hover ? `0 18px 48px ${av.color}33` : '0 6px 20px rgba(0,0,0,0.4)', position: 'relative', overflow: 'hidden' }}
            onMouseEnter={() => { setHover(true); onPreview(); }}
            onMouseLeave={() => setHover(false)}
            onClick={onSelect}
        >
            {/* glow */}
            <div style={{ position: 'absolute', top: -50, left: '50%', transform: 'translateX(-50%)', width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle,${av.color}22 0%,transparent 70%)`, pointerEvents: 'none' }} />

            {/* image */}
            <div style={{ position: 'relative' }}>
                <img src={av.image} alt={av.name}
                    style={{
                        width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top', display: 'block',
                        border: `3px solid ${hover ? av.color : 'rgba(255,255,255,0.1)'}`,
                        boxShadow: hover ? `0 0 24px ${av.color}77` : 'none', transition: 'all 0.3s'
                    }}
                />
                <div style={{ position: 'absolute', bottom: 4, right: 4, width: 17, height: 17, borderRadius: '50%', background: GREEN, border: `2px solid ${CARD}`, boxShadow: `0 0 8px ${GREEN}88`, animation: 'blink 2s ease-in-out infinite' }} />
            </div>

            <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 20, fontWeight: 900, color: TEXT }}>{av.name}</p>
                <p style={{ fontSize: 10, fontWeight: 900, color: av.color, textTransform: 'uppercase', letterSpacing: '0.2em', marginTop: 3 }}>{av.role}</p>
                <p style={{ fontSize: 13, color: MUTED, marginTop: 6, fontWeight: 500 }}>{av.bio}</p>
            </div>

            <div style={{
                width: '100%', padding: '12px 0', borderRadius: 12, textAlign: 'center',
                background: hover ? `linear-gradient(135deg,${av.color},${av.color}cc)` : 'rgba(255,255,255,0.05)',
                border: `1px solid ${hover ? 'transparent' : BORDER}`,
                fontWeight: 900, fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', color: TEXT, transition: 'all 0.3s'
            }}>
                {hover ? `Talk to ${av.name}` : 'Select'}
            </div>
        </div>
    );
}

function AvatarStage({ av, speaking, listening }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, position: 'relative' }}>
            {/* ambient glow */}
            <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle,${av.color}18 0%,transparent 70%)`, animation: speaking ? 'blink 1s ease-in-out infinite' : 'none' }} />

            {/* sonar when listening */}
            {listening && <>
                <div style={{ position: 'absolute', width: 160, height: 160, borderRadius: '50%', border: `2px solid ${GREEN}55`, animation: 'sonar 2s ease-out infinite' }} />
                <div style={{ position: 'absolute', width: 160, height: 160, borderRadius: '50%', border: `2px solid ${GREEN}33`, animation: 'sonar 2s ease-out infinite 0.7s' }} />
            </>}

            {/* image */}
            <div style={{ position: 'relative', zIndex: 2 }}>
                <img src={av.image} alt={av.name}
                    style={{
                        width: 140, height: 140, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top', display: 'block',
                        border: `3px solid ${speaking ? av.color : listening ? GREEN : 'rgba(255,255,255,0.1)'}`,
                        boxShadow: speaking ? `0 0 36px ${av.color}88` : listening ? `0 0 24px ${GREEN}66` : '0 6px 28px rgba(0,0,0,0.5)',
                        transition: 'all 0.4s',
                        animation: speaking ? 'float 0.9s ease-in-out infinite' : 'none'
                    }}
                />
            </div>

            <div style={{ textAlign: 'center', zIndex: 2 }}>
                <p style={{ fontSize: 17, fontWeight: 900, color: TEXT }}>{av.name}</p>
                <p style={{ fontSize: 10, fontWeight: 700, color: av.color, textTransform: 'uppercase', letterSpacing: '0.28em', marginTop: 2 }}>{av.role}</p>
            </div>

            {/* sound bars / status */}
            <div style={{ zIndex: 2, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {speaking ? (
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
                        {[['wave1', 6], ['wave2', 11], ['wave3', 16], ['wave4', 9], ['wave5', 5]].map(([a, h], i) => (
                            <div key={i} style={{ width: 5, borderRadius: 99, background: av.color, height: h, animation: `${a} ${0.4 + i * 0.07}s ease-in-out ${i * 0.06}s infinite` }} />
                        ))}
                    </div>
                ) : listening ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 7, height: 7, borderRadius: '50%', background: GREEN, animation: 'blink 0.6s ease-in-out infinite' }} />
                        <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.25em', color: GREEN }}>Listening</span>
                    </div>
                ) : (
                    <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.25em', color: MUTED }}>Standby</span>
                )}
            </div>
        </div>
    );
}

function Bubble({ msg, av }) {
    const u = msg.role === 'user';
    return (
        <div style={{ display: 'flex', flexDirection: u ? 'row-reverse' : 'row', gap: 9, animation: 'slideUp 0.28s ease forwards' }}>
            {u
                ? <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,0.07)', border: `2px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, flexShrink: 0, marginTop: 4 }}>U</div>
                : <img src={av?.image} alt="" style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top', display: 'block', border: `2px solid ${BLUE}55`, flexShrink: 0, marginTop: 4 }} />
            }
            <div style={{ maxWidth: '74%' }}>
                <div style={{
                    padding: '10px 15px', fontSize: 14, lineHeight: 1.6, fontWeight: 500, color: TEXT,
                    ...(u
                        ? { background: `linear-gradient(135deg,${BLUE},#3b5bdb)`, borderRadius: '18px 4px 18px 18px', boxShadow: `0 4px 16px ${BLUE}33` }
                        : { background: 'rgba(255,255,255,0.04)', border: `1px solid ${BORDER}`, borderRadius: '4px 18px 18px 18px' }
                    )
                }}>
                    {msg.text}
                </div>
                <p style={{ fontSize: 10, color: MUTED, marginTop: 3, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', textAlign: u ? 'right' : 'left' }}>
                    {new Date(msg.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
        </div>
    );
}

function TypingBubble({ av }) {
    return (
        <div style={{ display: 'flex', gap: 9, animation: 'slideUp 0.28s ease forwards' }}>
            <img src={av?.image} alt="" style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top', display: 'block', border: `2px solid ${BLUE}55`, flexShrink: 0, marginTop: 4 }} />
            <div style={{ padding: '12px 18px', background: 'rgba(255,255,255,0.04)', border: `1px solid ${BORDER}`, borderRadius: '4px 18px 18px 18px', display: 'flex', alignItems: 'center', gap: 6 }}>
                {[0, 0.22, 0.44].map((d, i) => (
                    <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: BLUE, animation: `blink 1.1s ease-in-out ${d}s infinite` }} />
                ))}
            </div>
        </div>
    );
}

