import { useState, useEffect, useRef } from 'react';

function Pomodoro() {

  const [workMins, setWorkMins] = useState(25);
  const [breakMins, setBreakMins] = useState(5);
  const [mode, setMode] = useState('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState([]);

  const intervalRef = useRef(null);

  const totalTime = mode === 'work' ? workMins * 60 : breakMins * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;
  const workSessions = sessions.filter(s => s.type === 'work');
  const totalAccumulated = sessions
    .filter(s => s.type === 'work' || s.type === 'work (parcial)')
    .reduce((acc, s) => acc + s.duration, 0);

  // Efecto 1: cuenta regresiva
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  // Efecto 2: cambio de modo al llegar a 0
  useEffect(() => {
    if (timeLeft === 0) {
      if (mode === 'work') {
        setSessions(prev => [
          ...prev,
          {
            id: Date.now(),
            type: 'work',
            duration: workMins * 60,
            completedAt: new Date()
          }
        ]);
      }
      const nextMode = mode === 'work' ? 'break' : 'work';
      const nextTime = nextMode === 'work' ? workMins * 60 : breakMins * 60;
      setMode(nextMode);
      setTimeLeft(nextTime);
      setIsRunning(true);
    }
  }, [timeLeft, mode, workMins, breakMins]);

  // Efecto 3: sincronizar timeLeft cuando cambia la configuración
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(mode === 'work' ? workMins * 60 : breakMins * 60);
    }
  }, [workMins, breakMins]);

  // Efecto 4: sonido al completar sesión
  useEffect(() => {
    if (timeLeft === 0) {
      try {
        new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play();
      } catch (e) {
        console.log('No se pudo reproducir el sonido');
      }
    }
  }, [timeLeft]);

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
    setMode('work');
    setTimeLeft(workMins * 60);
    setSessions([]);
  }

  function savePartialSession() {
    const elapsed = totalTime - timeLeft;
    if (elapsed === 0) return;
    setSessions(prev => [
      ...prev,
      {
        id: Date.now(),
        type: 'work (parcial)',
        duration: elapsed,
        completedAt: new Date()
      }
    ]);
  }

  return (
    <div>
      <h1>Pomodoro Timer</h1>

      {/* Configuración */}
      <div>
        <label>Trabajo (min): </label>
        <input
          type="number"
          min="1"
          max="60"
          value={workMins}
          disabled={isRunning}
          onChange={e => setWorkMins(Number(e.target.value))}
        />
        <label> Descanso (min): </label>
        <input
          type="number"
          min="1"
          max="60"
          value={breakMins}
          disabled={isRunning}
          onChange={e => setBreakMins(Number(e.target.value))}
        />
      </div>

      {/* Modo y tiempo */}
      <p>{mode === 'work' ? 'Trabajo' : 'Descanso'}</p>
      <p>{formatTime(timeLeft)}</p>

      {/* Barra de progreso */}
      <div style={{ background: '#ddd', width: '300px', height: '12px', borderRadius: '6px', margin: '10px 0' }}>
        <div style={{ background: '#b44c33', width: `${progress}%`, height: '12px', borderRadius: '6px' }}></div>
      </div>

      {/* Botones */}
      <button onClick={toggleTimer} style={{ color: 'black' }}>
        {isRunning ? 'Pausar' : 'Iniciar'}
      </button>
      <button onClick={resetTimer} style={{ color: 'black' }}>
        Reiniciar
      </button>
      <button onClick={savePartialSession} style={{ color: 'black' }}>
        Guardar sesión parcial
      </button>

      {/* Estadísticas */}
      <h2>Estadísticas</h2>
      <p>Sesiones de trabajo completadas: {workSessions.length}</p>
      <p>Tiempo total acumulado: {formatTime(totalAccumulated)}</p>

      {/* Historial */}
      <h2>Historial de sesiones</h2>
      <ul>
        {sessions.map((session, index) => (
          <li key={session.id}>
            Sesión {index + 1} — {session.type} — {formatTime(session.duration)} — {session.completedAt.toLocaleTimeString()}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Pomodoro;