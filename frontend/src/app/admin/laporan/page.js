"use client";

import { useState, useEffect } from 'react';
import {
  BarChart2, TrendingUp, ShoppingCart, Users, DollarSign,
  Package, Clock, CheckCircle2, XCircle, AlertCircle,
  Calendar, RefreshCw, Download, Star, ArrowUpRight
} from 'lucide-react';
import api from '@/lib/api';

// ── Helpers ─────────────────────────────────────────────────────────────────
const IDR = (v) => `Rp ${Number(v).toLocaleString('id-ID')}`;

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: '#f59e0b', bg: '#fef3c7' },
  processing: { label: 'Diproses',  color: '#3b82f6', bg: '#dbeafe' },
  shipped:    { label: 'Dikirim',   color: '#8b5cf6', bg: '#ede9fe' },
  delivered:  { label: 'Selesai',   color: '#10b981', bg: '#d1fae5' },
  cancelled:  { label: 'Dibatalkan',color: '#ef4444', bg: '#fee2e2' },
};

// ── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, trend }) {
  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center`} style={{ background: color + '20' }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {trend !== undefined && (
          <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
            <ArrowUpRight className="w-3 h-3" /> {trend}
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-extrabold text-text-main tracking-tight">{value}</p>
        <p className="text-sm font-medium text-text-main mt-0.5">{label}</p>
        {sub && <p className="text-xs text-text-muted mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ── Bar Chart ────────────────────────────────────────────────────────────────
function MonthlyBarChart({ data }) {
  const maxRevenue = Math.max(...data.map(d => d.revenue), 1);

  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-text-main">Pendapatan Bulanan</h3>
          <p className="text-xs text-text-muted mt-0.5">Revenue dari pesanan yang sudah lunas</p>
        </div>
        <TrendingUp className="w-5 h-5 text-primary opacity-60" />
      </div>
      <div className="flex items-end gap-1.5 h-48">
        {data.map((d) => {
          const height = maxRevenue > 0 ? (d.revenue / maxRevenue) * 100 : 0;
          return (
            <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
              <div className="relative w-full flex items-end justify-center" style={{ height: '168px' }}>
                {d.orders > 0 && (
                  <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10 pointer-events-none">
                    {IDR(d.revenue)}<br/>{d.orders} pesanan
                  </div>
                )}
                <div
                  className="w-full rounded-t-md transition-all duration-500 cursor-pointer"
                  style={{
                    height: `${Math.max(height, d.orders > 0 ? 4 : 0)}%`,
                    background: d.orders > 0
                      ? 'linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)'
                      : '#f1f5f9',
                    minHeight: d.orders > 0 ? '8px' : '0',
                  }}
                />
              </div>
              <span className="text-[10px] text-text-muted font-medium">{MONTHS[d.month - 1]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Status Donut ─────────────────────────────────────────────────────────────
function StatusDonut({ distribution }) {
  const entries = Object.entries(distribution || {});
  const total   = entries.reduce((s, [, v]) => s + Number(v), 0);

  // Build conic gradient segments
  let offset = 0;
  const segments = entries.map(([key, count]) => {
    const pct  = total > 0 ? (Number(count) / total) * 100 : 0;
    const cfg  = STATUS_CONFIG[key] || { label: key, color: '#94a3b8', bg: '#f1f5f9' };
    const seg  = { key, count, pct, color: cfg.color, label: cfg.label, bg: cfg.bg, start: offset };
    offset += pct;
    return seg;
  });

  const gradient = segments.length > 0
    ? segments.map(s => `${s.color} ${s.start}% ${s.start + s.pct}%`).join(', ')
    : '#f1f5f9 0% 100%';

  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-text-main">Distribusi Status</h3>
          <p className="text-xs text-text-muted mt-0.5">Komposisi semua pesanan</p>
        </div>
        <BarChart2 className="w-5 h-5 text-primary opacity-60" />
      </div>
      <div className="flex items-center gap-6">
        {/* Donut */}
        <div className="relative shrink-0">
          <div
            className="w-28 h-28 rounded-full"
            style={{
              background: `conic-gradient(${gradient})`,
              boxShadow: '0 0 0 4px #fff inset'
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-extrabold text-text-main">{total}</span>
            <span className="text-[10px] text-text-muted">Pesanan</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-2">
          {segments.map(s => (
            <div key={s.key} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                <span className="text-text-muted">{s.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-text-main">{s.count}</span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded font-medium"
                  style={{ background: s.bg, color: s.color }}
                >
                  {s.pct.toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
          {segments.length === 0 && (
            <p className="text-sm text-text-muted">Belum ada data pesanan.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Payment Distribution ─────────────────────────────────────────────────────
function PaymentDistribution({ distribution }) {
  const paid     = Number(distribution?.paid || 0);
  const unpaid   = Number(distribution?.unpaid || 0);
  const refunded = Number(distribution?.refunded || 0);
  const total    = paid + unpaid + refunded;

  const bars = [
    { label: 'Lunas',       value: paid,     color: '#10b981', bg: '#d1fae5' },
    { label: 'Belum Bayar', value: unpaid,   color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Refund',      value: refunded, color: '#6b7280', bg: '#f3f4f6' },
  ];

  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-text-main">Status Pembayaran</h3>
          <p className="text-xs text-text-muted mt-0.5">Distribusi status bayar pesanan</p>
        </div>
        <DollarSign className="w-5 h-5 text-primary opacity-60" />
      </div>
      <div className="space-y-3">
        {bars.map(bar => {
          const pct = total > 0 ? (bar.value / total) * 100 : 0;
          return (
            <div key={bar.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-text-muted">{bar.label}</span>
                <span className="font-bold text-text-main">{bar.value} <span className="text-xs font-normal text-text-muted">({pct.toFixed(0)}%)</span></span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: bar.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Top Products ─────────────────────────────────────────────────────────────
function TopProducts({ products }) {
  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-text-main">Produk Terlaris</h3>
          <p className="text-xs text-text-muted mt-0.5">Top 5 berdasarkan jumlah terjual</p>
        </div>
        <Star className="w-5 h-5 text-amber-400" />
      </div>
      {products.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-6">Belum ada data penjualan.</p>
      ) : (
        <div className="space-y-3">
          {products.map((item, idx) => (
            <div key={item.product_id} className="flex items-center gap-3">
              {/* Rank */}
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                idx === 0 ? 'bg-amber-100 text-amber-700' :
                idx === 1 ? 'bg-gray-100 text-gray-600' :
                idx === 2 ? 'bg-orange-50 text-orange-600' :
                            'bg-surface-lighter text-text-muted'
              }`}>
                {idx + 1}
              </div>
              {/* Product image */}
              <div className="w-9 h-9 bg-surface-lighter rounded-lg border border-border flex items-center justify-center shrink-0 overflow-hidden p-0.5">
                {item.product?.image ? (
                  <img src={item.product.image} alt={item.product?.name} className="w-full h-full object-contain mix-blend-multiply" />
                ) : (
                  <Package className="w-4 h-4 text-text-muted" />
                )}
              </div>
              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-main truncate">{item.product?.name || 'Produk Dihapus'}</p>
                <p className="text-xs text-text-muted">{IDR(item.product?.price || 0)}</p>
              </div>
              {/* Stats */}
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-text-main">{item.total_qty} terjual</p>
                <p className="text-xs text-emerald-600 font-medium">{IDR(item.total_revenue)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Recent Orders ─────────────────────────────────────────────────────────────
function RecentOrders({ orders }) {
  const badge = (status) => {
    const cfg = STATUS_CONFIG[status] || { label: status, color: '#94a3b8', bg: '#f1f5f9' };
    return (
      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: cfg.bg, color: cfg.color }}>
        {cfg.label}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div>
          <h3 className="font-bold text-text-main">Pesanan Terbaru</h3>
          <p className="text-xs text-text-muted mt-0.5">5 pesanan terakhir masuk</p>
        </div>
        <ShoppingCart className="w-5 h-5 text-primary opacity-60" />
      </div>
      {orders.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-8">Belum ada pesanan.</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-surface-lighter border-b border-border">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">ID Pesanan</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Pelanggan</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Tanggal</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wide">Total</th>
              <th className="px-5 py-3 text-center text-xs font-semibold text-text-muted uppercase tracking-wide">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map(order => (
              <tr key={order.id} className="hover:bg-surface-lighter/40 transition-colors">
                <td className="px-5 py-3.5 font-bold text-primary">{order.order_number}</td>
                <td className="px-5 py-3.5 text-text-main">{order.recipient_name}</td>
                <td className="px-5 py-3.5 text-text-muted text-xs">
                  {new Date(order.created_at).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}
                </td>
                <td className="px-5 py-3.5 text-right font-bold text-text-main">{IDR(order.total_price)}</td>
                <td className="px-5 py-3.5 text-center">{badge(order.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminLaporan() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [year, setYear]       = useState(new Date().getFullYear());
  const [isPrinting, setIsPrinting] = useState(false);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const fetchReport = async (y) => {
    setLoading(true);
    try {
      const res = await api.get('/admin/report', { params: { year: y } });
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(year); }, [year]);

  const handleExportPdf = async () => {
    setIsPrinting(true);
    try {
      const token = document.cookie.split('; ')
        .find(row => row.startsWith('auth_token='))
        ?.split('=')[1];
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const url = `${baseUrl}/admin/orders/export-pdf`;

      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Gagal');

      const blob = await res.blob();
      const link = document.createElement('a');
      link.href  = URL.createObjectURL(blob);
      link.download = `laporan-semua-pesanan-${Date.now()}.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      alert('Gagal mengunduh PDF.');
    } finally {
      setIsPrinting(false);
    }
  };

  const stats = data?.stats;

  return (
    <div className="p-8">
      {/* ── Page Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-main flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-primary" /> Laporan & Analitik
          </h1>
          <p className="text-text-muted mt-1">Ringkasan performa toko dan data penjualan.</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Year selector */}
          <div className="flex items-center gap-2 bg-white border border-border rounded-lg px-3 py-2 shadow-sm">
            <Calendar className="w-4 h-4 text-text-muted" />
            <select
              value={year}
              onChange={e => setYear(Number(e.target.value))}
              className="text-sm font-medium text-text-main bg-transparent focus:outline-none"
            >
              {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* Refresh */}
          <button
            onClick={() => fetchReport(year)}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-border rounded-lg text-text-muted hover:text-text-main hover:bg-surface-lighter font-medium text-sm transition-colors shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {/* Export */}
          <button
            onClick={handleExportPdf}
            disabled={isPrinting}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm disabled:opacity-60"
          >
            {isPrinting
              ? <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" /> Memproses...</>
              : <><Download className="w-4 h-4" /> Export PDF</>
            }
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-3 border-surface-darker border-t-primary" />
            <p className="text-text-muted text-sm">Memuat data laporan...</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={ShoppingCart}
              label="Total Pesanan"
              value={stats?.total_orders?.toLocaleString('id-ID') ?? '—'}
              sub="Semua waktu"
              color="#3b82f6"
            />
            <StatCard
              icon={DollarSign}
              label="Total Pendapatan"
              value={IDR(stats?.total_revenue ?? 0)}
              sub="Dari pesanan lunas"
              color="#10b981"
            />
            <StatCard
              icon={Clock}
              label="Pesanan Hari Ini"
              value={stats?.today_orders?.toLocaleString('id-ID') ?? '0'}
              sub={new Date().toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long' })}
              color="#f59e0b"
            />
            <StatCard
              icon={AlertCircle}
              label="Pesanan Pending"
              value={stats?.pending_orders?.toLocaleString('id-ID') ?? '0'}
              sub="Menunggu diproses"
              color="#ef4444"
            />
          </div>

          {/* ── Charts Row ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <MonthlyBarChart data={data?.monthly_data ?? []} />
            </div>
            <StatusDonut distribution={data?.status_distribution ?? {}} />
          </div>

          {/* ── Row 3: Payment + Top Products ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PaymentDistribution distribution={data?.payment_distribution ?? {}} />
            <TopProducts products={data?.top_products ?? []} />
          </div>

          {/* ── Recent Orders ── */}
          <RecentOrders orders={data?.recent_orders ?? []} />

          {/* ── Info Box ── */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
            <BarChart2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-700">
              <strong>Catatan:</strong> Data pendapatan bulanan pada grafik hanya menghitung pesanan dengan status pembayaran <em>Lunas (Paid)</em> pada tahun <strong>{year}</strong>.
              Untuk mencetak laporan pesanan per periode tertentu, gunakan tombol <strong>Cetak PDF</strong> di halaman Pesanan.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
