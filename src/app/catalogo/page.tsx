"use client";

import { useState } from "react";

interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  material: string;
  tiempo: string;
  categoria: string;
}

const CATEGORIAS = ["Todos", "Agarres", "Figuras", "Funcional", "Decoración", "Personalizado"];

const PRODUCTOS_INICIALES: Producto[] = [
  {
    id: "1",
    nombre: "Ultragrip - Agarre Arm Wrestling",
    descripcion: "Agarre profesional para lucha de brazos. PETG de alta resistencia, 5 paredes, 40% relleno. Diseño ergonómico que no se rompe.",
    precio: 87000,
    material: "PETG Fuerza",
    tiempo: "3h 30min",
    categoria: "Agarres",
  },
];

const WSP_NUMERO = "3195029874";

function formatCOP(n: number) {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
}

function abrirWhatsApp(producto?: Producto) {
  const mensaje = producto
    ? `Hola! Me interesa el producto *${producto.nombre}* (${formatCOP(producto.precio)}). ¿Está disponible?`
    : "Hola! Me interesa cotizar una impresión 3D.";
  const url = `https://wa.me/57${WSP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
}

export default function CatalogoPage() {
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [productos, setProductos] = useState<Producto[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nexo3d_catalogo");
      if (saved) return JSON.parse(saved);
    }
    return PRODUCTOS_INICIALES;
  });
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);

  // Form state
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [material, setMaterial] = useState("PLA");
  const [tiempo, setTiempo] = useState("");
  const [categoria, setCategoria] = useState("Funcional");

  function guardar(lista: Producto[]) {
    setProductos(lista);
    localStorage.setItem("nexo3d_catalogo", JSON.stringify(lista));
  }

  function agregarProducto() {
    if (!nombre.trim()) return;
    const nuevo: Producto = {
      id: editando || Date.now().toString(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      precio: parseFloat(precio) || 0,
      material,
      tiempo: tiempo.trim(),
      categoria,
    };

    if (editando) {
      guardar(productos.map((p) => (p.id === editando ? nuevo : p)));
      setEditando(null);
    } else {
      guardar([...productos, nuevo]);
    }
    limpiarForm();
  }

  function editarProducto(p: Producto) {
    setEditando(p.id);
    setNombre(p.nombre);
    setDescripcion(p.descripcion);
    setPrecio(p.precio.toString());
    setMaterial(p.material);
    setTiempo(p.tiempo);
    setCategoria(p.categoria);
    setMostrarForm(true);
  }

  function eliminarProducto(id: string) {
    guardar(productos.filter((p) => p.id !== id));
  }

  function limpiarForm() {
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setMaterial("PLA");
    setTiempo("");
    setCategoria("Funcional");
    setMostrarForm(false);
    setEditando(null);
  }

  const productosFiltrados = categoriaActiva === "Todos"
    ? productos
    : productos.filter((p) => p.categoria === categoriaActiva);

  const inputClass = "w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="mx-auto max-w-3xl flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Nexo 3D</h1>
            <p className="text-sm text-zinc-500">Catálogo de productos</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-400 hover:bg-zinc-700 transition-colors"
            >
              Cotizador
            </a>
            <a
              href="/guia"
              className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-400 hover:bg-zinc-700 transition-colors"
            >
              Guía
            </a>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              Kobra 3
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8 space-y-6">
        {/* Categorías + Agregar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  categoriaActiva === cat
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button
            onClick={() => { limpiarForm(); setMostrarForm(!mostrarForm); }}
            className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            {mostrarForm ? "Cancelar" : "+ Producto"}
          </button>
        </div>

        {/* Form agregar/editar */}
        {mostrarForm && (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
            <h2 className="text-base font-semibold text-zinc-300">
              {editando ? "Editar producto" : "Nuevo producto"}
            </h2>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Nombre</label>
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="ej: Ultragrip Pro" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Descripción</label>
              <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Descripción del producto..." rows={2} className={inputClass + " resize-none"} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Precio (COP)</label>
                <input type="number" min="0" step="1000" value={precio} onChange={(e) => setPrecio(e.target.value)} placeholder="87000" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Material</label>
                <select value={material} onChange={(e) => setMaterial(e.target.value)} className={inputClass}>
                  <option value="PLA">PLA</option>
                  <option value="PETG">PETG</option>
                  <option value="PETG Fuerza">PETG Fuerza</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Tiempo</label>
                <input type="text" value={tiempo} onChange={(e) => setTiempo(e.target.value)} placeholder="3h 30min" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Categoría</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIAS.filter((c) => c !== "Todos").map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoria(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      categoria === cat
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 border border-zinc-700"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={agregarProducto}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
            >
              {editando ? "Guardar cambios" : "Agregar al catálogo"}
            </button>
          </section>
        )}

        {/* Productos */}
        {productosFiltrados.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-zinc-500 text-sm">No hay productos en esta categoría</p>
            <button
              onClick={() => { limpiarForm(); setMostrarForm(true); }}
              className="mt-4 text-emerald-400 text-sm hover:text-emerald-300 transition-colors"
            >
              Agregar el primero
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {productosFiltrados.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-zinc-200">{p.nombre}</h3>
                    <p className="text-sm text-zinc-500">{p.descripcion}</p>
                  </div>
                  <p className="text-xl font-bold text-emerald-400 shrink-0 ml-4">
                    {formatCOP(p.precio)}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs text-zinc-500">
                  <span className="rounded-full bg-zinc-800 px-2 py-0.5">{p.material}</span>
                  <span className="rounded-full bg-zinc-800 px-2 py-0.5">{p.tiempo}</span>
                  <span className="rounded-full bg-zinc-800 px-2 py-0.5">{p.categoria}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                  <button
                    onClick={() => abrirWhatsApp(p)}
                    className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-500 transition-colors"
                  >
                    <span>WhatsApp</span>
                  </button>
                  <div className="flex gap-3">
                    <button
                      onClick={() => editarProducto(p)}
                      className="text-xs text-zinc-400 hover:text-zinc-300 transition-colors"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => eliminarProducto(p.id)}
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

        {/* WhatsApp flotante */}
        <button
          onClick={() => abrirWhatsApp()}
          className="fixed bottom-6 right-6 rounded-full bg-green-600 p-4 text-white shadow-lg shadow-green-600/20 hover:bg-green-500 transition-colors"
          title="Cotizar por WhatsApp"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </button>
      </main>
    </div>
  );
}
