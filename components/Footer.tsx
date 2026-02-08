
import React, { useState, useEffect } from 'react';
import AnimatedARIcon from './AnimatedARIcon';

const FULL_TEXT = "AR Control Net System — Elaborado por ChrisRey91 — www.arcontrolinteligente.com";
const TYPING_SPEED = 60; // ms
const PAUSE_DURATION = 4000; // ms
const FADE_DURATION = 500; // ms

const Footer: React.FC = () => {
    const [text, setText] = useState('');
    const [phase, setPhase] = useState<'spark' | 'typing' | 'paused' | 'fading'>('spark');
    const [showSpark, setShowSpark] = useState(false);

    useEffect(() => {
        let timeoutId: number;

        const handleTyping = () => {
            if (text.length < FULL_TEXT.length) {
                timeoutId = window.setTimeout(() => {
                    setText(FULL_TEXT.slice(0, text.length + 1));
                }, TYPING_SPEED);
            } else {
                setPhase('paused');
            }
        };

        const handlePhase = () => {
            switch (phase) {
                case 'spark':
                    setShowSpark(true);
                    timeoutId = window.setTimeout(() => {
                         setShowSpark(false);
                         setPhase('typing');
                    }, 300); // Spark duration
                    break;
                case 'typing':
                    handleTyping();
                    break;
                case 'paused':
                    timeoutId = window.setTimeout(() => {
                        setPhase('fading');
                    }, PAUSE_DURATION);
                    break;
                case 'fading':
                    timeoutId = window.setTimeout(() => {
                        setText('');
                        setPhase('spark');
                    }, FADE_DURATION);
                    break;
            }
        };
        
        handlePhase();

        return () => clearTimeout(timeoutId);
    }, [text, phase]);

    const isCursorVisible = phase === 'typing' && text.length < FULL_TEXT.length;

    return (
        <footer 
            className="fixed bottom-0 left-0 right-0 h-16 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-2 overflow-hidden"
            style={{
                borderTop: '2px solid transparent',
                backgroundClip: 'padding-box',
                position: 'relative'
            }}
        >
            <div 
                className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-cyan-400 to-purple-500"
                style={{ animation: 'pulse-glow 8s ease-in-out infinite' }}
            ></div>
            <div 
                className="absolute top-0 left-0 h-full w-20 bg-white/30"
                style={{
                    filter: 'blur(20px)',
                    animation: 'shine-sweep 8s linear infinite',
                    animationDelay: '1s'
                }}
            ></div>
            
            <div className="flex items-center justify-center gap-4">
                <AnimatedARIcon />
                <div className="relative">
                    {showSpark && (
                         <div 
                            className="absolute -left-2 top-1/2 w-4 h-4 bg-cyan-400 rounded-full"
                            style={{
                                transform: 'translateY(-50%)',
                                filter: 'blur(5px)',
                                animation: 'spark-animation 0.3s ease-out forwards'
                            }}
                        ></div>
                    )}
                    <p 
                        className={`font-mono text-xs sm:text-sm text-slate-300 transition-opacity duration-500 ${phase === 'fading' ? 'opacity-0' : 'opacity-100'}`}
                    >
                        {text}
                        <span 
                            className={`border-r-2 ml-px transition-opacity duration-100 ${isCursorVisible ? 'opacity-100' : 'opacity-0'}`}
                            style={{ animation: 'typing-cursor 1.1s step-end infinite' }}
                        ></span>
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
