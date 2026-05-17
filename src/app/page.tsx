"use client";

import { useState, useEffect, useCallback } from "react";
import { jsPDF } from "jspdf";

type TipoTrabajo = "servicio" | "producto" | "personalizado" | "prototipo";

const MULTIPLICADORES: Record<TipoTrabajo, { label: string; min: number; max: number }> = {
  servicio:      { label: "Servicio (cliente da STL)", min: 2.5, max: 3.0 },
  producto:      { label: "Producto genérico",         min: 3.0, max: 4.0 },
  personalizado: { label: "Personalizado (nombre/logo)", min: 4.0, max: 6.0 },
  prototipo:     { label: "Prototipo / Urgente",       min: 5.0, max: 8.0 },
};

const DESCUENTOS_VOLUMEN = [
  { desde: 1,   hasta: 4,   descuento: 0,    label: "1-4 uds (sin descuento)" },
  { desde: 5,   hasta: 9,   descuento: 0.20, label: "5-9 uds (-20%)" },
  { desde: 10,  hasta: 24,  descuento: 0.30, label: "10-24 uds (-30%)" },
  { desde: 25,  hasta: 49,  descuento: 0.40, label: "25-49 uds (-40%)" },
  { desde: 50,  hasta: Infinity, descuento: 0.50, label: "50+ uds (-50%)" },
];

function getDescuento(cantidad: number) {
  return DESCUENTOS_VOLUMEN.find((d) => cantidad >= d.desde && cantidad <= d.hasta) ?? DESCUENTOS_VOLUMEN[0];
}

function redondearPrecio(precio: number): number {
  if (precio <= 5000) return Math.round(precio / 500) * 500;
  if (precio <= 20000) return Math.round(precio / 1000) * 1000;
  return Math.round(precio / 5000) * 5000;
}

const PRECIOS_MINIMOS = [
  { label: "Mini (< 20 min)", min: 3000 },
  { label: "Pequeña (20 min - 1 hora)", min: 5000 },
  { label: "Mediana (1-4 horas)", min: 15000 },
  { label: "Grande (4-8 horas)", min: 35000 },
  { label: "XL (8+ horas)", min: 60000 },
];

interface Cotizacion {
  costoMaterial: number;
  costoElectricidad: number;
  costoDesgaste: number;
  subtotal: number;
  precioUnitarioMin: number;
  precioUnitarioMax: number;
  precioMinimo: number;
  multiplicadorMin: number;
  multiplicadorMax: number;
  cantidad: number;
  descuento: number;
  precioUnitarioDescMin: number;
  precioUnitarioDescMax: number;
  totalMin: number;
  totalMax: number;
}

interface HistorialItem {
  id: string;
  fecha: string;
  nombrePieza: string;
  gramos: number;
  horas: number;
  minutos: number;
  tipo: TipoTrabajo;
  cotizacion: Cotizacion;
}

function calcularPrecioMinimo(horas: number): number {
  if (horas < 0.33) return 3000;
  if (horas < 1) return 5000;
  if (horas <= 4) return 15000;
  if (horas <= 8) return 35000;
  return 60000;
}

function formatCOP(value: number): string {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
}

function getHistorial(): HistorialItem[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem("nexo3d_historial");
  return data ? JSON.parse(data) : [];
}

function saveHistorial(items: HistorialItem[]) {
  localStorage.setItem("nexo3d_historial", JSON.stringify(items));
}

