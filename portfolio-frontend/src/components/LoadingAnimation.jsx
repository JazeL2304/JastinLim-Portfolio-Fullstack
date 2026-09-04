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
            }, 150);
          }
          return 100;
        }
        return prev + 4;
      });
    }, 30);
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
        transform: isExiting ? 'translateY(-100%)' : 'translateY(0)',
        transition: 'transform 0.85s cubic-bezier(0.77, 0, 0.175, 1)',
        pointerEvents: isExiting ? 'none' : 'auto',
        willChange: 'transform',
      }}
    >
      {/* Inner wrapper that fades out & scales up during exit */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: isExiting ? 'scale(1.1) translateY(-30px)' : 'scale(1) translateY(0)',
          opacity: isExiting ? 0 : 1,
          transition: 'transform 0.5s cubic-bezier(0.77, 0, 0.175, 1), opacity 0.4s ease',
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