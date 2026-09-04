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
            }, 120);
          }
          return 100;
        }
        return prev + 4;
      });
    }, 28);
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
        transform: isExiting ? 'scale(1.25)' : 'scale(1)',
        opacity: isExiting ? 0 : 1,
        filter: isExiting ? 'blur(16px)' : 'blur(0px)',
        transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), filter 0.7s ease',
        pointerEvents: isExiting ? 'none' : 'auto',
        willChange: 'transform, opacity, filter',
      }}
    >
      {/* Inner wrapper */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: isExiting ? 'scale(0.88)' : 'scale(1)',
          opacity: isExiting ? 0 : 1,
          transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease',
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