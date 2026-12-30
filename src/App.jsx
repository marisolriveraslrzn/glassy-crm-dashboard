import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign, ShoppingBag, TrendingUp, AlertCircle, Search,
  LayoutDashboard, BarChart3, ListOrdered, Bell, Filter,
  ArrowUpDown, X, Tag, MapPin, Calendar, Package
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import data from './data/dashboardData.json';

/* Logo SVG minimalista de sun.code.psy */
const SunCodeLogo = () => (
  <div className="flex flex-col items-center gap-1.5" title="sun.code.psy">
    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/25 border border-amber-300/30">
      <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#0b0b0f]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.2" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    </div>
    <span className="text-[8px] font-bold tracking-wider text-amber-400/90 uppercase leading-none text-center">
      sun.code<br />.psy
    </span>
  </div>
);

const GlassCard = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className={`bg-[#141419]/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:border-white/20 transition-colors ${className}`}
  >
    {children}
  </motion.div>
);

const GaugeChart = ({ value = 85.7 }) => {
  const radius = 64;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center h-44 relative">
      <svg className="w-44 h-28 overflow-visible" viewBox="0 0 160 90">
        <path
          d="M 16 80 A 64 64 0 0 1 144 80"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <motion.path
          d="M 16 80 A 64 64 0 0 1 144 80"
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute bottom-6 text-center">
        <p className="text-3xl font-bold text-white">{value}%</p>
        <p className="text-xs text-white/50">Órdenes exitosas</p>
      </div>
    </div>
  );
};

