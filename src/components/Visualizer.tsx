import { useEffect, useRef, useState } from "react";
import "../styles/Visualizer.css";

type Props = {
  audioUrl: string;
  fileName: string;
};

function Visualizer({ audioUrl, fileName }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationIdRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<"bars" | "wave" | "circle">("bars");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  // Sync volume
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
  }, [volume]);

  // Audio graph setup (re-runs when track changes via key={audioUrl})
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();

    analyser.fftSize = 2048;

    const source = audioContext.createMediaElementSource(audio);

    source.connect(analyser);
    analyser.connect(audioContext.destination);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    const startPlayback = async () => {
      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      try {
        await audio.play();
      } catch {
        // Autoplay may be blocked until the user clicks Play
      }
    };

    void startPlayback();

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);

      cancelAnimationFrame(animationIdRef.current);

      audioContext.close();
    };
  }, [audioUrl]);

  // Visualization loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;

    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const drawBars = () => {
      const bars = 64;
      const step = Math.floor(dataArray.length / bars);

      const centerX = canvas.width / 2;
      const barWidth = 6;
      const gap = 2;

      for (let i = 0; i < bars; i++) {
        const value = dataArray[i * step];
        const height = value * 1.5;

        const y = canvas.height / 2 - height / 2;
        const offset = i * (barWidth + gap);

        ctx.beginPath();
        ctx.roundRect(centerX + offset, y, barWidth, height, 10);
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(centerX - offset - barWidth, y, barWidth, height, 10);
        ctx.fill();
      }
    };

    const drawWave = () => {
      analyser.getByteTimeDomainData(dataArray);

      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.stroke();
    };

    const drawCircle = () => {
      analyser.getByteFrequencyData(dataArray);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      const radius = 80;
      const bars = 100;

      const step = Math.floor(dataArray.length / bars);

      for (let i = 0; i < bars; i++) {
        const value = dataArray[i * step];

        const angle = (i / bars) * Math.PI * 2;
        const barHeight = value * 0.8;

        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;

        const x2 = centerX + Math.cos(angle) * (radius + barHeight);
        const y2 = centerY + Math.sin(angle) * (radius + barHeight);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    const draw = () => {
      animationIdRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      ctx.fillStyle = "rgba(2, 6, 23, 0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);

      gradient.addColorStop(0, "#00f5ff");
      gradient.addColorStop(0.5, "#8b5cf6");
      gradient.addColorStop(1, "#ff00ff");

      ctx.fillStyle = gradient;
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 3;

      ctx.shadowBlur = 20;
      ctx.shadowColor = "#8b5cf6";

      if (mode === "bars") {
        drawBars();
      } else if (mode === "wave") {
        drawWave();
      } else {
        drawCircle();
      }
    };

    draw();

    return () => cancelAnimationFrame(animationIdRef.current);
  }, [mode]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audioContextRef.current?.state === "suspended") {
      await audioContextRef.current.resume();
    }

    if (audio.paused) {
      await audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const cycleMode = () => {
    if (mode === "bars") {
      setMode("wave");
    } else if (mode === "wave") {
      setMode("circle");
    } else {
      setMode("bars");
    }
  };

  const nextModeLabel =
    mode === "bars" ? "Waveform" : mode === "wave" ? "Circle" : "Bars";

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="visualizer-container">
      <div className="song-card">
        <h3>Now Playing</h3>
        <p>{fileName}</p>
      </div>

      <audio ref={audioRef} src={audioUrl} crossOrigin="anonymous" />

      <div className="controls">
        <button type="button" onClick={togglePlay}>
          {isPlaying ? "Pause" : "Play"}
        </button>

        <button type="button" onClick={cycleMode}>
          {nextModeLabel}
        </button>
      </div>

      <div className="progress-wrapper">
        <span>{formatTime(currentTime)}</span>

        <label htmlFor="seek" className="sr-only">
          Seek
        </label>

        <input
          id="seek"
          type="range"
          min={0}
          max={duration || 0}
          value={currentTime}
          onChange={(e) => {
            const value = Number(e.target.value);

            if (audioRef.current) {
              audioRef.current.currentTime = value;
            }

            setCurrentTime(value);
          }}
        />

        <span>{formatTime(duration)}</span>
      </div>

      <div className="volume-controls">
        <button type="button" onClick={toggleMute}>
          {isMuted ? "🔇" : "🔊"}
        </button>

        <label htmlFor="volume" className="sr-only">
          Volume
        </label>

        <input
          id="volume"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </div>

      <canvas ref={canvasRef} className="visualizer-canvas" />
    </div>
  );
}

export default Visualizer;
