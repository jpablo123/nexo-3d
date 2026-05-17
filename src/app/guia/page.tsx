"use client";

import { jsPDF } from "jspdf";

function generarGuia() {
  const doc = new jsPDF();
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentW = pw - margin * 2;

  function header(titulo: string, pagina: number) {
    doc.setFillColor(16, 16, 16);
    doc.rect(0, 0, pw, 35, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("NEXO 3D - Guia de Perfiles OrcaSlicer", margin, 15);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(160, 160, 160);
    doc.text(titulo, margin, 27);
    doc.text(`Pag. ${pagina}`, pw - margin, 27, { align: "right" });
  }

  function seccion(y: number, titulo: string): number {
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(22, 163, 74);
    doc.text(titulo, margin, y);
    return y + 8;
  }

  function tabla(y: number, filas: string[][], anchos: number[]): number {
    const colX = [margin + 2];
    for (let i = 1; i < anchos.length; i++) {
      colX.push(colX[i - 1] + anchos[i - 1]);
    }

    doc.setFillColor(240, 240, 240);
    doc.rect(margin, y - 4, contentW, 8, "F");
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(60, 60, 60);
    for (let c = 0; c < filas[0].length; c++) {
      doc.text(filas[0][c], colX[c], y + 1);
    }
    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    for (let r = 1; r < filas.length; r++) {
      if (y > ph - 25) break;
      doc.setTextColor(80, 80, 80);
      for (let c = 0; c < filas[r].length; c++) {
        doc.text(filas[r][c], colX[c], y);
      }
      doc.setDrawColor(230, 230, 230);
      doc.line(margin, y + 2, pw - margin, y + 2);
      y += 6.5;
    }
    return y + 3;
  }

  function nota(y: number, texto: string): number {
    doc.setFillColor(255, 250, 230);
    doc.roundedRect(margin, y - 3, contentW, 12, 2, 2, "F");
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 120, 0);
    doc.text(texto, margin + 5, y + 5);
    return y + 16;
  }

  // ===================== PAGINA 1: PERFILES =====================
  header("Perfiles de impresion", 1);
  let y = 48;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  doc.text("6 perfiles optimizados para Anycubic Kobra 3. Crear en OrcaSlicer > Guardar como.", margin, y);
  y += 10;

  y = seccion(y, "VELOCIDADES Y CAPAS");

  y = tabla(y, [
    ["Parametro", "Rapido", "Equilibrado", "Calidad", "Super Cal.", "Mecanico", "Fuerza"],
    ["Altura de capa", "0.28", "0.20", "0.20", "0.16", "0.20", "0.24"],
    ["Primera capa", "0.28", "0.22", "0.22", "0.20", "0.22", "0.28"],
    ["Perimetro externo", "130", "131", "131", "131", "131", "131"],
    ["Perimetro interno", "200", "174", "174", "174", "174", "174"],
    ["Relleno poco denso", "260", "262", "262", "262", "262", "262"],
    ["Relleno solido sup.", "130", "131", "131", "131", "131", "131"],
    ["Primera capa vel.", "20", "20", "20", "15", "20", "15"],
    ["Desplazamientos", "350", "300", "300", "300", "300", "300"],
    ["Soportes", "130", "131", "131", "131", "131", "131"],
    ["Interfaz soporte", "65", "65.5", "65.5", "65.5", "65.5", "65.5"],
  ], [30, 23, 23, 23, 22, 22, 22]);

  y += 2;
  y = seccion(y, "ESTRUCTURA (paredes, relleno, capas)");

  y = tabla(y, [
    ["Parametro", "Rapido", "Equilibrado", "Calidad", "Super Cal.", "Mecanico", "Fuerza"],
    ["Bucles de perimetro", "3", "4", "3", "4", "3", "5"],
    ["Capas cubierta sup.", "5", "5", "5", "6", "5", "7"],
    ["Capas cubierta inf.", "4", "5", "5", "5", "5", "7"],
    ["Densidad relleno", "15%", "25%", "15%", "15%", "20%", "40-50%"],
    ["Patron relleno", "Giroide", "Giroide", "Giroide", "Giroide", "Giroide", "Cubic/Grid"],
    ["Solape relleno/perim.", "20%", "25%", "20%", "25%", "20%", "30%"],
  ], [30, 23, 23, 23, 22, 22, 22]);

  y += 2;
  y = seccion(y, "ACELERACIONES");

  y = tabla(y, [
    ["Parametro", "Rapido", "Equilibrado", "Calidad", "Super Cal.", "Mecanico", "Fuerza"],
    ["Impresion normal", "10000", "8000", "6000", "4500", "6500", "4000"],
    ["Perimetro externo", "5000", "4000", "3000", "2000", "3000", "2000"],
    ["Perimetro interno", "6000", "5000", "4000", "3000", "4000", "2500"],
    ["Relleno poco denso", "5000", "4000", "3000", "2000", "3000", "2000"],
    ["Relleno solido sup.", "2000", "1500", "1200", "1000", "1500", "1000"],
    ["Primera capa", "500", "500", "500", "500", "500", "500"],
    ["Desplazamientos", "15000", "15000", "15000", "15000", "15000", "15000"],
  ], [30, 23, 23, 23, 22, 22, 22]);

  y += 2;
  y = nota(y, "ACELERACIONES: base perfil comunitario Kobra 3 (Pe 5000, Pi 6000, Rapido). Escala por perfil. accel_to_decel 50%. Jerk XY: 20mm/s.");
  y = nota(y, "FORMULA velocidades: Relleno R=262 (flujo 22mm3/s), Pe=R/2=131, Pi=2/3R=174, Soportes=131, Interfaz=65.5. Proporcional anti-raspado.");
  y = nota(y, "Calibrado para Kobra 3: flujo max 22 mm3/s, retraccion 0.7mm, temp 240C. Pe lento vs Pi/Relleno rapido = calidad sin atascos.");
  y = nota(y, "Fuerza PETG: misma formula R=262 pero flujo max 10-12mm3/s limita velocidad real (~115mm/s). Evita raspado sin sacrificar fusion.");

  // ===================== PAGINA 2: FUERZA PETG =====================
  doc.addPage();
  header("Perfil FUERZA - PETG optimizado", 2);
  y = 48;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  doc.text("Perfil para piezas que necesitan maxima resistencia. Optimizado para PETG en Kobra 3.", margin, y);
  y += 10;

  y = seccion(y, "POR QUE ESTOS VALORES?");

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  const explicaciones = [
    ["Capa 0.24mm:", "Mas gruesa que 0.20 = mejor adhesion entre capas. No tan gruesa como 0.28 para mantener detalle."],
    ["5 paredes:", "Las paredes son lo que da resistencia real a la pieza. 3 paredes se rompen facil, 5 aguantan mucho mas."],
    ["Relleno 40-50%:", "Giroide a 15% es hueco por dentro. A 40-50% con Cubic o Grid la pieza es casi solida."],
    ["Velocidad lenta:", "Flujo max 10-12mm3/s limita velocidad real (~115mm/s). Nominal 262 evita raspado, flujo controla fusion."],
    ["Ventilador bajo:", "Menos enfriamiento = mejor fusion entre capas = mas resistencia. PETG odia el ventilador."],
    ["Temp. alta (235C):", "5C mas que lo normal. Mas calor = mejor flujo = mejor union entre capas."],
    ["Aceleracion baja:", "Menos vibracion = lineas mas uniformes = menos puntos debiles."],
    ["Solape 30%:", "Mas superposicion entre relleno y paredes = menos huecos internos = mas fuerte."],
  ];
  for (const [param, expl] of explicaciones) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(22, 163, 74);
    doc.text(param, margin + 3, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(expl, margin + 35, y);
    y += 7;
  }

  y += 5;
  y = seccion(y, "TEMPERATURA FUERZA PETG");

  y = tabla(y, [
    ["Parametro", "Normal PETG", "Fuerza PETG"],
    ["Boquilla capa inicial", "230 C", "235 C"],
    ["Boquilla otras capas", "230 C", "235 C"],
    ["Cama (bandeja fria)", "70-75 C", "75-80 C"],
    ["Cama (PEI texturizada)", "75-80 C", "80-85 C"],
  ], [50, 45, 45]);

  y += 2;
  y = seccion(y, "VENTILACION FUERZA PETG");

  y = tabla(y, [
    ["Parametro", "Normal PETG", "Fuerza PETG"],
    ["No refrigerar primeras capas", "5", "8"],
    ["Velocidad minima ventilador", "20-25%", "10-15%"],
    ["Velocidad maxima ventilador", "40-50%", "25-30%"],
    ["Overhangs/bridges fan", "60-70%", "50%"],
    ["Ventilador auxiliar", "40-50%", "25-30%"],
  ], [50, 45, 45]);

  y += 2;
  y = seccion(y, "RETRACCION FUERZA PETG");

  y = tabla(y, [
    ["Parametro", "Normal PETG", "Fuerza PETG"],
    ["Longitud", "1.0 mm", "1.0 mm"],
    ["Velocidad retraccion", "40 mm/s", "35 mm/s"],
    ["Z-hop", "0.3 mm", "0.3 mm"],
    ["Vel. volumetrica max", "12-15 mm3/s", "10-12 mm3/s"],
    ["Ratio de flujo", "0.94-0.96", "0.96-0.98"],
    ["Pressure advance", "0.03-0.04", "0.025-0.03"],
  ], [50, 45, 45]);

  y += 5;
  y = nota(y, "Flujo mas alto (0.96-0.98) porque queremos mas material entre capas. Menos PA para que no falte material en esquinas.");
  y = nota(y, "Vel. volumetrica baja (10-12) porque a velocidades lentas el PETG necesita menos presion.");

  // ===================== PAGINA 3: SOPORTES =====================
  doc.addPage();
  header("Soportes por perfil", 3);
  y = 48;

  y = seccion(y, "SOPORTES");

  y = tabla(y, [
    ["Parametro", "Rapido", "Equilib.", "Calidad", "Super Cal.", "Mecanico", "Fuerza"],
    ["Tipo", "Arbol", "Arbol", "Arbol", "Arbol", "Normal", "Normal/Arbol"],
    ["Estilo", "Organico", "Organico", "Organico", "Organico", "Defecto", "Defecto"],
    ["Patron interfaz", "Rectil.", "Rectil.", "Rectil.", "Rectil.", "Rectil.", "Rectil."],
    ["Dist. Z sup (PLA)", "0.32", "0.30", "0.28", "0.24", "0.30", "N/A"],
    ["Dist. Z sup (PETG)", "0.38", "0.35", "0.35", "0.30", "0.38", "0.40"],
    ["Dist. Z inferior", "0.28", "0.20", "0.20", "0.16", "0.28", "0.28"],
    ["Espaciado int. sup", "0.8", "0.7", "0.7", "0.5", "0.5", "0.5"],
    ["Espaciado int. inf", "0.3", "0.3", "0.3", "0.2", "0.3", "0.3"],
    ["Bucles perim.", "1", "1", "1", "1", "1", "1"],
    ["Relleno soporte", "Rectil.", "Rectil.", "Rectil.", "Rectil.", "Rectil.", "Rectil."],
    ["Dist. soporte X-Y", "0.40", "0.40", "0.40", "0.35", "0.5", "0.5"],
    ["Capas int. superior", "1", "1", "1", "2", "1", "1"],
    ["Capas int. inferior", "1", "1", "1", "1", "1", "1"],
    ["Densidad ramas", "15%", "15%", "15%", "15%", "N/A", "15%"],
    ["Diametro rama", "4 mm", "3.5 mm", "3 mm", "2.5 mm", "N/A", "4 mm"],
    ["No soportar puentes", "Si", "Si", "Si", "Si", "NO", "NO"],
  ], [28, 22, 22, 22, 22, 22, 22]);

  y += 3;
  y = nota(y, "NUNCA usar Hueco/Hollow en relleno de soporte. Se fractura siempre. Usar Rectilineo.");
  y = nota(y, "Patron interfaz SIEMPRE Rectilineo. El patron por defecto pega demasiado.");
  y = nota(y, "DESPEGAR FACIL: dist Z alta (0.28-0.40) + solo 1 capa interfaz + espaciado 0.7+ = se quita con la mano.");
  y = nota(y, "PETG: Z minimo 0.35mm. Es pegajoso, con menos se destruye la superficie al quitar soporte.");
  y = nota(y, "PIEZAS ALTAS (+15cm): si arbol falla, cambiar a Normal Rectilineo. Feo pero indestructible.");

  // ===================== PAGINA 4: MATERIALES =====================
  doc.addPage();
  header("PLA vs PETG", 4);
  y = 48;

  y = seccion(y, "TEMPERATURA");

  y = tabla(y, [
    ["Parametro", "PLA", "PETG", "CR-PETG", "PETG Fuerza"],
    ["Boquilla capa inicial", "215 C", "230 C", "245 C", "235 C"],
    ["Boquilla otras capas", "210 C", "230 C", "245 C", "235 C"],
    ["Cama (bandeja fria)", "55-60 C", "70-75 C", "70-75 C", "75-80 C"],
    ["Cama (PEI texturizada)", "55-60 C", "75-80 C", "75-80 C", "80-85 C"],
    ["Cama (PEI suave/lisa)", "60 C", "NO USAR", "NO USAR", "NO USAR"],
  ], [40, 30, 30, 30, 30]);

  y += 2;
  y = seccion(y, "VENTILACION");

  y = tabla(y, [
    ["Parametro", "PLA", "PETG", "CR-PETG", "PETG Fuerza"],
    ["No refrigerar primeras capas", "5", "5", "5", "8"],
    ["Velocidad minima ventilador", "40%", "20-25%", "20-25%", "10-15%"],
    ["Velocidad maxima ventilador", "100%", "40-50%", "40-50%", "25-30%"],
    ["Overhangs/bridges fan", "100%", "60-70%", "60-70%", "50%"],
    ["Ventilador auxiliar", "80-90%", "40-50%", "40-50%", "25-30%"],
  ], [40, 30, 30, 30, 30]);

  y += 2;
  y = seccion(y, "RETRACCION (Kobra 3 - Direct Drive)");

  y = tabla(y, [
    ["Parametro", "PLA", "PETG", "CR-PETG", "PETG Fuerza"],
    ["Longitud", "0.8 mm", "1.0 mm", "1.0 mm", "1.0 mm"],
    ["Vel. retraccion", "40 mm/s", "40 mm/s", "40 mm/s", "35 mm/s"],
    ["Vel. de-retraccion", "40 mm/s", "35 mm/s", "35 mm/s", "30 mm/s"],
    ["Z-hop", "0.3 mm", "0.3 mm", "0.3 mm", "0.3 mm"],
    ["Umbral desplazamiento", "1.5 mm", "1.5 mm", "1.5 mm", "1.5 mm"],
    ["Vel. volumetrica max", "20-24", "12-15", "12-15", "10-12"],
    ["Ratio de flujo", "0.96-0.98", "0.94-0.96", "0.91", "0.96-0.98"],
    ["Pressure advance", "0.03", "0.03-0.04", "Pendiente", "0.025-0.03"],
  ], [40, 30, 30, 30, 30]);

  y += 3;
  y = seccion(y, "CALIBRACION CR-PETG CREALITY (resultados test)");

  y = tabla(y, [
    ["Test", "Resultado", "Valor final"],
    ["Torre de temperatura", "245C mejor piso, 250 hilos, 240 se rompe", "245 C"],
    ["Flujo (Paso 1)", "Mejores: -10% y -5%", "Rango -10 a -5"],
    ["Flujo (Paso 2)", "Mejor cubo: -9%", "0.91"],
    ["Pressure advance", "Pendiente", "---"],
    ["Retraccion", "Pendiente (si hay hilos)", "---"],
    ["Vel. volumetrica max", "Pendiente", "---"],
  ], [45, 65, 35]);

  y += 3;
  y = nota(y, "CR-PETG Creality necesita mas temperatura (245C) y menos flujo (0.91) que PETG generico.");
  y = nota(y, "PETG en PEI suave/lisa se pega DEMASIADO. Usar siempre texturizada o bandeja fria con laca.");

  // ===================== PAGINA 5: ADHESION + TIPS =====================
  doc.addPage();
  header("Adhesion y Tips", 5);
  y = 48;

  y = seccion(y, "BRIM (Borde de adherencia)");

  y = tabla(y, [
    ["Parametro", "Valor"],
    ["Tipo de borde", "Solo borde exterior"],
    ["Ancho del borde", "8-10 mm"],
    ["Espaciado borde-objeto", "0.08-0.1 mm"],
  ], [70, 80]);

  y += 2;
  y = seccion(y, "PRIMERA CAPA (clave para adhesion)");

  y = tabla(y, [
    ["Parametro", "Valor"],
    ["Velocidad primera capa", "20 mm/s (Fuerza: 15 mm/s)"],
    ["Capas lentas", "5"],
    ["Ancho linea capa inicial", "0.5-0.55 mm"],
    ["No refrigerar primeras capas", "5 (Fuerza: 8)"],
    ["Aceleracion primera capa", "1000 mm/s2 (Fuerza: 800)"],
  ], [70, 80]);

  y += 2;
  y = seccion(y, "LACA (adhesion extra)");

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  const tips = [
    "- Aplicar capa fina a 20-25 cm de distancia con la cama FRIA",
    "- Calentar la cama DESPUES de aplicar",
    "- Reaplicar cada 3-5 impresiones",
    "- Limpiar con agua tibia cuando se acumule",
    "- Si se despega: limpiar con alcohol isopropilico + reaplicar laca",
  ];
  for (const tip of tips) {
    doc.text(tip, margin + 5, y);
    y += 6;
  }

  y += 5;
  y = seccion(y, "CUANDO USAR CADA PERFIL");

  doc.setFontSize(7.5);
  const casos = [
    ["RAPIDO (0.28)", "Macetas, organizers, cajas, piezas grandes sin detalle"],
    ["EQUILIBRADO (0.20)", "El todoterreno: rapido, bonito y fuerte. Uso diario"],
    ["CALIDAD (0.20)", "Figuras, props, piezas decorativas, litofanias"],
    ["SUPER CALIDAD (0.16)", "Miniaturas, joyeria, detalle fino, exhibicion"],
    ["MECANICO (0.20)", "Tornillos, roscas, ensambles, soporte GPU"],
    ["FUERZA (0.24)", "Ultragrip, herramientas, piezas que soportan carga"],
  ];
  for (const [perfil, uso] of casos) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(22, 163, 74);
    doc.text(perfil, margin + 5, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(uso, margin + 42, y);
    y += 7;
  }

  y += 3;
  y = seccion(y, "ORIENTACION DE PIEZAS");

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  const orient = [
    "- Tornillos: cabeza en la cama, rosca para arriba (sin soporte)",
    "- Columnas: vertical, base en la cama",
    "- Piezas de fuerza: orientar para que la carga sea PERPENDICULAR a las capas",
    "  (las capas resisten mas a compresion que a separacion/traccion)",
    "- Figuras: buscar la orientacion con menos voladizos",
    "- Si no puedes evitar soporte: rotar para que toque la parte menos visible",
  ];
  for (const o of orient) {
    doc.text(o, margin + 5, y);
    y += 6;
  }

  y += 5;
  y = nota(y, "FUERZA: orientar la pieza para que la fuerza NO separe capas. Ej: Ultragrip vertical, no acostado.");
  y = nota(y, "Regla general: Si necesita resistencia -> PETG Fuerza. Si necesita soportes finos -> PLA.");

  // Footer todas las paginas
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(180, 180, 180);
    doc.text("Nexo 3D - Kobra 3 - Guia de Perfiles OrcaSlicer | WhatsApp: 3195029874", margin, ph - 10);
    doc.text("Anycubic Kobra 3 | Direct Drive | Klipper | Acero endurecido", pw - margin, ph - 10, { align: "right" });
  }

  doc.save("Nexo3D_Guia_Perfiles_OrcaSlicer.pdf");
}

