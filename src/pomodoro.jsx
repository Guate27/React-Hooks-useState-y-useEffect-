import { useState, useEffect, useRef } from 'react';

const WORK_TIME = 1500;
const BREAK_TIME = 300;

function Pomodoro() {

  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work');
  const [sessions, setSessions] = useState([]);

  const intervalRef = useRef(null);

  // Efecto 1: el timer (cuenta regresiva)
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  // Efecto 2: cambio de modo cuando timeLeft llega a 0
  useEffect(() => {
    if (timeLeft === 0) {
      if (mode === 'work') {
        setSessions(prev => [
          ...prev,
          {
            id: Date.now(),
            type: 'work',
            duration: WORK_TIME,
            completedAt: new Date()
          }
        ]);
      }
      const nextMode = mode === 'work' ? 'break' : 'work';
      const nextTime = nextMode === 'work' ? WORK_TIME : BREAK_TIME;
      setMode(nextMode);
      setTimeLeft(nextTime);
      setIsRunning(true);
    }
  }, [timeLeft, mode]);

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
    setTimeLeft(WORK_TIME);
    setMode('work');
    setSessions([]);
  }

  return (
    <div>
      <h1>Pomodoro Timer</h1>
      <p>{mode === 'work' ? 'Trabajo' : 'Descanso'}</p>
      <p>{formatTime(timeLeft)}</p>
      <button onClick={toggleTimer} style={{color: 'black'}}>
        {isRunning ? 'Pausar' : 'Iniciar'}
      </button>
      <button onClick={resetTimer} style={{color: 'black'}}>
        Reiniciar
      </button>

      <h2>Historial de sesiones</h2>
      <ul>
        {sessions.map((session, index) => (
          <li key={session.id}>
            Sesión {index + 1} — {formatTime(session.duration)} — {session.completedAt.toLocaleTimeString()}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Pomodoro;