export default function Home() {
  const [nombrePieza, setNombrePieza] = useState<string>("");
  const [gramos, setGramos] = useState<string>("");
  const [horas, setHoras] = useState<string>("");
  const [minutos, setMinutos] = useState<string>("");
  const [cantidad, setCantidad] = useState<string>("1");
  const [precioKg, setPrecioKg] = useState<string>("75000");
  const [tipo, setTipo] = useState<TipoTrabajo>("producto");
  const [costoElectricidad, setCostoElectricidad] = useState<string>("100");
  const [costoDesgaste, setCostoDesgaste] = useState<string>("500");
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [historial, setHistorial] = useState<HistorialItem[]>([]);
  const [mostrarHistorial, setMostrarHistorial] = useState(false);

  const cantidadNum = Math.max(1, parseInt(cantidad) || 1);
  const descuentoInfo = getDescuento(cantidadNum);

  useEffect(() => {
    setHistorial(getHistorial());
  }, []);

  function calcular() {
    const g = parseFloat(gramos) || 0;
    const h = (parseFloat(horas) || 0) + (parseFloat(minutos) || 0) / 60;
    const pkg = parseFloat(precioKg) || 75000;
    const elec = parseFloat(costoElectricidad) || 100;
    const desg = parseFloat(costoDesgaste) || 500;
    const cant = cantidadNum;

    const costoMat = g * (pkg / 1000);
    const costoElec = h * elec;
    const costoDesg = h * desg;
    const subtotal = costoMat + costoElec + costoDesg;

    const mult = MULTIPLICADORES[tipo];
    const minimo = calcularPrecioMinimo(h);

    const precioUnitarioMin = redondearPrecio(Math.max(subtotal * mult.min, minimo));
    const precioUnitarioMax = redondearPrecio(Math.max(subtotal * mult.max, minimo));

    const desc = descuentoInfo.descuento;
    // Safety floor: 55% margen mínimo siempre (1.55x costo)
    const pisoSeguridad = subtotal * 1.55;
    const precioUnitarioDescMin = redondearPrecio(Math.max(precioUnitarioMin * (1 - desc), pisoSeguridad));
    const precioUnitarioDescMax = redondearPrecio(Math.max(precioUnitarioMax * (1 - desc), pisoSeguridad));

    const nuevaCotizacion: Cotizacion = {
      costoMaterial: costoMat,
      costoElectricidad: costoElec,
      costoDesgaste: costoDesg,
      subtotal,
      precioUnitarioMin,
      precioUnitarioMax,
      precioMinimo: minimo,
      multiplicadorMin: mult.min,
      multiplicadorMax: mult.max,
      cantidad: cant,
      descuento: desc,
      precioUnitarioDescMin,
      precioUnitarioDescMax,
      totalMin: precioUnitarioDescMin * cant,
      totalMax: precioUnitarioDescMax * cant,
    };

    setCotizacion(nuevaCotizacion);

    const item: HistorialItem = {
      id: Date.now().toString(),
      fecha: new Date().toLocaleString("es-CO"),
      nombrePieza: nombrePieza || "Sin nombre",
      gramos: g,
      horas: parseFloat(horas) || 0,
      minutos: parseFloat(minutos) || 0,
      tipo,
      cotizacion: nuevaCotizacion,
    };
    const nuevoHistorial = [item, ...historial].slice(0, 50);
    setHistorial(nuevoHistorial);
    saveHistorial(nuevoHistorial);
  }

  // PDF para CLIENTE - Solo precio, sin costos ni ganancia
  const generarPDFCliente = useCallback((item?: HistorialItem) => {
    const datos = item ? item.cotizacion : cotizacion;
    const nombre = item ? item.nombrePieza : (nombrePieza || "Sin nombre");
    const tipoTrabajo = item ? item.tipo : tipo;

    if (!datos) return;

    const doc = new jsPDF();
    const pw = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(16, 16, 16);
    doc.rect(0, 0, pw, 50, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("NEXO 3D", 20, 25);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(160, 160, 160);
    doc.text("Servicio de impresión 3D profesional", 20, 35);
    doc.text(new Date().toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" }), pw - 20, 25, { align: "right" });

    let y = 65;

    // Título cotización
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 30, 30);
    doc.text("COTIZACIÓN", 20, y);
    y += 15;

    // Datos de la pieza
    doc.setFillColor(248, 248, 248);
    doc.roundedRect(20, y - 5, pw - 40, 30, 3, 3, "F");
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50, 50, 50);
    doc.text(`Pieza: ${nombre}`, 30, y + 5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Tipo de trabajo: ${MULTIPLICADORES[tipoTrabajo].label}`, 30, y + 15);
    doc.text(`Cantidad: ${datos.cantidad} unidad${datos.cantidad > 1 ? "es" : ""}`, pw - 30, y + 5, { align: "right" });
    y += 40;

    // Tabla de precios
    doc.setDrawColor(220, 220, 220);

    // Header tabla
    doc.setFillColor(240, 240, 240);
    doc.rect(20, y, pw - 40, 12, "F");
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(80, 80, 80);
    doc.text("Concepto", 30, y + 8);
    doc.text("Precio", pw - 30, y + 8, { align: "right" });
    y += 12;

    // Fila: precio unitario
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(10);
    doc.line(20, y, pw - 20, y);
    y += 10;
    doc.text("Precio por unidad", 30, y);
    doc.text(formatCOP(datos.precioUnitarioDescMax), pw - 30, y, { align: "right" });
    y += 5;

    // Descuento si aplica
    if (datos.descuento > 0) {
      y += 7;
      doc.line(20, y - 2, pw - 20, y - 2);
      doc.setTextColor(22, 163, 74);
      doc.text(`Descuento por volumen (${datos.cantidad} uds)`, 30, y + 5);
      doc.text(`-${(datos.descuento * 100).toFixed(0)}%`, pw - 30, y + 5, { align: "right" });
      y += 12;
      doc.setTextColor(60, 60, 60);
      doc.line(20, y, pw - 20, y);
      y += 10;
      doc.text("Precio unitario con descuento", 30, y);
      doc.setFont("helvetica", "bold");
      doc.text(formatCOP(datos.precioUnitarioDescMax), pw - 30, y, { align: "right" });
      y += 5;
    }

    if (datos.cantidad > 1) {
      y += 7;
      doc.setFont("helvetica", "normal");
      doc.line(20, y - 2, pw - 20, y - 2);
      y += 8;
      doc.setTextColor(80, 80, 80);
      doc.text(`Subtotal (${datos.cantidad} x ${formatCOP(datos.precioUnitarioDescMax)})`, 30, y);
      y += 5;
    }

    // Total destacado
    y += 15;
    doc.setFillColor(22, 163, 74);
    doc.roundedRect(20, y - 5, pw - 40, 30, 3, 3, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("TOTAL A PAGAR", 30, y + 8);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(formatCOP(datos.totalMax), pw - 30, y + 17, { align: "right" });
    y += 45;

    // Notas
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 150, 150);
    doc.text("* Precios en pesos colombianos (COP)", 20, y);
    y += 5;
    doc.text("* Cotización válida por 7 días", 20, y);
    y += 5;
    doc.text("* 50% de anticipo para iniciar producción", 20, y);

    // Footer
    const footerY = doc.internal.pageSize.getHeight() - 15;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, footerY - 5, pw - 20, footerY - 5);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("Nexo 3D - Impresión 3D profesional", 20, footerY);
    doc.text("WhatsApp: 3195029874", pw - 20, footerY, { align: "right" });

    doc.save(`cotizacion_cliente_${nombre.replace(/\s+/g, "_")}_${Date.now()}.pdf`);
  }, [cotizacion, nombrePieza, tipo]);

  // PDF INTERNO - Con todo el desglose (solo para ti)
  const generarPDFInterno = useCallback((item?: HistorialItem) => {
    const datos = item ? item.cotizacion : cotizacion;
    const nombre = item ? item.nombrePieza : (nombrePieza || "Sin nombre");
    const g = item ? item.gramos : (parseFloat(gramos) || 0);
    const h = item ? item.horas : (parseFloat(horas) || 0);
    const m = item ? item.minutos : (parseFloat(minutos) || 0);
    const tipoTrabajo = item ? item.tipo : tipo;

    if (!datos) return;

    const doc = new jsPDF();
    const pw = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(30, 30, 30);
    doc.rect(0, 0, pw, 40, "F");
    doc.setTextColor(255, 200, 50);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("NEXO 3D - INTERNO", 20, 20);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(200, 200, 200);
    doc.text("DOCUMENTO CONFIDENCIAL - NO COMPARTIR CON CLIENTE", 20, 30);
    doc.text(new Date().toLocaleString("es-CO"), pw - 20, 20, { align: "right" });

    let y = 55;
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`${nombre}`, 20, y);
    y += 8;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(`${MULTIPLICADORES[tipoTrabajo].label} | ${g}g | ${h}h ${m}min | ${datos.cantidad} uds`, 20, y);
    y += 12;

    doc.setDrawColor(200, 200, 200);
    doc.line(20, y, pw - 20, y);
    y += 10;

    // Costos
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("COSTOS POR UNIDAD", 20, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const filas = [
      ["Material", formatCOP(datos.costoMaterial)],
      ["Electricidad", formatCOP(datos.costoElectricidad)],
      ["Desgaste", formatCOP(datos.costoDesgaste)],
    ];
    for (const [label, valor] of filas) {
      doc.setTextColor(100, 100, 100);
      doc.text(label, 25, y);
      doc.text(valor, pw - 25, y, { align: "right" });
      y += 7;
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 30, 30);
    doc.text("Costo real/ud", 25, y + 2);
    doc.text(formatCOP(datos.subtotal), pw - 25, y + 2, { align: "right" });
    y += 14;

    // Precios
    doc.line(20, y, pw - 20, y);
    y += 10;
    doc.text("PRECIOS", 20, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(`Unitario (${datos.multiplicadorMin}x-${datos.multiplicadorMax}x)`, 25, y);
    doc.text(`${formatCOP(datos.precioUnitarioMin)} - ${formatCOP(datos.precioUnitarioMax)}`, pw - 25, y, { align: "right" });
    y += 7;

    if (datos.descuento > 0) {
      doc.setTextColor(22, 163, 74);
      doc.text(`Descuento (${datos.cantidad} uds): -${(datos.descuento * 100).toFixed(0)}%`, 25, y);
      y += 7;
      doc.setTextColor(80, 80, 80);
      doc.text("Unitario con desc.", 25, y);
      doc.text(`${formatCOP(datos.precioUnitarioDescMin)} - ${formatCOP(datos.precioUnitarioDescMax)}`, pw - 25, y, { align: "right" });
      y += 7;
    }

    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 30, 30);
    doc.text(`TOTAL (${datos.cantidad} uds)`, 25, y + 2);
    doc.text(`${formatCOP(datos.totalMin)} - ${formatCOP(datos.totalMax)}`, pw - 25, y + 2, { align: "right" });
    y += 16;

    // Ganancia
    doc.setFillColor(255, 250, 230);
    doc.roundedRect(20, y - 3, pw - 40, 35, 3, 3, "F");
    doc.setDrawColor(200, 180, 50);
    doc.roundedRect(20, y - 3, pw - 40, 35, 3, 3, "S");

    const gananciaMin = datos.totalMin - (datos.subtotal * datos.cantidad);
    const gananciaMax = datos.totalMax - (datos.subtotal * datos.cantidad);
    const margenMin = datos.precioUnitarioDescMin > 0 ? ((datos.precioUnitarioDescMin - datos.subtotal) / datos.precioUnitarioDescMin * 100).toFixed(0) : "0";
    const margenMax = datos.precioUnitarioDescMax > 0 ? ((datos.precioUnitarioDescMax - datos.subtotal) / datos.precioUnitarioDescMax * 100).toFixed(0) : "0";

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(150, 120, 0);
    doc.text("GANANCIA", 30, y + 7);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Total: ${formatCOP(gananciaMin)} - ${formatCOP(gananciaMax)}`, 30, y + 16);
    doc.text(`Margen: ${margenMin}% - ${margenMax}%`, 30, y + 24);
    doc.text(`Costo total: ${formatCOP(datos.subtotal * datos.cantidad)}`, pw - 30, y + 16, { align: "right" });

    // Footer
    const footerY = doc.internal.pageSize.getHeight() - 15;
    doc.setFontSize(7);
    doc.setTextColor(180, 180, 180);
    doc.text("DOCUMENTO INTERNO - Nexo 3D", 20, footerY);
    doc.text("WhatsApp: 3195029874", pw - 20, footerY, { align: "right" });

    doc.save(`INTERNO_${nombre.replace(/\s+/g, "_")}_x${datos.cantidad}_${Date.now()}.pdf`);
  }, [cotizacion, nombrePieza, gramos, horas, minutos, tipo]);

  function eliminarHistorial(id: string) {
    const nuevo = historial.filter((h) => h.id !== id);
    setHistorial(nuevo);
    saveHistorial(nuevo);
  }

  function limpiarHistorial() {
    setHistorial([]);
    saveHistorial([]);
  }

  function limpiar() {
    setNombrePieza("");
    setGramos("");
    setHoras("");
    setMinutos("");
    setCantidad("1");
    setCotizacion(null);
  }

  const inputClass = "w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="mx-auto max-w-2xl flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Nexo 3D</h1>
            <p className="text-sm text-zinc-500">Cotizador rápido</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMostrarHistorial(!mostrarHistorial)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                mostrarHistorial
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              Historial ({historial.length})
            </button>
            <a
              href="/catalogo"
              className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-400 hover:bg-zinc-700 transition-colors"
            >
              Catálogo
            </a>
            <a
              href="/guia"
              className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-400 hover:bg-zinc-700 transition-colors"
            >
              Guia
            </a>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              Kobra 3
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-8 space-y-6">
        {/* Historial */}
        {mostrarHistorial && (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-300">Historial de cotizaciones</h2>
              {historial.length > 0 && (
                <button
                  onClick={limpiarHistorial}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  Borrar todo
                </button>
              )}
            </div>
            {historial.length === 0 ? (
              <p className="text-sm text-zinc-500 text-center py-4">No hay cotizaciones guardadas</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {historial.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-zinc-700 bg-zinc-800 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-200">{item.nombrePieza}</p>
                        <p className="text-xs text-zinc-500">{item.fecha}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-emerald-400">
                          {formatCOP(item.cotizacion.totalMax)}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.cotizacion.cantidad} ud{item.cotizacion.cantidad > 1 ? "s" : ""} | {item.gramos}g
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-zinc-500">
                        {MULTIPLICADORES[item.tipo].label}
                        {item.cotizacion.descuento > 0 && (
                          <span className="ml-2 text-emerald-400">-{(item.cotizacion.descuento * 100).toFixed(0)}%</span>
                        )}
                      </span>
                      <div className="flex gap-3">
                        <button
                          onClick={() => generarPDFCliente(item)}
                          className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          PDF Cliente
                        </button>
                        <button
                          onClick={() => generarPDFInterno(item)}
                          className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
                        >
                          PDF Interno
                        </button>
                        <button
                          onClick={() => eliminarHistorial(item.id)}
                          className="text-xs text-red-400 hover:text-red-300 transition-colors"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Datos del Slicer */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-5">
          <h2 className="text-base font-semibold text-zinc-300">Datos del OrcaSlicer</h2>

          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Nombre de la pieza</label>
            <input
              type="text"
              value={nombrePieza}
              onChange={(e) => setNombrePieza(e.target.value)}
              placeholder="ej: Maceta geométrica, Llavero, Keycap Valorant..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Peso (gramos)</label>
              <input type="number" min="0" step="0.1" value={gramos} onChange={(e) => setGramos(e.target.value)} placeholder="ej: 80" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Precio del kg (COP)</label>
              <input type="number" min="0" step="1000" value={precioKg} onChange={(e) => setPrecioKg(e.target.value)} placeholder="ej: 75000" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Horas</label>
              <input type="number" min="0" value={horas} onChange={(e) => setHoras(e.target.value)} placeholder="ej: 4" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Minutos</label>
              <input type="number" min="0" max="59" value={minutos} onChange={(e) => setMinutos(e.target.value)} placeholder="ej: 30" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Electricidad/hora (COP)</label>
              <input type="number" min="0" step="10" value={costoElectricidad} onChange={(e) => setCostoElectricidad(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Desgaste máquina/hora (COP)</label>
              <input type="number" min="0" step="50" value={costoDesgaste} onChange={(e) => setCostoDesgaste(e.target.value)} className={inputClass} />
            </div>
          </div>
        </section>

        {/* Cantidad */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
          <h2 className="text-base font-semibold text-zinc-300">Cantidad</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Unidades</label>
              <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} placeholder="1" className={inputClass} />
            </div>
            <div className="flex items-end">
              <div className={`w-full rounded-lg px-3 py-2.5 text-sm ${
                descuentoInfo.descuento > 0
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                  : "bg-zinc-800 border border-zinc-700 text-zinc-500"
              }`}>
                {descuentoInfo.descuento > 0 ? `Descuento: -${(descuentoInfo.descuento * 100).toFixed(0)}%` : "Sin descuento"}
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            {DESCUENTOS_VOLUMEN.map((d) => (
              <div key={d.label} className={`flex justify-between text-xs px-2 py-1 rounded ${d.descuento === descuentoInfo.descuento ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-500"}`}>
                <span>{d.label}</span>
                {d.descuento > 0 && <span>-{(d.descuento * 100).toFixed(0)}%</span>}
              </div>
            ))}
          </div>
        </section>

        {/* Tipo de trabajo */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-3">
          <h2 className="text-base font-semibold text-zinc-300">Tipo de trabajo</h2>
          <div className="grid grid-cols-2 gap-3">
            {(Object.entries(MULTIPLICADORES) as [TipoTrabajo, typeof MULTIPLICADORES[TipoTrabajo]][]).map(
              ([key, val]) => (
                <button
                  key={key}
                  onClick={() => setTipo(key)}
                  className={`rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                    tipo === key
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                      : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600"
                  }`}
                >
                  <div className="font-medium">{val.label}</div>
                  <div className="mt-1 text-xs opacity-70">{val.min}x - {val.max}x</div>
                </button>
              )
            )}
          </div>
        </section>

        {/* Botones */}
        <div className="flex gap-3">
          <button onClick={calcular} className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 active:bg-emerald-700">
            Calcular cotización
          </button>
          <button onClick={limpiar} className="rounded-xl border border-zinc-700 bg-zinc-800 px-6 py-3 text-sm text-zinc-400 transition-colors hover:border-zinc-600 hover:text-zinc-300">
            Limpiar
          </button>
        </div>

        {/* Resultado */}
        {cotizacion && (
          <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-emerald-400">Cotización</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => generarPDFCliente()}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  PDF Cliente
                </button>
                <button
                  onClick={() => generarPDFInterno()}
                  className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-500"
                >
                  PDF Interno
                </button>
              </div>
            </div>

            {/* Desglose - info interna */}
            <div className="space-y-2 text-sm">
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-wide">Costo por unidad (solo tú ves esto)</p>
              <div className="flex justify-between text-zinc-400">
                <span>Material ({gramos}g)</span>
                <span>{formatCOP(cotizacion.costoMaterial)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Electricidad</span>
                <span>{formatCOP(cotizacion.costoElectricidad)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Desgaste máquina</span>
                <span>{formatCOP(cotizacion.costoDesgaste)}</span>
              </div>
              <div className="flex justify-between border-t border-zinc-700 pt-2 text-zinc-300 font-medium">
                <span>Costo real / unidad</span>
                <span>{formatCOP(cotizacion.subtotal)}</span>
              </div>
            </div>

            {/* Precio para cliente */}
            <div className="rounded-lg bg-zinc-900 p-4 space-y-3">
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-wide">Precio para el cliente</p>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Precio unitario</span>
                <span className="text-zinc-300">{formatCOP(cotizacion.precioUnitarioDescMax)}</span>
              </div>
              {cotizacion.descuento > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-400">Descuento ({cotizacion.cantidad} uds)</span>
                  <span className="text-emerald-400">-{(cotizacion.descuento * 100).toFixed(0)}%</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="rounded-lg bg-zinc-900 p-4 text-center">
              <p className="text-xs text-zinc-500 mb-2">
                Total {cotizacion.cantidad} unidad{cotizacion.cantidad > 1 ? "es" : ""}
              </p>
              <p className="text-3xl font-bold text-emerald-400">
                {formatCOP(cotizacion.totalMax)}
              </p>
              <p className="text-xs text-zinc-500 mt-1">Precio para el cliente</p>
            </div>

            {/* Ganancia - solo info interna */}
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 space-y-2">
              <p className="text-xs text-amber-400 font-medium uppercase tracking-wide">Tu ganancia (interno)</p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-xs text-zinc-500">Costo total</p>
                  <p className="text-sm font-semibold text-zinc-300">{formatCOP(cotizacion.subtotal * cotizacion.cantidad)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Ganancia</p>
                  <p className="text-sm font-semibold text-emerald-400">{formatCOP(cotizacion.totalMax - (cotizacion.subtotal * cotizacion.cantidad))}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Margen</p>
                  <p className="text-sm font-semibold text-emerald-400">
                    {cotizacion.precioUnitarioDescMax > 0
                      ? `${((cotizacion.precioUnitarioDescMax - cotizacion.subtotal) / cotizacion.precioUnitarioDescMax * 100).toFixed(0)}%`
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tabla de referencia */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-3">
          <h2 className="text-base font-semibold text-zinc-300">Precios mínimos de referencia</h2>
          <div className="space-y-2">
            {PRECIOS_MINIMOS.map((p) => (
              <div key={p.label} className="flex justify-between text-sm text-zinc-400">
                <span>{p.label}</span>
                <span className="font-medium text-zinc-300">{formatCOP(p.min)}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* WhatsApp flotante */}
      <button
        onClick={() => {
          const url = `https://wa.me/573195029874?text=${encodeURIComponent("Hola! Me interesa cotizar una impresión 3D.")}`;
          window.open(url, "_blank");
        }}
        className="fixed bottom-6 right-6 rounded-full bg-green-600 p-4 text-white shadow-lg shadow-green-600/20 hover:bg-green-500 transition-colors"
        title="Cotizar por WhatsApp"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </button>
    </div>
  );
}
