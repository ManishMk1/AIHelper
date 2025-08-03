import React, { useEffect, useRef, useState } from 'react';
import './TalkToRev.css';

const TalkToRev = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 
                    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [sessionActive, setSessionActive] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);
  const audioContextRef = useRef(null);
  const inputNodeRef = useRef(null);
  const webSocketRef = useRef(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef(new Set());

  useEffect(() => {
    document.body.classList.toggle('dark-mode', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const startSession = async () => {
    try {
      setLoadingSession(true);
      const localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const mediaStreamSource = audioContext.createMediaStreamSource(localStream);
      await audioContext.audioWorklet.addModule('/input-processor.js');
      const inputNode = new AudioWorkletNode(audioContext, 'input-processor', {
        processorOptions: { inputSampleRate: audioContext.sampleRate }
      });

      inputNode.port.onmessage = (event) => {
        if (webSocketRef.current?.readyState === WebSocket.OPEN) {
          webSocketRef.current.send(event.data);
        }
      };

      const gainNode = audioContext.createGain();
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      mediaStreamSource.connect(inputNode).connect(gainNode).connect(audioContext.destination);

      const ws = new WebSocket('ws://localhost:3000');
      ws.binaryType = 'arraybuffer';
      ws.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          const view = new DataView(event.data);
          if (view.getUint8(0) === 0x01) queueAudio(event.data.slice(1));
        }
      };
      ws.onopen = () => setSessionActive(true);
      ws.onclose = () => endSession();
      webSocketRef.current = ws;
      inputNodeRef.current = inputNode;
    } catch (err) {
      console.error('Error starting session:', err);
    } finally {
      setLoadingSession(false);
    }
  };

  const endSession = () => {
    webSocketRef.current?.close(1000, "User ended session");
    audioContextRef.current?.close();
    setSessionActive(false);
  };

  const queueAudio = async (arrayBuffer) => {
    const audioContext = audioContextRef.current;
    const int16Array = new Int16Array(arrayBuffer);
    const float32Array = Float32Array.from(int16Array, i => i / 32768.0);
    const buffer = audioContext.createBuffer(1, float32Array.length, 24000);
    buffer.copyToChannel(float32Array, 0);

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.onended = () => activeSourcesRef.current.delete(source);

    const startTime = Math.max(nextStartTimeRef.current, audioContext.currentTime);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;
    activeSourcesRef.current.add(source);
  };

  return (
    <div className="app">
      <img id="revolt-logo" src="/revolt_logo.svg" alt="Revolt Logo" />
      <label className="theme-switch-label">
        <input
          type="checkbox"
          checked={theme === 'dark'}
          onChange={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
        />
        <span className="slider" />
      </label>
      <h1>
        <img src="/Rev.gif" alt="Rev Logo" id="rev-logo-h1" /> Talk to Rev
      </h1>
      <button
        id="sessionToggleButton"
        className={loadingSession ? 'loading-state' : sessionActive ? 'active-session' : ''}
        onClick={() => sessionActive ? endSession() : startSession()}
        disabled={loadingSession}
        aria-label={loadingSession ? 'Loading...' : sessionActive ? 'End session' : 'Start session'}
      >
        {loadingSession ? <i className="fas fa-spinner fa-spin"></i> :
         sessionActive ? <i className="fas fa-stop"></i> :
         <i className="fas fa-microphone"></i>}
      </button>
    </div>
  );
};

export default TalkToRev;
