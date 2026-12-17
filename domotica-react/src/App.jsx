import { useState, useEffect } from "react";
import "./App.css";

// Cambia esta IP por la que te dé tu Arduino/ESP cuando lo conectes al WiFi SinGarabatos
const ARDUINO_IP_DEFAULT = "http://192.168.1.100";

function App() {
  const [arduinoIp, setArduinoIp] = useState(ARDUINO_IP_DEFAULT);

  // Estado de cada LED (habitación)
  const [luces, setLuces] = useState({
    sala: false,     // Habitación 1 (Pin 8)
    habPeq: false,   // Habitación Pequeña (Pin 9)
    habGde: false,   // Habitación Grande (Pin 10)
    bano: false,     // Baño (Pin 11)
  });

  // Apagado programado para la Habitación 1 (Sala con Comedor)
  const [segundosTimer, setSegundosTimer] = useState(5);
  const [tiempoRestante, setTiempoRestante] = useState(0);

  // Función que envía la orden al Arduino por WiFi
  const enviarOrdenArduino = async (endpoint) => {
    try {
      await fetch(`${arduinoIp}/${endpoint}`);
    } catch (error) {
      // Si aún no tienes el Arduino físico conectado, solo actualiza la interfaz
      console.log("Modo simulación (sin conexión al Arduino):", endpoint);
    }
  };

  const toggleLuz = (id, endpointOn, endpointOff) => {
    setLuces((prev) => {
      const nuevoEstado = !prev[id];
      enviarOrdenArduino(nuevoEstado ? endpointOn : endpointOff);

      // Si apagan la sala manualmente, se cancela el temporizador
      if (id === "sala" && !nuevoEstado) {
        setTiempoRestante(0);
      }

      return { ...prev, [id]: nuevoEstado };
    });
  };

  const activarTimerSala = () => {
    const segs = Number(segundosTimer);
    if (segs <= 0) return;

    // Enciende la sala y arranca la cuenta regresiva
    setLuces((prev) => ({ ...prev, sala: true }));
    enviarOrdenArduino("sala/on");
    setTiempoRestante(segs);
  };

  // Efecto para descontar cada segundo del temporizador
  useEffect(() => {
    if (tiempoRestante <= 0) return;

    const intervalo = setInterval(() => {
      setTiempoRestante((prev) => {
        if (prev <= 1) {
          // Al llegar a 0, apaga la luz de la Sala automáticamente
          setLuces((l) => ({ ...l, sala: false }));
          enviarOrdenArduino("sala/off");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalo);
  }, [tiempoRestante]);

  const habitaciones = [
    {
      id: "sala",
      nombre: "Sala con Comedor",
      subtitulo: "Habitación 1 • LED Rojo (Pin 8)",
      icono: "🛋️",
      on: "sala/on",
      off: "sala/off",
      tieneTimer: true,
    },
    {
      id: "habPeq",
      nombre: "Habitación Pequeña",
      subtitulo: "LED Amarillo (Pin 9)",
      icono: "🛏️",
      on: "habpeq/on",
      off: "habpeq/off",
      tieneTimer: false,
    },
    {
      id: "habGde",
      nombre: "Habitación Grande",
      subtitulo: "LED Verde (Pin 10)",
      icono: "🛌",
      on: "habgde/on",
      off: "habgde/off",
      tieneTimer: false,
    },
    {
      id: "bano",
      nombre: "Baño",
      subtitulo: "LED Azul (Pin 11)",
      icono: "🚿",
      on: "bano/on",
      off: "bano/off",
      tieneTimer: false,
    },
  ];

  return (
    <div className="container">
      <header className="header">
        <h1>🏠 Panel de Domótica</h1>
        <p>Control de iluminación por WiFi (Red: SinGarabatos)</p>
        <div className="ip-box">
          <label htmlFor="ip">IP del Arduino: </label>
          <input
            id="ip"
            type="text"
            value={arduinoIp}
            onChange={(e) => setArduinoIp(e.target.value)}
          />
        </div>
      </header>

      <main className="grid">
        {habitaciones.map((hab) => {
          const encendida = luces[hab.id];
          return (
            <div key={hab.id} className={`card ${encendida ? "activa" : ""}`}>
              <div className="icono">{hab.icono}</div>
              <h2>{hab.nombre}</h2>
              <p className="subtitulo">{hab.subtitulo}</p>

              <span className={`estado ${encendida ? "on" : "off"}`}>
                {encendida ? "💡 ENCENDIDA" : "🌑 APAGADA"}
              </span>

              <button
                className={`btn ${encendida ? "btn-off" : "btn-on"}`}
                onClick={() => toggleLuz(hab.id, hab.on, hab.off)}
              >
                {encendida ? "Apagar Luz" : "Encender Luz"}
              </button>

              {hab.tieneTimer && (
                <div className="timer-box">
                  <p className="timer-titulo">⏱️ Apagado programado</p>
                  <div className="timer-controls">
                    <input
                      type="number"
                      min="1"
                      max="3600"
                      value={segundosTimer}
                      onChange={(e) => setSegundosTimer(e.target.value)}
                    />
                    <span>seg</span>
                    <button className="btn-timer" onClick={activarTimerSala}>
                      Programar
                    </button>
                  </div>
                  {tiempoRestante > 0 && (
                    <p className="contador">
                      Se apagará en <strong>{tiempoRestante}s</strong>
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </main>
    </div>
  );
}

export default App;