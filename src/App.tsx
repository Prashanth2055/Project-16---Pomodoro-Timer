import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {

  type Mode = "work" | "shortBreak" | "longBreak"

  const durations = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  }

  const [mode, setMode] = useState<Mode>("work");
  const [seconds, setSeconds] = useState<number>(durations.work);
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [sessionsCompleted, setSessionsCompleted] = useState<number>(0);

  const endTimeRef = useRef<number | null>(null)

  const remainingTimeRef = useRef<number>(
    durations.work * 1000
  )

  const pauseTimer = () => {
    if (endTimeRef.current !== null) {
      remainingTimeRef.current = Math.max(
        0,
        endTimeRef.current - Date.now()
      );

      setSeconds(
        Math.ceil(remainingTimeRef.current / 1000)
      );
    }

    endTimeRef.current = null;
    setIsRunning(false);
  }

  const resetTimer = () => {
    setIsRunning(false);

    endTimeRef.current = null;

    remainingTimeRef.current = durations[mode] * 1000;

    setSeconds(durations[mode]);
  }

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600)
    const minutes = Math.floor((time % 3600) / 60)
    const seconds = time % 60

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
  }

  const playAlarm = () => {
    const audio = new Audio("/alarm.mp3");

    audio.volume = 0.5;

    audio.play().catch((error) => {
      console.error("Unable to play alarm:", error);
    });
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }
    }
  };

  const startTimer = () => {
    if (isRunning || remainingTimeRef.current <= 0) return;

    requestNotificationPermission();

    endTimeRef.current =
      Date.now() + remainingTimeRef.current;

    setIsRunning(true);
  };

  useEffect(() => {
    if (!isRunning) return;

    const updateTimer = () => {
      if (endTimeRef.current === null) return;

      const remaining = Math.max(
        0,
        endTimeRef.current - Date.now()
      );

      remainingTimeRef.current = remaining;

      setSeconds(Math.ceil(remaining / 1000));

      if (remaining === 0) {
        setIsRunning(false);
        endTimeRef.current = null;

        if (mode === "work") {
          setSessionsCompleted((prev) => prev + 1);
        }

        playAlarm();

      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 250);

    document.addEventListener(
      "visibilitychange",
      updateTimer
    );

    return () => {
      clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        updateTimer
      );
    };
  }, [isRunning, mode]);

  const changeMode = (selectedMode: Mode) => {
    setIsRunning(false);

    setMode(selectedMode);

    endTimeRef.current = null;

    remainingTimeRef.current =
      durations[selectedMode] * 1000;

    setSeconds(durations[selectedMode]);
  }

  useEffect(() => {
  document.title = `${formatTime(seconds)} - ${
    mode === "work"
      ? "Work"
      : mode === "shortBreak"
      ? "Short Break"
      : "Long Break"
  } | Pomodoro`;

  return () => {
    document.title = "Pomodoro Timer";
  };
}, [seconds, mode]);

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center">

          <h1 className="text-3xl font-bold mb-6">
            Pomodoro Timer
          </h1>

          <p className="text-gray-600 mb-4">
            Sessions Completed: {sessionsCompleted}
          </p>

          <div className="flex gap-3 mb-8">
            <button
              onClick={() => changeMode("work")}
              className={`px-4 py-2 rounded-lg ${mode === "work"
                ? "bg-red-500 text-white"
                : "bg-gray-200"
                }`}
            >
              Work
            </button>

            <button
              onClick={() => changeMode("shortBreak")}
              className={`px-4 py-2 rounded-lg ${mode === "shortBreak"
                ? "bg-green-500 text-white"
                : "bg-gray-200"
                }`}
            >
              Short Break
            </button>

            <button
              onClick={() => changeMode("longBreak")}
              className={`px-4 py-2 rounded-lg ${mode === "longBreak"
                ? "bg-blue-500 text-white"
                : "bg-gray-200"
                }`}
            >
              Long Break
            </button>
          </div>

          <h2 className="text-7xl font-mono font-bold mb-8">
            {formatTime(seconds)}
          </h2>

          <div className="flex justify-center gap-3">
            <button
              onClick={startTimer}
              disabled={isRunning || seconds === 0}
              className="bg-green-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
            >
              Start
            </button>

            <button
              onClick={pauseTimer}
              disabled={!isRunning}
              className="bg-yellow-500 text-white px-6 py-2 rounded-lg disabled:opacity-50"
            >
              Pause
            </button>

            <button
              onClick={resetTimer}
              className="bg-red-600 text-white px-6 py-2 rounded-lg"
            >
              Reset
            </button>
          </div>

          {seconds === 0 && (
            <p className="mt-5 text-green-600 font-bold">
              Session Completed!
            </p>
          )}

        </div>
      </div>
    </>
  )
}

export default App