export default function App() {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Categorías únicas extraídas de las órdenes
  const categories = useMemo(() => {
    const unique = new Set(data.recentOrders.map((o) => o.category).filter(Boolean));
    return ['all', ...Array.from(unique)];
  }, []);

  // Filtrado y ordenamiento dinámico
  const filteredOrders = useMemo(() => {
    const list = data.recentOrders.filter((order) => {
      const q = search.toLowerCase();
      const matchesSearch =
        String(order.id).toLowerCase().includes(q) ||
        String(order.country).toLowerCase().includes(q) ||
        String(order.category).toLowerCase().includes(q);

      const isCancelled = String(order.status).toLowerCase().includes('cancelled');
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'cancelled' && isCancelled) ||
        (statusFilter === 'valid' && !isCancelled);

      const matchesCategory = categoryFilter === 'all' || order.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'amount-asc') return Number(a.amount) - Number(b.amount);
      return String(b.date).localeCompare(String(a.date));
    });
  }, [search, statusFilter, categoryFilter, sortBy]);

  const barColors = ['#f59e0b', '#fb923c', '#10b981', '#38bdf8', '#a78bfa'];

  return (
    <div
      className="min-h-screen text-white flex bg-cover bg-center bg-fixed"
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 18%, rgba(245,158,11,0.22), transparent 35%), radial-gradient(circle at 85% 75%, rgba(16,185,129,0.18), transparent 38%), radial-gradient(circle at 50% 50%, rgba(99,102,241,0.08), transparent 50%), linear-gradient(135deg, #0b0b0f 0%, #16141a 100%)'
      }}
    >
      {/* Sidebar fija estilo Glassy con logo sun.code.psy */}
      <aside className="hidden md:flex flex-col items-center w-24 py-6 gap-6 border-r border-white/10 bg-black/30 backdrop-blur-xl sticky top-0 h-screen">
        <SunCodeLogo />

        <nav className="flex flex-col gap-3 mt-4">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Resumen' },
            { id: 'analytics', icon: BarChart3, label: 'Analítica' },
            { id: 'orders', icon: ListOrdered, label: 'Órdenes' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={item.label}
              className={`p-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30 shadow-md shadow-amber-500/10'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-5 h-5" />
            </button>
          ))}
        </nav>

        <div className="mt-auto text-[10px] text-white/30 font-mono rotate-180 [writing-mode:vertical-rl]">
          v2.0 • sun.code.psy
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-5 md:p-8 max-w-7xl mx-auto w-full space-y-6">
        {/* Topbar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              Customer & Sales Intelligence
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                LIVE
              </span>
            </h1>
            <p className="text-xs text-white/50 mt-0.5">
              Amazon Sale Report • {data.kpis.totalOrders.toLocaleString()} órdenes procesadas • by <span className="text-amber-400/90 font-medium">sun.code.psy</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar orden, estado o categoría..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 w-64 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400/60"
              />
            </div>
            <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <Bell className="w-4 h-4 text-white/70" />
            </button>
          </div>
        </header>

        {/* KPIs */}
        {(activeTab === 'dashboard' || activeTab === 'analytics') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Ingresos Totales', value: `₹${data.kpis.totalRevenue.toLocaleString()}`, sub: 'Órdenes válidas', icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-400/15' },
              { label: 'Órdenes Válidas', value: data.kpis.totalOrders.toLocaleString(), sub: 'Completadas/Envío', icon: ShoppingBag, color: 'text-emerald-400', bg: 'bg-emerald-400/15' },
              { label: 'Ticket Promedio', value: `₹${data.kpis.aov.toLocaleString()}`, sub: 'Por orden (AOV)', icon: TrendingUp, color: 'text-sky-400', bg: 'bg-sky-400/15' },
              { label: 'Tasa de Cancelación', value: `${data.kpis.returnRate}%`, sub: 'Sobre el total', icon: AlertCircle, color: 'text-rose-400', bg: 'bg-rose-400/15' }
            ].map((kpi, idx) => (
              <GlassCard key={idx} delay={idx * 0.06} className="hover:-translate-y-1 transition-transform">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-white/50">{kpi.label}</p>
                    <p className="text-2xl font-bold mt-1 tracking-tight">{kpi.value}</p>
                    <p className="text-[11px] text-white/40 mt-1">{kpi.sub}</p>
                  </div>
                  <div className={`p-2.5 rounded-xl ${kpi.bg}`}>
                    <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {/* Gráficos principales */}
        {(activeTab === 'dashboard' || activeTab === 'analytics') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <GlassCard className="lg:col-span-6" delay={0.15}>
              <h2 className="text-sm font-medium text-white/80 mb-3">Evolución de Ingresos Mensual</h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyTrend} margin={{ top: 8, right: 18, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" stroke="#ffffff50" fontSize={11} />
                    <YAxis stroke="#ffffff50" fontSize={11} tickFormatter={(v) => `₹${(v / 1000000).toFixed(0)}M`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15,15,20,0.9)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}
                      formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Ingresos']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#revGrad)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="lg:col-span-3" delay={0.2}>
              <h2 className="text-sm font-medium text-white/80 mb-1">Tasa de Éxito</h2>
              <p className="text-[11px] text-white/40 mb-2">Órdenes no canceladas</p>
              <GaugeChart value={data.kpis.satisfactionScore} />
            </GlassCard>

            <GlassCard className="lg:col-span-3" delay={0.25}>
              <h2 className="text-sm font-medium text-white/80 mb-3">Top 5 Estados</h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.topCountries} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" stroke="#ffffff70" fontSize={10} width={92} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15,15,20,0.9)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}
                      formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Ventas']}
                    />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {data.topCountries.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Gráfico extra de Top 5 Categorías en la pestaña Analítica */}
        {activeTab === 'analytics' && data.topCategories && (
          <GlassCard delay={0.28}>
            <h2 className="text-sm font-medium text-white/80 mb-3">Ventas por Top 5 Categorías (INR)</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topCategories} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#ffffff60" fontSize={11} />
                  <YAxis stroke="#ffffff60" fontSize={11} tickFormatter={(v) => `₹${(v / 1000000).toFixed(0)}M`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15,15,20,0.9)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Ingresos']}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {data.topCategories.map((_, index) => (
                      <Cell key={`cat-${index}`} fill={barColors[index % barColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        )}

        {/* Tabla interactiva con más filtros */}
        {(activeTab === 'dashboard' || activeTab === 'orders') && (
          <GlassCard delay={0.3} className="overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-medium text-white/90">Órdenes Recientes</h2>
                <span className="text-xs text-white/40">({filteredOrders.length} resultados)</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Filtro por Categoría */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-400/60"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#141419] text-white">
                      {cat === 'all' ? 'Todas las categorías' : cat}
                    </option>
                  ))}
                </select>

                {/* Ordenar por */}
                <button
                  onClick={() =>
                    setSortBy((prev) =>
                      prev === 'date-desc' ? 'amount-desc' : prev === 'amount-desc' ? 'amount-asc' : 'date-desc'
                    )
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white/70 hover:bg-white/10 transition-colors"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
                  {sortBy === 'date-desc'
                    ? 'Orden: Fecha'
                    : sortBy === 'amount-desc'
                    ? 'Monto: Mayor'
                    : 'Monto: Menor'}
                </button>

                {/* Filtro por Estatus */}
                <div className="flex gap-1.5">
                  {[
                    { id: 'all', label: 'Todas' },
                    { id: 'valid', label: 'Válidas' },
                    { id: 'cancelled', label: 'Canceladas' }
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setStatusFilter(btn.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        statusFilter === btn.id
                          ? 'bg-amber-400 text-black'
                          : 'bg-white/5 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-white/40 border-b border-white/10 uppercase tracking-wider">
                  <tr>
                    <th className="pb-3 pr-4">Orden</th>
                    <th className="pb-3 pr-4">Categoría</th>
                    <th className="pb-3 pr-4">Estado</th>
                    <th className="pb-3 pr-4">Estatus</th>
                    <th className="pb-3 pr-4">Fecha</th>
                    <th className="pb-3 text-right">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredOrders.slice(0, 15).map((order, idx) => {
                    const isCancelled = String(order.status).toLowerCase().includes('cancelled');
                    return (
                      <tr
                        key={`${order.id}-${idx}`}
                        onClick={() => setSelectedOrder(order)}
                        className="hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <td className="py-3 pr-4 font-mono text-white/90">{order.id}</td>
                        <td className="py-3 pr-4 text-white/70">{order.category}</td>
                        <td className="py-3 pr-4 text-white/70">{order.country}</td>
                        <td className="py-3 pr-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            isCancelled
                              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {isCancelled ? 'Cancelada' : 'Activa / Enviada'}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-white/60">{order.date}</td>
                        <td className="py-3 text-right font-semibold text-amber-300">
                          ₹{Number(order.amount).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredOrders.length === 0 && (
                <p className="text-center text-white/40 py-8 text-xs">
                  No se encontraron órdenes con esos filtros.
                </p>
              )}
            </div>
          </GlassCard>
        )}
      </main>

      {/* Modal de detalle al hacer clic en una orden */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#141419]/90 backdrop-blur-xl border border-white/15 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold">Detalle de Orden</p>
                  <h3 className="text-lg font-bold font-mono mt-0.5">{selectedOrder.id}</h3>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/40 flex items-center gap-1"><Tag className="w-3 h-3" /> Categoría</p>
                  <p className="font-semibold mt-1">{selectedOrder.category}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/40 flex items-center gap-1"><MapPin className="w-3 h-3" /> Estado</p>
                  <p className="font-semibold mt-1">{selectedOrder.country}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/40 flex items-center gap-1"><Calendar className="w-3 h-3" /> Fecha</p>
                  <p className="font-semibold mt-1">{selectedOrder.date}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/40 flex items-center gap-1"><Package className="w-3 h-3" /> Estatus</p>
                  <p className="font-semibold mt-1">{selectedOrder.status}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-xs text-white/50">Monto total</span>
                <span className="text-2xl font-bold text-amber-300">
                  ₹{Number(selectedOrder.amount).toLocaleString()}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}