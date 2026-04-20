import React, { useEffect, useRef, useState } from 'react';

interface GameCanvasProps {
  onScoreUpdate: (score: number) => void;
  isGameOver: boolean;
  onGameOver: () => void;
  isStarted: boolean;
}

export default function GameCanvas({ onScoreUpdate, isGameOver, onGameOver, isStarted }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  
  // Game state refs to keep them out of React lifecycle for performance
  const gameRef = useRef({
    bikeY: 200,
    bikeVelocity: 0,
    obstacles: [] as { x: number; y: number; width: number; height: number }[],
    frame: 0,
    speed: 5,
    gravity: 0.6,
    jumpStrength: -10,
    groundY: 320,
    isJumping: false,
    jumpCount: 0,
    scale: 1,
  });

  const jump = () => {
    if (isStarted && !isGameOver) {
      if (gameRef.current.jumpCount < 2) {
        gameRef.current.bikeVelocity = gameRef.current.jumpStrength;
        gameRef.current.jumpCount++;
        gameRef.current.isJumping = true;
        // If it's a double jump, make the bike bigger
        if (gameRef.current.jumpCount === 2) {
          gameRef.current.scale = 1.8;
        }
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        jump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStarted, isGameOver]);

  useEffect(() => {
    if (!isStarted || isGameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const g = gameRef.current;
      
      // Update Physics
      g.bikeVelocity += g.gravity;
      g.bikeY += g.bikeVelocity;

      if (g.bikeY > g.groundY - 40 * g.scale) {
        g.bikeY = g.groundY - 40 * g.scale;
        g.bikeVelocity = 0;
        g.isJumping = false;
        g.jumpCount = 0;
        g.scale = 1; // Reset size on ground
      }

      // Update Obstacles
      g.frame++;
      if (g.frame % 100 === 0) {
        // Randomize obstacle size
        const w = 15 + Math.random() * 25;
        const h = 20 + Math.random() * 40;
        g.obstacles.push({
          x: canvas.width,
          y: g.groundY - h,
          width: w,
          height: h
        });
      }

      // Increase speed every 5 seconds (approx 300 frames at 60fps)
      if (g.frame % 300 === 0) {
        g.speed += 0.5;
      }

      g.obstacles.forEach((obs, index) => {
        obs.x -= g.speed;
        // Collision detection (with scale awareness)
        const bikeWidth = 40 * g.scale;
        const bikeHeight = 40 * g.scale;
        if (
          50 < obs.x + obs.width &&
          50 + bikeWidth > obs.x &&
          g.bikeY < obs.y + obs.height &&
          g.bikeY + bikeHeight > obs.y
        ) {
          onGameOver();
        }
      });

      // Cleanup offscreen obstacles
      if (g.obstacles.length > 0 && g.obstacles[0].x < -50) {
        g.obstacles.shift();
        setScore(s => {
          const newScore = s + 10;
          onScoreUpdate(newScore);
          return newScore;
        });
      }

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Sky/Background
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#87CEEB'); 
      gradient.addColorStop(1, '#E1ECF9');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Background Text
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 98, 255, 0.12)';
      ctx.font = '900 40px Helvetica Neue, Arial';
      ctx.fillText('ssi', canvas.width / 2, 110);
      ctx.font = '900 130px Helvetica Neue, Arial';
      // ctx.rotate(-0.05); // Optional slight tilt
      ctx.fillText('indeevar', canvas.width / 2, 220);
      ctx.textAlign = 'start'; // Reset

      // Draw Ground
      ctx.fillStyle = '#2D3E50'; 
      ctx.fillRect(0, g.groundY, canvas.width, canvas.height - g.groundY);
      
      // Draw Grid Lines on Ground for Motion
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 2;
      for (let i = 0; i < canvas.width; i += 60) {
        const x = (i - (g.frame * g.speed) % 60);
        ctx.beginPath();
        ctx.moveTo(x, g.groundY);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Draw Bike (Scaled representation)
      const s = g.scale;
      ctx.fillStyle = '#0062FF'; 
      ctx.beginPath();
      // Body
      ctx.roundRect(50, g.bikeY + 10 * s, 40 * s, 20 * s, 5 * s);
      ctx.fill();
      // Wheels
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(50 + 10 * s, g.bikeY + 35 * s, 10 * s, 0, Math.PI * 2);
      ctx.arc(50 + 30 * s, g.bikeY + 35 * s, 10 * s, 0, Math.PI * 2);
      ctx.fill();
      // Handlebars
      ctx.strokeStyle = '#1E40AF';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(50 + 30 * s, g.bikeY + 15 * s);
      ctx.lineTo(50 + 35 * s, g.bikeY);
      ctx.lineTo(50 + 25 * s, g.bikeY);
      ctx.stroke();

      // Draw Obstacles
      ctx.fillStyle = '#EF4444'; // Red for obstacles
      g.obstacles.forEach(obs => {
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.height);
        ctx.lineTo(obs.x + obs.width / 2, obs.y);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [isStarted, isGameOver, onGameOver, onScoreUpdate]);

  // Reset internal game ref when game restarts
  useEffect(() => {
    if (isStarted && !isGameOver) {
        gameRef.current = {
            bikeY: 200,
            bikeVelocity: 0,
            obstacles: [],
            frame: 0,
            speed: 5,
            gravity: 0.6,
            jumpStrength: -10,
            groundY: 320,
            isJumping: false,
            jumpCount: 0,
            scale: 1,
          };
          setScore(0);
    }
  }, [isStarted, isGameOver]);

  return (
    <div className="relative w-full h-full bg-white rounded-3xl overflow-hidden shadow-brand border-2 border-border-brand cursor-pointer group" onClick={jump}>
      <canvas
        ref={canvasRef}
        width={800}
        height={450}
        className="w-full h-full block"
      />
      
      {/* HUD: Score Overlay */}
      {isStarted && !isGameOver && (
        <>
          <div className="absolute top-5 right-5 bg-white/90 backdrop-blur-sm px-5 py-3 rounded-xl border border-primary-brand shadow-lg text-center min-w-[120px]">
            <div className="text-[10px] font-bold text-text-light-brand uppercase tracking-widest">Total Score</div>
            <div className="text-2xl font-black text-primary-brand tracking-tighter">{score.toLocaleString()}</div>
          </div>
          <div className="absolute top-5 left-5 bg-accent-brand/10 text-primary-brand border border-primary-brand px-3 py-1 rounded-full text-[12px] font-bold shadow-sm">
            STRIKE x5
          </div>
        </>
      )}

      {/* Screens */}
      {!isStarted && (
        <div className="absolute inset-0 bg-primary-brand/10 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center text-primary-brand">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-xl">
             <div className="text-3xl font-black">I</div>
          </div>
          <h2 className="text-5xl font-black mb-2 tracking-tighter uppercase">indeevar</h2>
          <p className="mb-8 font-medium text-text-light-brand max-w-xs">Ready for your rhythmic high-speed session?</p>
          <button className="px-12 py-4 bg-primary-brand text-white font-bold rounded-full hover:scale-105 transition-transform shadow-2xl uppercase tracking-widest">
            Begin Experience
          </button>
        </div>
      )}

      {isGameOver && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-xl flex flex-col items-center justify-center p-8 animate-in fade-in transition-all">
          <div className="bg-red-50 text-red-600 px-4 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest mb-4">Session Terminated</div>
          <h2 className="text-6xl font-black text-text-brand mb-2 tracking-tighter">WIPEOUT</h2>
          <div className="text-4xl font-mono font-bold text-primary-brand mb-10">{score.toLocaleString()}</div>
          <button 
            onClick={(e) => { e.stopPropagation(); onGameOver(); }}
            className="px-12 py-5 bg-primary-brand text-white font-bold rounded-full hover:scale-105 transition-transform shadow-2xl uppercase tracking-widest"
          >
            Retry Session
          </button>
        </div>
      )}
    </div>
  );
}

