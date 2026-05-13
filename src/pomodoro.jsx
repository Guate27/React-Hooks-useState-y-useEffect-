import { useState, useEffect, useRef } from 'react';

function Pomodoro() {

  const [timeLeft, setTimeLeft] = useState(1500);
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }

    if (timeLeft === 0) {
      setIsRunning(false);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function toggleTimer() {
    setIsRunning(prev => !prev);
  }

  function resetTimer() {
    setIsRunning(false);
    setTimeLeft(1500);
  }

  return (
    <div>
      <h1>Pomodoro Timer</h1>
      <p>{formatTime(timeLeft)}</p>
      <button onClick={toggleTimer} style={{color: 'black'}}>
        {isRunning ? 'Pausar' : 'Iniciar'}
      </button>
      <button onClick={resetTimer} style={{color: 'black'}}>
        Reiniciar
      </button>
    </div>
  );
}

export default Pomodoro;