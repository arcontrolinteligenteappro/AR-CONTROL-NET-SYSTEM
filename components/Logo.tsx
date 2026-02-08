import React from 'react';

interface LogoProps {
    className?: string;
}

const Logo: React.FC<LogoProps> = ({ className }) => {
    return (
        <svg
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <defs>
                <filter id="neon-glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
                 <filter id="neon-glow-purple" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
                 <filter id="neon-glow-white" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
                     <feComponentTransfer in="blur" result="boostedBlur">
                        <feFuncA type="linear" slope="2" />
                    </feComponentTransfer>
                    <feMerge>
                        <feMergeNode in="boostedBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
            
            {/* Circuit Lines */}
            <g strokeWidth="1.5" style={{ filter: 'url(#neon-glow-cyan)' }} stroke="#06b6d4">
                <path d="M 100 0 V 40" />
                <path d="M 100 200 V 160" />
                <path d="M 50 50 L 75 75" />
                <path d="M 150 150 L 125 125" />
            </g>
             <g strokeWidth="1.5" style={{ filter: 'url(#neon-glow-purple)' }} stroke="#8b5cf6">
                <path d="M 0 100 H 40" />
                <path d="M 200 100 H 160" />
                <path d="M 150 50 L 125 75" />
                <path d="M 50 150 L 75 125" />
            </g>

            {/* Central Monogram */}
            <text
                x="50%"
                y="50%"
                dy=".3em"
                textAnchor="middle"
                fontSize="90"
                fontWeight="900"
                fill="white"
                fontFamily="sans-serif"
                style={{ filter: 'url(#neon-glow-white)' }}
            >
                AR
            </text>

            {/* Icons */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6">
                {/* Wi-Fi Icon (Top) */}
                <g transform="translate(84 15) scale(1.5)" style={{ filter: 'url(#neon-glow-cyan)' }} stroke="#06b6d4">
                   <path d="M4.712 11.03a6.75 6.75 0 019.576 0" />
                   <path d="M1.984 8.283c4.965-4.965 13.04-4.965 18.006 0" />
                </g>
                
                {/* Server Icon (Bottom) */}
                <g transform="translate(84 160) scale(1.5)" style={{ filter: 'url(#neon-glow-cyan)' }} stroke="#06b6d4">
                    <path d="M21 7.5v9a3 3 0 01-3 3H6a3 3 0 01-3-3v-9a3 3 0 013-3h12a3 3 0 013 3z" />
                    <path d="M16.5 10.5h.008v.008h-.008v-.008z" />
                </g>

                {/* Globe Icon (Left) */}
                <g transform="translate(15 84) scale(1.5)" style={{ filter: 'url(#neon-glow-purple)' }} stroke="#8b5cf6">
                    <path d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
                    <path d="M3.6 9h16.8" />
                    <path d="M3.6 15h16.8" />
                    <path d="M11.5 3a17.2 17.2 0 00-1.8 18" />
                    <path d="M12.5 3a17.2 17.2 0 011.8 18" />
                </g>

                {/* Padlock Icon (Right) */}
                 <g transform="translate(160 84) scale(1.5)" style={{ filter: 'url(#neon-glow-purple)' }} stroke="#8b5cf6">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M17 11V7a5 5 0 00-10 0v4" />
                </g>
            </g>
        </svg>
    );
};

export default Logo;
