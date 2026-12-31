import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  X,
  MessageCircle,
  Tag,
  CheckCircle2,
  Sparkles,
  Copy,
  Check,
  CreditCard,
  Truck,
  ShieldCheck,
  ArrowLeft,
  ZoomIn,
} from 'lucide-react';

const NOMBRE_TIENDA = 'JADRICKS';
const SUBTITULO_TIENDA = 'Envíos a todo el Perú';
const WHATSAPP_TIENDA = '51916293315';
const LOGO_URL = '/logo.jpeg';
const GOOGLE_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vSw71-KdEzI9ZyfbQs6MHsZM33vWUKZYMy6rtABKGCl-ufQjgh0GjE4b1vjFYbbExTB4WiE94yMVNaJ/pub?gid=0&single=true&output=csv';

const CATEGORIAS_CONFIG = [
  { nombre: 'Todos', dot: 'bg-fuchsia-600' },
  { nombre: 'Juguetería', dot: 'bg-lime-500' },
  { nombre: 'Skincare coreano', dot: 'bg-pink-500' },
  { nombre: 'Artículos cristianos', dot: 'bg-yellow-400' },
  { nombre: 'Librería kawaii', dot: 'bg-purple-600' },
  { nombre: 'Ropa y Accesorios', dot: 'bg-amber-400' },
  { nombre: 'Maquillaje y Belleza', dot: 'bg-sky-400' },
  { nombre: 'Regalos y detalles personalizados', dot: 'bg-red-500' },
  { nombre: 'Loncheras saludables', dot: 'bg-blue-600' },
  { nombre: 'Productos saludables', dot: 'bg-orange-500' },
];

const DATOS_PAGO = {
  plinNumero: '916293315',
  plinTitular: 'Shirley Rojas Calderón',
  banco: 'Interbank (Soles)',
  bancoTitular: 'Shirley Lorena Rojas Calderón',
  cuenta: '8983521266327',
  cci: '00389801352126632746',
};

const PRODUCTOS_DEMO = [
  {
    id: '1',
    nombre: 'Set de Plumones Pastel Kawaii x12',
    categoria: 'Librería kawaii',
    precio: 28,
    precio_anterior: 38,
    descripcion: 'Punta doble pincel, colores suaves ideales para apuntes y lettering.',
    imagen_url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80',
    estado: 'Disponible',
  },
];

function getCategoriaDot(nombreCat) {
  const encontrada = CATEGORIAS_CONFIG.find(
    (c) => c.nombre.toLowerCase() === (nombreCat || '').toLowerCase()
  );
  return encontrada ? encontrada.dot : 'bg-fuchsia-600';
}

function parsePrecio(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = parseFloat(String(val).replace(/[^0-9.,]/g, '').replace(',', '.'));
  return Number.isNaN(num) ? null : num;
}