export default function GuiaPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="mx-auto max-w-2xl flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Nexo 3D</h1>
            <p className="text-sm text-zinc-500">Guia de perfiles OrcaSlicer</p>
          </div>
          <a href="/" className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400 hover:bg-zinc-700 transition-colors">
            Cotizador
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-8 space-y-6">
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4 text-center">
          <h2 className="text-lg font-semibold text-zinc-200">Guia de perfiles para Kobra 3</h2>
          <p className="text-sm text-zinc-400">
            PDF con 4 perfiles (Rapido, Calidad, Mecanico, Fuerza PETG), soportes,
            PLA vs PETG, adhesion y orientacion de piezas.
          </p>
          <button
            onClick={generarGuia}
            className="rounded-xl bg-emerald-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 active:bg-emerald-700"
          >
            Descargar PDF
          </button>
        </section>

        {/* Preview */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
          <h3 className="text-base font-semibold text-zinc-300">Contenido del PDF (5 paginas):</h3>
          <div className="space-y-3 text-sm text-zinc-400">
            <div className="rounded-lg bg-zinc-800 p-3">
              <p className="font-medium text-emerald-400">Pag 1 - Perfiles</p>
              <p>Velocidades, estructura (paredes/relleno) y aceleraciones de los 4 perfiles</p>
            </div>
            <div className="rounded-lg bg-zinc-800 p-3">
              <p className="font-medium text-amber-400">Pag 2 - Perfil FUERZA PETG</p>
              <p>Explicacion de cada valor, temperaturas, ventilacion y retraccion para maxima resistencia</p>
            </div>
            <div className="rounded-lg bg-zinc-800 p-3">
              <p className="font-medium text-emerald-400">Pag 3 - Soportes</p>
              <p>Configuracion de soportes para cada perfil (arbol vs normal, distancias Z)</p>
            </div>
            <div className="rounded-lg bg-zinc-800 p-3">
              <p className="font-medium text-emerald-400">Pag 4 - PLA vs PETG vs PETG Fuerza</p>
              <p>Temperaturas, ventilacion, retraccion comparadas</p>
            </div>
            <div className="rounded-lg bg-zinc-800 p-3">
              <p className="font-medium text-emerald-400">Pag 5 - Adhesion y Tips</p>
              <p>Brim, primera capa, laca, cuando usar cada perfil y orientacion</p>
            </div>
          </div>
        </section>

        {/* Quick reference */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-3">
          <h3 className="text-base font-semibold text-zinc-300">Referencia rapida</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-center">
              <p className="text-xs text-zinc-500">Rapido</p>
              <p className="text-lg font-bold text-emerald-400">0.28</p>
              <p className="text-xs text-zinc-500">Produccion / venta</p>
            </div>
            <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-center">
              <p className="text-xs text-zinc-500">Calidad</p>
              <p className="text-lg font-bold text-emerald-400">0.20</p>
              <p className="text-xs text-zinc-500">Figuras / decorativo</p>
            </div>
            <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-center">
              <p className="text-xs text-zinc-500">Mecanico</p>
              <p className="text-lg font-bold text-emerald-400">0.20</p>
              <p className="text-xs text-zinc-500">Roscas / ensambles</p>
            </div>
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-center">
              <p className="text-xs text-amber-400">Fuerza PETG</p>
              <p className="text-lg font-bold text-amber-400">0.24</p>
              <p className="text-xs text-zinc-500">5 paredes / 40-50% relleno</p>
            </div>
          </div>
        </section>

        {/* Fuerza quick tips */}
        <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6 space-y-3">
          <h3 className="text-base font-semibold text-amber-400">Perfil Fuerza - Claves</h3>
          <div className="space-y-2 text-sm text-zinc-400">
            <p><span className="text-zinc-200 font-medium">5 paredes</span> en vez de 3 (las paredes dan la resistencia real)</p>
            <p><span className="text-zinc-200 font-medium">40-50% relleno</span> con Cubic o Grid (Giroide es debil para cargas)</p>
            <p><span className="text-zinc-200 font-medium">235C boquilla</span> (+5C para mejor fusion entre capas)</p>
            <p><span className="text-zinc-200 font-medium">Ventilador bajo</span> (10-30% max, el calor mejora la adhesion)</p>
            <p><span className="text-zinc-200 font-medium">Velocidad lenta</span> (60mm/s perimetros, mas tiempo de fusion)</p>
            <p><span className="text-zinc-200 font-medium">Orientacion</span>: la fuerza debe ser perpendicular a las capas</p>
          </div>
        </section>
      </main>
    </div>
  );
}
