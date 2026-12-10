import { useEffect, useState } from "react";
import "./App.css";

const URL_API = "/api-universidades/search";

function App() {
  const [busqueda, setBusqueda] = useState("");          
  const [universidades, setUniversidades] = useState([]); 
  const [cargando, setCargando] = useState(true);         
  const [error, setError] = useState("");              

  useEffect(() => {
    const controlador = new AbortController();
    const temporizador = setTimeout(async () => {
      try {
        setCargando(true);
        setError("");

        const parametros = new URLSearchParams({ country: "Peru" });
        if (busqueda.trim() !== "") {
          parametros.set("name", busqueda.trim());
        }

        const respuesta = await fetch(`${URL_API}?${parametros}`, {
          signal: controlador.signal,
        });

        if (!respuesta.ok) {
          throw new Error(`Error ${respuesta.status}`);
        }

        const datos = await respuesta.json();
        setUniversidades(datos);
      } catch (err) {
        if (err.name === "AbortError") return;
        setUniversidades([]);
        setError("No se pudo cargar la información. Inténtalo de nuevo.");
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(temporizador);
      controlador.abort();
    };
  }, [busqueda]);

  return (
    <main className="contenedor">
      <h1>Universidades del Perú</h1>

      <input
        type="text"
        placeholder="Escribe el nombre de una universidad"
        value={busqueda}
        onChange={(evento) => setBusqueda(evento.target.value)}
      />

      {cargando && <p className="aviso">Cargando...</p>}
      {error && <p className="aviso error">{error}</p>}
      {!cargando && !error && universidades.length === 0 && (
        <p className="aviso">No se encontraron universidades.</p>
      )}

      <ul className="lista">
        {universidades.map((u) => (
          <li key={`${u.name}-${u.domains?.[0]}`} className="tarjeta">
            <h2>{u.name}</h2>
            <p><strong>País:</strong> {u.country}</p>
            <p><strong>Dominio:</strong> {u.domains?.[0]}</p>
            <p>
              <strong>Página web:</strong>{" "}
              <a href={u.web_pages?.[0]} target="_blank" rel="noreferrer">
                {u.web_pages?.[0]}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;