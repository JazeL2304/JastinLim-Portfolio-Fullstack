import { useState, useEffect } from 'react';

function LoadingAnimation({ isExiting, onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          if (onComplete) {
            setTimeout(() => {
              onComplete();
            }, 100);
          }
          return 100;
        }
        return prev + 5;
      });
    }, 25);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isExiting ? 0 : 1,
        transition: 'opacity 0.6s ease-out',
        pointerEvents: isExiting ? 'none' : 'auto',
        willChange: 'opacity',
      }}
    >
      {/* Inner wrapper */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isExiting ? 0 : 1,
          transition: 'opacity 0.4s ease-out',
        }}
      >
        {/* Logo */}
        <div style={{ marginBottom: '32px' }}>
          <span
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 900,
              fontSize: '72px',
              color: '#fff',
              letterSpacing: '-0.04em',
              lineHeight: 1,
            }}
          >
            JL<span style={{ color: '#FF3300' }}>.</span>
          </span>
        </div>

        {/* Progress bar container */}
        <div
          style={{
            width: '240px',
            height: '4px',
            background: '#222',
            marginBottom: '16px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '4px',
              background: '#FF3300',
              width: `${progress}%`,
              transition: 'width 0.04s linear',
            }}
          />
        </div>

        {/* Percentage */}
        <div
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '12px',
            fontWeight: 700,
            color: '#777',
            letterSpacing: '0.1em',
          }}
        >
          {progress}%
        </div>
      </div>
    </div>
  );
}

export default LoadingAnimation;