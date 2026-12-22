"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

// Aviso de version nueva: aparece una sola vez por telefono, a quienes ya tenian cuenta.
const CLAVE = "novedad-app-roja";
const PUBLICADA = "2026-12-23";

export function NovedadApp() {
  const { user } = useAuth();
  const [abierta, setAbierta] = useState(false);
  const [iphone, setIphone] = useState(false);

  useEffect(() => {
    if (!user || user.created_at >= PUBLICADA) return;
    try {
      if (localStorage.getItem(CLAVE)) return;
    } catch {
      return; // sin memoria en el navegador apareceria en cada pantalla
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIphone(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    setAbierta(true);
  }, [user]);

  if (!abierta) return null;

  const cerrar = () => {
    localStorage.setItem(CLAVE, "1");
    setAbierta(false);
  };

  return (
    <div className="app-novedad" role="dialog" aria-modal="true" aria-labelledby="novedad-titulo">
      <div>
        <header>
          <img src="/icons/app-192.png" alt="" width={72} height={72} />
          <h2 id="novedad-titulo">La app se renovó</h2>
        </header>
        <section>
          <p>Diseño nuevo, más fácil de leer mientras entrenás, y 40 animaciones nuevas de ejercicios. Tu plan y tus registros siguen igual.</p>
          <p className="font-bold">Para tener el logo nuevo en tu teléfono</p>
          {iphone ? (
            <ol>
              <li>Borrá el ícono viejo de la pantalla de inicio.</li>
              <li>Abrí la página en Safari y tocá Compartir.</li>
              <li>Elegí “Agregar a inicio” e ingresá con tu email y contraseña.</li>
            </ol>
          ) : (
            <p>Suele cambiar solo en unos días. Si no cambia, borrá la app y volvé a instalarla desde la página.</p>
          )}
          <button type="button" className="app-cta" onClick={cerrar} autoFocus>Entendido</button>
        </section>
      </div>
    </div>
  );
}
