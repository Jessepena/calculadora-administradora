import { useState, useEffect, useCallback } from "react";

const UMBRAL_USD = 1500;
const PORCENTAJE_BAJO = 0.15;
const PORCENTAJE_ALTO = 0.10;

function useIsMobile(breakpoint = 560) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [breakpoint]);
  return isMobile;
}

const MESES_NOMBRES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const YEAR_ACTUAL = new Date().getFullYear();

function generarId() {
  return Math.random().toString(36).slice(2, 10);
}

function crearReservaVacia() {
  return { id: generarId(), monto: "", moneda: "USD" };
}

function crearMesVacio() {
  const ahora = new Date();
  return {
    id: generarId(),
    mes: ahora.getMonth(),
    anio: YEAR_ACTUAL,
    reservas: [crearReservaVacia()],
  };
}

function formatoPesos(n) {
  return new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    minimumFractionDigits: 2,
  }).format(n);
}

function formatoDolares(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);
}

function calcularPago(totalDOP, tasaCambio) {
  const umbralDOP = UMBRAL_USD * tasaCambio;
  if (totalDOP <= umbralDOP) {
    const pago = totalDOP * PORCENTAJE_BAJO;
    return {
      totalDOP,
      umbralDOP,
      montoBase: totalDOP,
      montoExcedente: 0,
      pagoBase: pago,
      pagoExcedente: 0,
      pagoTotal: pago,
    };
  }
  const pagoBase = umbralDOP * PORCENTAJE_BAJO;
  const excedente = totalDOP - umbralDOP;
  const pagoExcedente = excedente * PORCENTAJE_ALTO;
  return {
    totalDOP,
    umbralDOP,
    montoBase: umbralDOP,
    montoExcedente: excedente,
    pagoBase,
    pagoExcedente,
    pagoTotal: pagoBase + pagoExcedente,
  };
}

/* ─── Styles ─── */
const font = `'DM Sans', 'Segoe UI', system-ui, sans-serif`;
const monoFont = `'DM Mono', 'Fira Code', 'Consolas', monospace`;

const palette = {
  bg: "#FAFAF8",
  card: "#FFFFFF",
  border: "#E8E6E1",
  borderFocus: "#BEB9AD",
  text: "#2C2A25",
  textSoft: "#7A776E",
  accent: "#3D7C54",
  accentLight: "#EAF4EE",
  accentHover: "#326843",
  danger: "#C4553A",
  dangerLight: "#FDF0ED",
  warm: "#F5F3EF",
  tag: "#F0EDE7",
};

const shadow = "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)";
const shadowLg = "0 4px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.08)";

/* ─── Components ─── */

function Boton({ children, onClick, variante = "primario", disabled, style }) {
  const base = {
    fontFamily: font,
    fontSize: 14,
    fontWeight: 600,
    border: "none",
    borderRadius: 8,
    cursor: disabled ? "not-allowed" : "pointer",
    padding: "10px 18px",
    transition: "all 0.15s ease",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    opacity: disabled ? 0.5 : 1,
  };
  const variantes = {
    primario: {
      background: palette.accent,
      color: "#fff",
    },
    secundario: {
      background: palette.warm,
      color: palette.text,
      border: `1px solid ${palette.border}`,
    },
    peligro: {
      background: "transparent",
      color: palette.danger,
      padding: "6px 10px",
      fontSize: 13,
    },
    fantasma: {
      background: "transparent",
      color: palette.accent,
      padding: "6px 12px",
      fontSize: 13,
      fontWeight: 500,
    },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...variantes[variante], ...style }}
      onMouseEnter={(e) => {
        if (variante === "primario" && !disabled) e.target.style.background = palette.accentHover;
      }}
      onMouseLeave={(e) => {
        if (variante === "primario") e.target.style.background = palette.accent;
      }}
    >
      {children}
    </button>
  );
}

