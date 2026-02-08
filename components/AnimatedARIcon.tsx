
import React from 'react';

const AnimatedARIcon: React.FC = () => {
    return (
        <svg
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
            className="w-8 h-8 hidden sm:block"
            style={{
                animation: 'icon-breathe 8s ease-in-out infinite, icon-pulse-glow 4s ease-in-out infinite'
            }}
        >
            <circle 
                cx="50" 
                cy="50" 
                r="45" 
                stroke="url(#icon-gradient)" 
                strokeWidth="4" 
                fill="none" 
            />
            <text
                x="50%"
                y="50%"
                dy=".35em"
                textAnchor="middle"
                fontSize="45"
                fontWeight="900"
                fill="white"
                fontFamily="sans-serif"
            >
                AR
            </text>
            <defs>
                <linearGradient id="icon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
            </defs>
        </svg>
    );
};

export default AnimatedARIcon;