export default function App() {
  const [productos, setProductos] = useState(PRODUCTOS_DEMO);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todos');
  const [carrito, setCarrito] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  // Vista dedicada de producto
  const [productoActivo, setProductoActivo] = useState(null);
  const [cantidadDetalle, setCantidadDetalle] = useState(1);
  const [lightboxAbierto, setLightboxAbierto] = useState(false);

  const [copiado, setCopiado] = useState('');
  const [cliente, setCliente] = useState({
    nombre: '',
    distrito: '',
    metodoPago: 'Plin',
    nota: '',
  });

  useEffect(() => {
    if (!GOOGLE_SHEET_CSV_URL) return;
    setCargando(true);
    Papa.parse(GOOGLE_SHEET_CSV_URL, {
      download: true,
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase(),
      complete: (results) => {
        const limpios = results.data
          .filter((item) => item.nombre && parsePrecio(item.precio) !== null)
          .map((item, index) => ({
            id: String(item.id || index + 1).trim(),
            nombre: String(item.nombre).trim(),
            categoria: String(item.categoria || 'Juguetería').trim(),
            precio: parsePrecio(item.precio) ?? 0,
            precio_anterior: parsePrecio(item.precio_anterior),
            descripcion: String(item.descripcion || '').trim(),
            imagen_url: String(item.imagen_url || '').trim(),
            estado: String(item.estado || 'Disponible').trim(),
          }));
        if (limpios.length > 0) setProductos(limpios);
        setCargando(false);
      },
      error: () => setCargando(false),
    });
  }, []);

  // Cerrar vista de producto o lightbox con ESC
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightboxAbierto) setLightboxAbierto(false);
        else if (productoActivo) setProductoActivo(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxAbierto, productoActivo]);

  const abrirProducto = (prod) => {
    setProductoActivo(prod);
    setCantidadDetalle(1);
    setLightboxAbierto(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copiarTexto = (texto, idCampo) => {
    navigator.clipboard.writeText(texto);
    setCopiado(idCampo);
    setTimeout(() => setCopiado(''), 1800);
  };

  const productosFiltrados = useMemo(() => {
    return productos.filter((p) => {
      const coincideCat =
        categoriaActiva === 'Todos' ||
        p.categoria.toLowerCase() === categoriaActiva.toLowerCase();
      const coincideTexto =
        p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        p.descripcion.toLowerCase().includes(busqueda.toLowerCase());
      return coincideCat && coincideTexto;
    });
  }, [productos, categoriaActiva, busqueda]);

  const mostrarHeroPortada =
    !productoActivo && categoriaActiva === 'Todos' && busqueda.trim() === '';

  const agregarAlCarrito = (producto, cantidad = 1) => {
    if (producto.estado.toLowerCase() === 'agotado') return;
    setCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + cantidad } : item
        );
      }
      return [...prev, { ...producto, cantidad }];
    });
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantidad: Math.max(0, item.cantidad + delta) } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPagar = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const enviarPedidoWhatsApp = (e) => {
    e.preventDefault();
    if (carrito.length === 0) return;

    const lineasProductos = carrito
      .map(
        (item) =>
          `• ${item.cantidad}x ${item.nombre} — S/ ${(item.precio * item.cantidad).toFixed(2)}`
      )
      .join('\n');

    const mensaje = `Hola *${NOMBRE_TIENDA} Store* 💖, quiero hacer el siguiente pedido:\n\n${lineasProductos}\n\n*Total productos: S/ ${totalPagar.toFixed(
      2
    )}*\n\n*Datos de entrega:*\n• Nombre: ${cliente.nombre || 'No especificado'}\n• Ciudad / Distrito: ${
      cliente.distrito || 'Por coordinar'
    }\n• Método de pago: ${cliente.metodoPago}${
      cliente.nota ? `\n• Nota: ${cliente.nota}` : ''
    }\n\n✅ Una vez realizado el pago, envío el comprobante por aquí para confirmar mi pedido. ¡Gracias!`;

    const url = `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  };

  const descuentoActivo =
    productoActivo?.precio_anterior &&
    productoActivo.precio_anterior > productoActivo.precio
      ? Math.round(
          ((productoActivo.precio_anterior - productoActivo.precio) /
            productoActivo.precio_anterior) *
            100
        )
      : null;

  return (
    <div className="min-h-screen bg-[#fcf9fb] text-gray-900 pb-24">
      {/* FRANJA SUPERIOR */}
      <div className="bg-fuchsia-950 text-amber-200 text-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-medium">
            <Truck className="w-3.5 h-3.5 text-amber-400" /> {SUBTITULO_TIENDA}
          </span>
          <span className="hidden sm:flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Pagos directos con Plin e Interbank
          </span>
          <span className="font-medium text-white">Confirma por WhatsApp</span>
        </div>
      </div>

      {/* HEADER FIJO */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-amber-200/80 shadow-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
          <button
            onClick={() => {
              setProductoActivo(null);
              setCategoriaActiva('Todos');
              setBusqueda('');
            }}
            className="flex items-center gap-3 shrink-0 cursor-pointer text-left"
          >
            <img
              src={LOGO_URL}
              alt="JADRICKS Store"
              className="w-11 h-11 rounded-full object-cover border-2 border-amber-400 bg-white"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div>
              <span className="font-black text-lg sm:text-xl tracking-wide text-fuchsia-700 block leading-none">
                {NOMBRE_TIENDA}
                <span className="text-amber-500 font-bold text-xs ml-1.5">STORE</span>
              </span>
              <span className="text-[11px] text-gray-500 hidden sm:block mt-0.5">
                by Lorena Rojas
              </span>
            </div>
          </button>

          <div className="relative flex-1 max-w-2xl mx-auto">
            <Search className="w-4 h-4 text-fuchsia-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => {
                setProductoActivo(null);
                setBusqueda(e.target.value);
              }}
              placeholder="Buscar juguetes, skincare, librería kawaii, regalos..."
              className="w-full pl-10 pr-4 py-2 bg-fuchsia-50/50 border border-fuchsia-200 focus:bg-white focus:border-fuchsia-600 focus:ring-2 focus:ring-fuchsia-100 rounded-full text-sm outline-none transition"
            />
          </div>

          <button
            onClick={() => setCarritoAbierto(true)}
            className="relative shrink-0 bg-fuchsia-700 hover:bg-fuchsia-800 text-white px-4 py-2 rounded-full flex items-center gap-2 text-sm font-bold border border-amber-300 transition cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden md:inline">Carrito</span>
            {totalItems > 0 && (
              <span className="bg-amber-400 text-gray-900 text-xs font-extrabold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            )}
          </button>
        </div>

        {/* CATEGORÍAS */}
        <div className="border-t border-gray-100 bg-white">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIAS_CONFIG.map((cat) => {
              const esActiva = !productoActivo && categoriaActiva === cat.nombre;
              return (
                <button
                  key={cat.nombre}
                  onClick={() => {
                    setProductoActivo(null);
                    setCategoriaActiva(cat.nombre);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                    esActiva
                      ? 'bg-fuchsia-700 text-white border-amber-300 shadow-xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-fuchsia-300 hover:bg-fuchsia-50/50'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${cat.dot}`} />
                  {cat.nombre}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* VISTA DEDICADA DE PRODUCTO (ESTILO PÁGINA INDIVIDUAL) */}
      {productoActivo ? (
        <main className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6">
          <button
            onClick={() => setProductoActivo(null)}
            className="inline-flex items-center gap-2 text-sm font-bold text-fuchsia-700 hover:text-fuchsia-900 mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al catálogo
          </button>

          <div className="bg-white rounded-3xl border border-amber-200/80 shadow-xs overflow-hidden grid lg:grid-cols-2">
            {/* COLUMNA IZQUIERDA: FOTO GRANDE COMPLETA + ZOOM */}
            <div className="bg-fuchsia-50/30 p-4 sm:p-8 flex items-center justify-center relative border-b lg:border-b-0 lg:border-r border-gray-100">
              <button
                onClick={() => setLightboxAbierto(true)}
                className="group relative w-full max-w-xl aspect-square rounded-2xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center cursor-zoom-in"
                title="Clic para ampliar imagen"
              >
                <img
                  src={productoActivo.imagen_url || 'https://placehold.co/800x800?text=JADRICKS'}
                  alt={productoActivo.nombre}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
                {descuentoActivo && (
                  <span className="absolute top-3 left-3 bg-fuchsia-700 text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-xs">
                    <Tag className="w-3.5 h-3.5" /> -{descuentoActivo}%
                  </span>
                )}
                <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5" /> Ampliar foto
                </span>
              </button>
            </div>

            {/* COLUMNA DERECHA: DETALLES, PRECIO Y COMPRA */}
            <div className="p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 bg-fuchsia-50 border border-fuchsia-200 px-3 py-1 rounded-full">
                  <span className={`w-2 h-2 rounded-full ${getCategoriaDot(productoActivo.categoria)}`} />
                  {productoActivo.categoria}
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-4 leading-tight">
                  {productoActivo.nombre}
                </h1>

                <div className="flex items-baseline gap-3 mt-4 pb-5 border-b border-gray-100">
                  <span className="text-3xl font-black text-fuchsia-700">
                    S/ {productoActivo.precio.toFixed(2)}
                  </span>
                  {productoActivo.precio_anterior && (
                    <span className="text-base text-gray-400 line-through">
                      S/ {productoActivo.precio_anterior.toFixed(2)}
                    </span>
                  )}
                  <span
                    className={`ml-auto text-xs font-bold px-2.5 py-1 rounded-full ${
                      productoActivo.estado.toLowerCase() === 'agotado'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {productoActivo.estado || 'Disponible'}
                  </span>
                </div>

                <div className="mt-5">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-2">
                    Descripción y detalles
                  </h2>
                  <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                    {productoActivo.descripcion || 'Consulta disponibilidad y detalles por WhatsApp.'}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100 space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-700">Cantidad:</span>
                  <div className="inline-flex items-center border border-fuchsia-200 rounded-full bg-fuchsia-50/40">
                    <button
                      onClick={() => setCantidadDetalle((c) => Math.max(1, c - 1))}
                      className="p-2.5 hover:bg-fuchsia-100 rounded-l-full cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-extrabold">{cantidadDetalle}</span>
                    <button
                      onClick={() => setCantidadDetalle((c) => c + 1)}
                      className="p-2.5 hover:bg-fuchsia-100 rounded-r-full cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    disabled={productoActivo.estado.toLowerCase() === 'agotado'}
                    onClick={() => {
                      agregarAlCarrito(productoActivo, cantidadDetalle);
                      setCarritoAbierto(true);
                    }}
                    className={`flex-1 py-3.5 px-6 rounded-full text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                      productoActivo.estado.toLowerCase() === 'agotado'
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-fuchsia-700 hover:bg-fuchsia-800 text-white border border-amber-300 shadow-sm'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {productoActivo.estado.toLowerCase() === 'agotado'
                      ? 'Sin stock'
                      : `Agregar al carrito — S/ ${(productoActivo.precio * cantidadDetalle).toFixed(2)}`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      ) : (
        <>
          {/* HERO SOLO EN PORTADA */}
          {mostrarHeroPortada && (
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-5">
              <div className="bg-gradient-to-r from-fuchsia-800 via-fuchsia-600 to-amber-500 text-white rounded-3xl px-6 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-amber-300/80 shadow-xs">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full mb-2">
                    <Sparkles className="w-3 h-3 text-amber-300" /> {SUBTITULO_TIENDA}
                  </span>
                  <h1 className="font-extrabold text-xl sm:text-3xl leading-tight">
                    Todo lo que amas en un solo lugar
                  </h1>
                  <p className="text-xs sm:text-sm text-pink-50 mt-1">
                    Arma tu carrito y paga fácil con Plin o Interbank.
                  </p>
                </div>
                <div className="bg-white/12 backdrop-blur-xs border border-amber-200/40 rounded-2xl px-4 py-3 text-xs shrink-0">
                  <p className="font-bold text-amber-200">9 categorías activas</p>
                  <p className="text-pink-50 mt-0.5">Pedidos directos a WhatsApp</p>
                </div>
              </div>
            </div>
          )}

          {/* GRILLA DE PRODUCTOS */}
          <main className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${getCategoriaDot(categoriaActiva)}`} />
                <h2 className="font-extrabold text-base sm:text-lg text-gray-900">
                  {categoriaActiva === 'Todos' ? 'Catálogo destacado' : categoriaActiva}
                </h2>
                <span className="text-xs text-gray-500">({productosFiltrados.length})</span>
              </div>
              {(categoriaActiva !== 'Todos' || busqueda) && (
                <button
                  onClick={() => {
                    setCategoriaActiva('Todos');
                    setBusqueda('');
                  }}
                  className="text-xs font-semibold text-fuchsia-700 hover:underline cursor-pointer"
                >
                  Ver todo
                </button>
              )}
            </div>

            {cargando ? (
              <div className="text-center py-16 text-fuchsia-700 font-medium text-sm">
                Cargando catálogo de JADRICKS...
              </div>
            ) : productosFiltrados.length === 0 ? (
              <div className="text-center py-16 text-gray-500 text-sm">
                No encontramos productos en esta búsqueda.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {productosFiltrados.map((prod) => {
                  const agotado = prod.estado.toLowerCase() === 'agotado';
                  const descuento =
                    prod.precio_anterior && prod.precio_anterior > prod.precio
                      ? Math.round(((prod.precio_anterior - prod.precio) / prod.precio_anterior) * 100)
                      : null;

                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl border border-gray-200/80 hover:border-amber-300 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition"
                    >
                      <div>
                        <div
                          onClick={() => abrirProducto(prod)}
                          className="relative aspect-square bg-gray-100 cursor-pointer overflow-hidden"
                        >
                          <img
                            src={prod.imagen_url || 'https://placehold.co/400x400?text=JADRICKS'}
                            alt={prod.nombre}
                            className={`w-full h-full object-cover ${agotado ? 'opacity-50 grayscale' : ''}`}
                            loading="lazy"
                          />
                          {descuento && !agotado && (
                            <span className="absolute top-2 left-2 bg-fuchsia-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-0.5 shadow-xs">
                              <Tag className="w-3 h-3" /> -{descuento}%
                            </span>
                          )}
                          {agotado && (
                            <span className="absolute inset-0 bg-black/45 flex items-center justify-center text-white font-bold text-xs uppercase tracking-wider">
                              Agotado
                            </span>
                          )}
                        </div>

                        <div className="p-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${getCategoriaDot(prod.categoria)}`} />
                            <span className="text-[11px] font-medium text-gray-500 truncate">
                              {prod.categoria}
                            </span>
                          </div>
                          <h3
                            onClick={() => abrirProducto(prod)}
                            className="font-bold text-sm text-gray-900 line-clamp-2 mt-1 cursor-pointer hover:text-fuchsia-700"
                          >
                            {prod.nombre}
                          </h3>
                        </div>
                      </div>

                      <div className="px-3 pb-3 pt-1">
                        <div className="flex items-baseline gap-1.5 mb-2.5">
                          <span className="text-base font-extrabold text-fuchsia-700">
                            S/ {prod.precio.toFixed(2)}
                          </span>
                          {prod.precio_anterior && (
                            <span className="text-xs text-gray-400 line-through">
                              S/ {prod.precio_anterior.toFixed(2)}
                            </span>
                          )}
                        </div>

                        <button
                          disabled={agotado}
                          onClick={() => agregarAlCarrito(prod, 1)}
                          className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                            agotado
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-fuchsia-700 hover:bg-fuchsia-800 active:scale-95 text-white'
                          }`}
                        >
                          <Plus className="w-4 h-4" />
                          {agotado ? 'Sin stock' : 'Agregar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </>
      )}

      {/* LIGHTBOX PANTALLA COMPLETA */}
      {lightboxAbierto && productoActivo && (
        <div
          onClick={() => setLightboxAbierto(false)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
        >
          <button
            onClick={() => setLightboxAbierto(false)}
            className="absolute top-4 right-4 bg-white/15 hover:bg-white/25 text-white p-2.5 rounded-full cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={productoActivo.imagen_url}
            alt={productoActivo.nombre}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-xl cursor-default"
          />
        </div>
      )}

      {/* MEDIOS DE PAGO */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 mt-12">
        <div className="bg-white rounded-3xl border border-amber-300 p-5 sm:p-6 shadow-xs">
          <h3 className="font-extrabold text-base text-fuchsia-800 flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-amber-500" /> Medios de Pago Oficiales
          </h3>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="bg-fuchsia-50/60 border border-fuchsia-200 rounded-2xl p-4">
              <p className="font-extrabold text-fuchsia-900 mb-1">📲 Plin</p>
              <p className="text-gray-700">
                Titular: <strong>{DATOS_PAGO.plinTitular}</strong>
              </p>
              <div className="flex items-center justify-between mt-2.5 bg-white px-3 py-2 rounded-xl border border-fuchsia-200">
                <span className="font-bold text-gray-900">{DATOS_PAGO.plinNumero}</span>
                <button
                  onClick={() => copiarTexto(DATOS_PAGO.plinNumero, 'plin')}
                  className="text-xs font-bold text-fuchsia-700 flex items-center gap-1 cursor-pointer"
                >
                  {copiado === 'plin' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiado === 'plin' ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>

            <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4">
              <p className="font-extrabold text-amber-900 mb-1">🏦 {DATOS_PAGO.banco}</p>
              <p className="text-gray-700 text-xs mb-2">
                Titular: <strong>{DATOS_PAGO.bancoTitular}</strong>
              </p>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-amber-200 text-xs">
                  <span>
                    N.° Cuenta: <strong>{DATOS_PAGO.cuenta}</strong>
                  </span>
                  <button
                    onClick={() => copiarTexto(DATOS_PAGO.cuenta, 'cuenta')}
                    className="font-bold text-amber-700 flex items-center gap-1 cursor-pointer"
                  >
                    {copiado === 'cuenta' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-amber-200 text-xs">
                  <span>
                    CCI: <strong>{DATOS_PAGO.cci}</strong>
                  </span>
                  <button
                    onClick={() => copiarTexto(DATOS_PAGO.cci, 'cci')}
                    className="font-bold text-amber-700 flex items-center gap-1 cursor-pointer"
                  >
                    {copiado === 'cci' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-4 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            Una vez realizado el pago, envíanos el comprobante por WhatsApp para confirmar tu pedido. ¡Gracias por tu compra!
          </p>
        </div>
      </section>

      {/* BARRA FLOTANTE */}
      {totalItems > 0 && !carritoAbierto && (
        <div className="fixed bottom-4 inset-x-4 max-w-md mx-auto z-30">
          <button
            onClick={() => setCarritoAbierto(true)}
            className="w-full bg-fuchsia-800 hover:bg-fuchsia-900 text-white py-3.5 px-5 rounded-full shadow-xl border border-amber-300 flex items-center justify-between font-bold text-sm cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className="bg-amber-400 text-gray-900 text-xs font-extrabold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
              Ver mi pedido
            </span>
            <span>S/ {totalPagar.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* CARRITO LATERAL */}
      {carritoAbierto && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between overflow-y-auto">
            <div className="p-4 border-b border-amber-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="font-extrabold text-lg text-fuchsia-800 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-amber-500" /> Tu Pedido ({totalItems})
              </h2>
              <button
                onClick={() => setCarritoAbierto(false)}
                className="p-2 hover:bg-fuchsia-50 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 flex-1 space-y-4">
              {carrito.length === 0 ? (
                <p className="text-center text-gray-500 text-sm py-12">
                  Aún no agregaste productos a tu carrito.
                </p>
              ) : (
                <>
                  <div className="space-y-3">
                    {carrito.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-fuchsia-50/40 p-2.5 rounded-xl border border-fuchsia-100"
                      >
                        <img
                          src={item.imagen_url}
                          alt={item.nombre}
                          className="w-14 h-14 rounded-lg object-cover bg-white"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-gray-900 truncate">{item.nombre}</h4>
                          <p className="text-xs text-fuchsia-700 font-extrabold mt-0.5">
                            S/ {(item.precio * item.cantidad).toFixed(2)}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <button
                              onClick={() => cambiarCantidad(item.id, -1)}
                              className="p-1 bg-white border border-fuchsia-200 rounded-md cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-5 text-center">{item.cantidad}</span>
                            <button
                              onClick={() => cambiarCantidad(item.id, 1)}
                              className="p-1 bg-white border border-fuchsia-200 rounded-md cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => cambiarCantidad(item.id, -item.cantidad)}
                          className="text-gray-400 hover:text-red-500 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form id="form-pedido" onSubmit={enviarPedidoWhatsApp} className="space-y-3 pt-3 border-t">
                    <h3 className="font-bold text-sm text-gray-800">Datos para tu entrega</h3>
                    <input
                      type="text"
                      required
                      placeholder="Tu nombre completo *"
                      value={cliente.nombre}
                      onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-fuchsia-200 rounded-xl outline-none focus:border-fuchsia-600"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Ciudad / Distrito o dirección *"
                      value={cliente.distrito}
                      onChange={(e) => setCliente({ ...cliente, distrito: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-fuchsia-200 rounded-xl outline-none focus:border-fuchsia-600"
                    />
                    <select
                      value={cliente.metodoPago}
                      onChange={(e) => setCliente({ ...cliente, metodoPago: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-fuchsia-200 rounded-xl outline-none focus:border-fuchsia-600 bg-white"
                    >
                      <option value="Plin">Plin (916 293 315)</option>
                      <option value="Interbank (Soles)">Interbank (Soles)</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Nota adicional (ej. talla, color, dedicatoria)"
                      value={cliente.nota}
                      onChange={(e) => setCliente({ ...cliente, nota: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-fuchsia-200 rounded-xl outline-none focus:border-fuchsia-600"
                    />
                  </form>
                </>
              )}
            </div>

            {carrito.length > 0 && (
              <div className="p-4 border-t bg-fuchsia-50/50 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total estimado (sin envío):</span>
                  <span className="text-lg font-extrabold text-fuchsia-700">
                    S/ {totalPagar.toFixed(2)}
                  </span>
                </div>
                <button
                  type="submit"
                  form="form-pedido"
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" />
                  Enviar pedido por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