function TasaCambioSection({ tasa, setTasa, modoTasa, setModoTasa }) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const mobile = useIsMobile();

  const buscarTasa = async () => {
    setCargando(true);
    setError("");
    try {
      const r = await fetch("https://open.er-api.com/v6/latest/USD");
      const data = await r.json();
      if (data?.rates?.DOP) {
        setTasa(data.rates.DOP.toFixed(2));
        setModoTasa("auto");
      } else {
        setError("No se pudo obtener la tasa. Introdúcela manualmente.");
      }
    } catch {
      setError("Error de conexión. Introduce la tasa manualmente.");
    }
    setCargando(false);
  };

  return (
    <div style={{
      background: palette.card,
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      padding: mobile ? "16px" : "20px 24px",
      boxShadow: shadow,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <span style={{ fontSize: 18 }}>💱</span>
        <h2 style={{ fontFamily: font, fontSize: mobile ? 15 : 16, fontWeight: 700, color: palette.text, margin: 0 }}>
          Tasa de Cambio (USD → DOP)
        </h2>
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: mobile ? "stretch" : "flex-end", flexDirection: mobile ? "column" : "row", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <label style={{ fontFamily: font, fontSize: 12, color: palette.textSoft, fontWeight: 500, display: "block", marginBottom: 6 }}>
            1 USD =
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
            <input
              type="number"
              inputMode="decimal"
              value={tasa}
              onChange={(e) => { setTasa(e.target.value); setModoTasa("manual"); }}
              placeholder="ej. 60.50"
              style={{
                fontFamily: monoFont,
                fontSize: mobile ? 18 : 20,
                fontWeight: 700,
                color: palette.text,
                border: `1.5px solid ${palette.border}`,
                borderRadius: "8px 0 0 8px",
                padding: "10px 14px",
                width: "100%",
                minWidth: 0,
                outline: "none",
                background: palette.bg,
                transition: "border-color 0.15s",
                boxSizing: "border-box",
              }}
              onFocus={(e) => e.target.style.borderColor = palette.accent}
              onBlur={(e) => e.target.style.borderColor = palette.border}
            />
            <span style={{
              fontFamily: font,
              fontSize: 14,
              fontWeight: 600,
              color: palette.textSoft,
              background: palette.warm,
              border: `1.5px solid ${palette.border}`,
              borderLeft: "none",
              borderRadius: "0 8px 8px 0",
              padding: "11.5px 14px",
              whiteSpace: "nowrap",
            }}>
              DOP
            </span>
          </div>
        </div>

        <Boton onClick={buscarTasa} variante="secundario" disabled={cargando} style={mobile ? { justifyContent: "center" } : {}}>
          {cargando ? "⏳ Buscando..." : "🔄 Buscar tasa actual"}
        </Boton>
      </div>

      {modoTasa === "auto" && tasa && (
        <p style={{ fontFamily: font, fontSize: 12, color: palette.accent, marginTop: 10, marginBottom: 0 }}>
          ✓ Tasa obtenida automáticamente
        </p>
      )}
      {error && (
        <p style={{ fontFamily: font, fontSize: 12, color: palette.danger, marginTop: 10, marginBottom: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}

function MontoInput({ valor, moneda, onChange }) {
  const [editando, setEditando] = useState(false);
  const [textoLocal, setTextoLocal] = useState(valor);

  useEffect(() => {
    if (!editando) setTextoLocal(valor);
  }, [valor, editando]);

  const simbolo = moneda === "USD" ? "$" : "RD$";

  const formatearMonto = (v) => {
    const num = parseFloat(v);
    if (!v || isNaN(num)) return "";
    if (moneda === "USD") {
      return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return num.toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const valorFormateado = formatearMonto(valor);

  const prefixStyle = (focused) => ({
    fontFamily: font, fontSize: 13, fontWeight: 600, color: palette.textSoft,
    background: palette.warm, border: `1.5px solid ${focused ? palette.accent : palette.border}`,
    borderRight: "none", borderRadius: "6px 0 0 6px",
    padding: "8px 10px", whiteSpace: "nowrap",
  });

  if (editando) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        <span style={prefixStyle(true)}>{simbolo}</span>
        <input
          autoFocus
          type="number"
          inputMode="decimal"
          value={textoLocal}
          onChange={(e) => { setTextoLocal(e.target.value); onChange(e.target.value); }}
          onBlur={() => setEditando(false)}
          onKeyDown={(e) => { if (e.key === "Enter") setEditando(false); }}
          placeholder="0.00"
          style={{
            fontFamily: monoFont, fontSize: 15, fontWeight: 600,
            color: palette.text, border: `1.5px solid ${palette.accent}`,
            borderRadius: "0 6px 6px 0", padding: "8px 12px", width: "100%",
            minWidth: 0, outline: "none", background: "#fff", boxSizing: "border-box",
          }}
        />
      </div>
    );
  }

  return (
    <div
      onClick={() => setEditando(true)}
      style={{ display: "flex", alignItems: "center", gap: 0, cursor: "text" }}
    >
      <span style={prefixStyle(false)}>{simbolo}</span>
      <div style={{
        fontFamily: monoFont, fontSize: 15, fontWeight: 600,
        color: valorFormateado ? palette.text : palette.textSoft,
        border: `1.5px solid ${palette.border}`, borderRadius: "0 6px 6px 0",
        padding: "8px 12px", width: "100%", background: palette.bg,
        boxSizing: "border-box", minHeight: 40, minWidth: 0,
        transition: "border-color 0.15s",
      }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = palette.borderFocus}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = palette.border}
      >
        {valorFormateado || "0.00"}
      </div>
    </div>
  );
}

function ReservaCard({ reserva, index, onChange, onEliminar, canEliminar }) {
  return (
    <div style={{
      background: palette.bg, borderRadius: 10, padding: 14,
      border: `1px solid ${palette.border}`, display: "flex", flexDirection: "column", gap: 10,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: font, fontSize: 13, fontWeight: 600, color: palette.textSoft }}>
          Reserva {index + 1}
        </span>
        {canEliminar && (
          <button onClick={() => onEliminar(reserva.id)} style={{
            background: palette.dangerLight, border: "none", cursor: "pointer",
            color: palette.danger, fontSize: 12, fontWeight: 600, fontFamily: font,
            padding: "4px 10px", borderRadius: 6,
          }}>Eliminar</button>
        )}
      </div>
      <div style={{ display: "flex", gap: 0 }}>
        {["USD", "DOP"].map((m) => (
          <button key={m} onClick={() => onChange(reserva.id, "moneda", m)} style={{
            fontFamily: font, fontSize: 13, fontWeight: 600,
            padding: "9px 0", border: `1.5px solid ${palette.border}`, cursor: "pointer", flex: 1,
            background: reserva.moneda === m ? palette.accent : palette.card,
            color: reserva.moneda === m ? "#fff" : palette.textSoft,
            borderRadius: m === "USD" ? "6px 0 0 6px" : "0 6px 6px 0",
            borderLeft: m === "DOP" ? "none" : undefined,
            transition: "all 0.12s ease",
          }}>
            {m === "USD" ? "$ Dólares" : "RD$ Pesos"}
          </button>
        ))}
      </div>
      <MontoInput
        valor={reserva.monto}
        moneda={reserva.moneda}
        onChange={(v) => onChange(reserva.id, "monto", v)}
      />
    </div>
  );
}

function TablaReservas({ reservas, onChange, onAgregar, onEliminar }) {
  const mobile = useIsMobile();

  if (mobile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {reservas.map((r, i) => (
          <ReservaCard
            key={r.id}
            reserva={r}
            index={i}
            onChange={onChange}
            onEliminar={onEliminar}
            canEliminar={reservas.length > 1}
          />
        ))}
        <Boton onClick={onAgregar} variante="fantasma" style={{ alignSelf: "flex-start" }}>
          + Agregar reserva
        </Boton>
      </div>
    );
  }

  return (
    <div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: font }}>
        <thead>
          <tr>
            <th style={{
              textAlign: "left", fontSize: 11, fontWeight: 600, color: palette.textSoft,
              textTransform: "uppercase", letterSpacing: "0.05em",
              padding: "8px 12px", borderBottom: `2px solid ${palette.border}`,
            }}>#</th>
            <th style={{
              textAlign: "left", fontSize: 11, fontWeight: 600, color: palette.textSoft,
              textTransform: "uppercase", letterSpacing: "0.05em",
              padding: "8px 12px", borderBottom: `2px solid ${palette.border}`,
            }}>Monto</th>
            <th style={{
              textAlign: "center", fontSize: 11, fontWeight: 600, color: palette.textSoft,
              textTransform: "uppercase", letterSpacing: "0.05em",
              padding: "8px 12px", borderBottom: `2px solid ${palette.border}`,
            }}>Moneda</th>
            <th style={{
              textAlign: "center", fontSize: 11, fontWeight: 600, color: palette.textSoft,
              textTransform: "uppercase", letterSpacing: "0.05em",
              padding: "8px 12px", borderBottom: `2px solid ${palette.border}`, width: 50,
            }}></th>
          </tr>
        </thead>
        <tbody>
          {reservas.map((r, i) => (
            <tr key={r.id} style={{ borderBottom: `1px solid ${palette.border}` }}>
              <td style={{ padding: "10px 12px", color: palette.textSoft, fontSize: 13, fontWeight: 500 }}>
                {i + 1}
              </td>
              <td style={{ padding: "8px 12px" }}>
                <MontoInput
                  valor={r.monto}
                  moneda={r.moneda}
                  onChange={(v) => onChange(r.id, "monto", v)}
                />
              </td>
              <td style={{ padding: "8px 12px", textAlign: "center" }}>
                <div style={{ display: "inline-flex", borderRadius: 6, overflow: "hidden", border: `1.5px solid ${palette.border}` }}>
                  {["USD", "DOP"].map((m) => (
                    <button
                      key={m}
                      onClick={() => onChange(r.id, "moneda", m)}
                      style={{
                        fontFamily: font, fontSize: 12, fontWeight: 600,
                        padding: "7px 14px", border: "none", cursor: "pointer",
                        background: r.moneda === m ? palette.accent : palette.bg,
                        color: r.moneda === m ? "#fff" : palette.textSoft,
                        transition: "all 0.12s ease",
                      }}
                    >
                      {m === "USD" ? "$ USD" : "RD$ DOP"}
                    </button>
                  ))}
                </div>
              </td>
              <td style={{ padding: "8px 12px", textAlign: "center" }}>
                {reservas.length > 1 && (
                  <button
                    onClick={() => onEliminar(r.id)}
                    style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: palette.textSoft, fontSize: 16, padding: 4,
                      borderRadius: 4, transition: "color 0.12s",
                      lineHeight: 1,
                    }}
                    onMouseEnter={(e) => e.target.style.color = palette.danger}
                    onMouseLeave={(e) => e.target.style.color = palette.textSoft}
                    title="Eliminar reserva"
                  >
                    ✕
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ padding: "12px 0 4px" }}>
        <Boton onClick={onAgregar} variante="fantasma">+ Agregar reserva</Boton>
      </div>
    </div>
  );
}

function BloqueResultado({ label, valor, sub, destacado }) {
  return (
    <div style={{
      background: destacado ? palette.accentLight : palette.warm,
      borderRadius: 10,
      padding: "14px 18px",
      border: destacado ? `2px solid ${palette.accent}` : `1px solid ${palette.border}`,
    }}>
      <p style={{ fontFamily: font, fontSize: 12, color: palette.textSoft, fontWeight: 500, margin: "0 0 4px" }}>
        {label}
      </p>
      <p style={{
        fontFamily: monoFont, fontSize: destacado ? 24 : 18, fontWeight: 700,
        color: destacado ? palette.accent : palette.text, margin: 0,
      }}>
        {valor}
      </p>
      {sub && (
        <p style={{ fontFamily: font, fontSize: 11, color: palette.textSoft, margin: "4px 0 0" }}>
          {sub}
        </p>
      )}
    </div>
  );
}

function MesCard({ mes, onUpdate, onRemove, tasa, resultados }) {
  const mobile = useIsMobile();

  const actualizarReserva = (reservaId, campo, valor) => {
    const nuevas = mes.reservas.map((r) =>
      r.id === reservaId ? { ...r, [campo]: valor } : r
    );
    onUpdate({ ...mes, reservas: nuevas });
  };

  const agregarReserva = () => {
    onUpdate({ ...mes, reservas: [...mes.reservas, crearReservaVacia()] });
  };

  const eliminarReserva = (reservaId) => {
    onUpdate({ ...mes, reservas: mes.reservas.filter((r) => r.id !== reservaId) });
  };

  const tieneReservas = mes.reservas.some((r) => r.monto && parseFloat(r.monto) > 0);
  const cardPad = mobile ? "14px" : "16px 24px";
  const resultPad = mobile ? "16px 14px" : "20px 24px";
  const gridCols = mobile ? "1fr" : "repeat(auto-fit, minmax(200px, 1fr))";

  return (
    <div style={{
      background: palette.card,
      borderRadius: 12,
      border: `1px solid ${palette.border}`,
      boxShadow: shadow,
      overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{
        padding: cardPad,
        background: palette.warm,
        borderBottom: `1px solid ${palette.border}`,
        display: "flex",
        alignItems: mobile ? "flex-start" : "center",
        justifyContent: "space-between",
        flexDirection: mobile ? "column" : "row",
        gap: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 20 }}>📅</span>
          <select
            value={mes.mes}
            onChange={(e) => onUpdate({ ...mes, mes: parseInt(e.target.value) })}
            style={{
              fontFamily: font, fontSize: mobile ? 15 : 16, fontWeight: 700, color: palette.text,
              border: `1.5px solid ${palette.border}`, borderRadius: 6,
              padding: "8px 12px", background: palette.card, cursor: "pointer",
              outline: "none",
            }}
          >
            {MESES_NOMBRES.map((n, i) => (
              <option key={i} value={i}>{n}</option>
            ))}
          </select>
          <input
            type="number"
            inputMode="numeric"
            value={mes.anio}
            onChange={(e) => onUpdate({ ...mes, anio: parseInt(e.target.value) || YEAR_ACTUAL })}
            style={{
              fontFamily: monoFont, fontSize: mobile ? 15 : 16, fontWeight: 700, color: palette.text,
              border: `1.5px solid ${palette.border}`, borderRadius: 6,
              padding: "8px 12px", width: 76, background: palette.card, outline: "none",
            }}
          />
        </div>
        <Boton onClick={onRemove} variante="peligro">🗑 Eliminar mes</Boton>
      </div>

      {/* Tabla de reservas */}
      <div style={{ padding: cardPad }}>
        <TablaReservas
          reservas={mes.reservas}
          onChange={actualizarReserva}
          onAgregar={agregarReserva}
          onEliminar={eliminarReserva}
        />
      </div>

      {/* Resultados */}
      {resultados && tieneReservas && (
        <div style={{
          padding: resultPad,
          borderTop: `1px solid ${palette.border}`,
          background: palette.bg,
        }}>
          <p style={{ fontFamily: font, fontSize: 13, fontWeight: 600, color: palette.textSoft, margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Desglose — {MESES_NOMBRES[mes.mes]} {mes.anio}
          </p>

          {/* Sección 1: Ingresos por moneda */}
          <p style={{ fontFamily: font, fontSize: 12, fontWeight: 600, color: palette.accent, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Ingresos del mes
          </p>
          <div style={{ display: "grid", gridTemplateColumns: gridCols, gap: 10, marginBottom: 16 }}>
            {resultados.cantReservasUSD > 0 && (
              <BloqueResultado
                label={`Reservas en dólares (${resultados.cantReservasUSD})`}
                valor={formatoDolares(resultados.totalUSD)}
                sub={`Convertido: ${formatoPesos(resultados.usdEnDOP)}`}
              />
            )}
            {resultados.cantReservasDOP > 0 && (
              <BloqueResultado
                label={`Reservas en pesos (${resultados.cantReservasDOP})`}
                valor={formatoPesos(resultados.totalDOPDirecto)}
              />
            )}
            <BloqueResultado
              label="Total del mes (en RD$)"
              valor={formatoPesos(resultados.totalDOP)}
              sub={tasa ? `Equivale a ≈ ${formatoDolares(resultados.totalDOP / parseFloat(tasa))} USD` : null}
            />
          </div>

          {/* Separador */}
          <div style={{ borderTop: `1px dashed ${palette.border}`, margin: "4px 0 16px" }} />

          {/* Sección 2: Cálculo del pago */}
          <p style={{ fontFamily: font, fontSize: 12, fontWeight: 600, color: palette.accent, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Cálculo del pago
          </p>
          <div style={{ display: "grid", gridTemplateColumns: gridCols, gap: 10 }}>
            <BloqueResultado
              label={`15% — primeros ${tasa ? formatoPesos(resultados.umbralDOP) : "RD$ equiv. a $1,500"}`}
              valor={formatoPesos(resultados.pagoBase)}
              sub={`${formatoPesos(resultados.montoBase)} × 15%`}
            />
            <BloqueResultado
              label="10% — excedente"
              valor={formatoPesos(resultados.pagoExcedente)}
              sub={resultados.montoExcedente > 0 ? `${formatoPesos(resultados.montoExcedente)} × 10%` : "No hay excedente este mes"}
            />
            <BloqueResultado
              label="Pago a la administradora"
              valor={formatoPesos(resultados.pagoTotal)}
              sub={tasa ? `≈ ${formatoDolares(resultados.pagoTotal / parseFloat(tasa))} USD` : null}
              destacado
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function CalculadoraAdmin() {
  const [tasa, setTasa] = useState("");
  const [modoTasa, setModoTasa] = useState("manual");
  const [meses, setMeses] = useState([crearMesVacio()]);
  const [resultados, setResultados] = useState({});
  const mobile = useIsMobile();

  const agregarMes = () => {
    setMeses([...meses, crearMesVacio()]);
  };

  const actualizarMes = (id, mesActualizado) => {
    setMeses(meses.map((m) => (m.id === id ? mesActualizado : m)));
  };

  const eliminarMes = (id) => {
    if (meses.length === 1) return;
    setMeses(meses.filter((m) => m.id !== id));
    const nuevosResultados = { ...resultados };
    delete nuevosResultados[id];
    setResultados(nuevosResultados);
  };

  const calcular = useCallback(() => {
    const tasaNum = parseFloat(tasa);
    if (!tasaNum || tasaNum <= 0) return;

    const nuevosResultados = {};
    meses.forEach((mes) => {
      let totalUSD = 0;
      let totalDOPDirecto = 0;
      mes.reservas.forEach((r) => {
        const monto = parseFloat(r.monto);
        if (!monto || monto <= 0) return;
        if (r.moneda === "USD") {
          totalUSD += monto;
        } else {
          totalDOPDirecto += monto;
        }
      });
      const usdEnDOP = totalUSD * tasaNum;
      const totalDOP = usdEnDOP + totalDOPDirecto;
      if (totalDOP > 0) {
        nuevosResultados[mes.id] = {
          ...calcularPago(totalDOP, tasaNum),
          totalUSD,
          totalDOPDirecto,
          usdEnDOP,
          cantReservasUSD: mes.reservas.filter(r => r.moneda === "USD" && parseFloat(r.monto) > 0).length,
          cantReservasDOP: mes.reservas.filter(r => r.moneda === "DOP" && parseFloat(r.monto) > 0).length,
        };
      }
    });
    setResultados(nuevosResultados);
  }, [tasa, meses]);

  const tasaValida = tasa && parseFloat(tasa) > 0;
  const hayReservas = meses.some((m) => m.reservas.some((r) => r.monto && parseFloat(r.monto) > 0));

  const pagoGranTotal = Object.values(resultados).reduce((sum, r) => sum + r.pagoTotal, 0);

  return (
    <div style={{
      fontFamily: font,
      background: palette.bg,
      minHeight: "100vh",
      padding: "0 0 60px",
    }}>
      {/* Header */}
      <div style={{
        background: palette.card,
        borderBottom: `1px solid ${palette.border}`,
        padding: mobile ? "20px 16px 18px" : "28px 24px 24px",
        textAlign: "center",
        marginBottom: mobile ? 16 : 24,
      }}>
        <p style={{ fontSize: mobile ? 24 : 28, margin: "0 0 6px" }}>🏠</p>
        <h1 style={{
          fontFamily: font, fontSize: mobile ? 18 : 22, fontWeight: 800,
          color: palette.text, margin: "0 0 6px", letterSpacing: "-0.02em",
        }}>
          Calculadora de Pago
        </h1>
        <p style={{ fontFamily: font, fontSize: mobile ? 12 : 14, color: palette.textSoft, margin: 0, lineHeight: 1.5 }}>
          15% hasta US$1,500 · 10% del excedente · Resultado en RD$
        </p>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: mobile ? "0 10px" : "0 16px", display: "flex", flexDirection: "column", gap: mobile ? 14 : 20 }}>
        {/* Tasa de Cambio */}
        <TasaCambioSection tasa={tasa} setTasa={setTasa} modoTasa={modoTasa} setModoTasa={setModoTasa} />

        {/* Meses */}
        {meses.map((mes) => (
          <MesCard
            key={mes.id}
            mes={mes}
            onUpdate={(m) => actualizarMes(mes.id, m)}
            onRemove={() => eliminarMes(mes.id)}
            tasa={tasa}
            resultados={resultados[mes.id]}
          />
        ))}

        {/* Acciones */}
        <div style={{
          display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center",
          flexDirection: mobile ? "column" : "row",
        }}>
          <Boton onClick={agregarMes} variante="secundario" style={mobile ? { justifyContent: "center" } : {}}>
            📅 Agregar otro mes
          </Boton>
          <Boton onClick={calcular} disabled={!tasaValida || !hayReservas} style={mobile ? { justifyContent: "center" } : {}}>
            🧮 Calcular Pago
          </Boton>
        </div>

        {/* Gran Total */}
        {Object.keys(resultados).length > 1 && pagoGranTotal > 0 && (
          <div style={{
            background: palette.accent,
            borderRadius: 12,
            padding: mobile ? "20px 16px" : "24px 28px",
            textAlign: "center",
            boxShadow: shadowLg,
          }}>
            <p style={{ fontFamily: font, fontSize: mobile ? 12 : 13, color: "rgba(255,255,255,0.75)", fontWeight: 500, margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Total a pagar — Todos los meses
            </p>
            <p style={{ fontFamily: monoFont, fontSize: mobile ? 26 : 32, fontWeight: 800, color: "#fff", margin: 0 }}>
              {formatoPesos(pagoGranTotal)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
