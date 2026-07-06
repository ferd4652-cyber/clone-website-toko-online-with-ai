"use client";

import { useState, useEffect } from 'react';
import {
  ShoppingCart, Search, Eye, X, CheckCircle2, Clock, Package,
  AlertCircle, Printer, Truck, MapPin, Edit, ChevronLeft, ChevronRight,
  FileText, Calendar, Filter, Download
} from 'lucide-react';
import api from '@/lib/api';

// ── Pagination Component ────────────────────────────────────────────────────
function Pagination({ currentPage, lastPage, total, perPage, onPageChange }) {
  if (lastPage <= 1) return null;

  const from = (currentPage - 1) * perPage + 1;
  const to = Math.min(currentPage * perPage, total);

  const getPageNumbers = () => {
    const pages = [];
    const delta = 2;
    const left  = Math.max(1, currentPage - delta);
    const right = Math.min(lastPage, currentPage + delta);

    if (left > 1) { pages.push(1); if (left > 2) pages.push('...'); }
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < lastPage) { if (right < lastPage - 1) pages.push('...'); pages.push(lastPage); }
    return pages;
  };

  return (
    <div className="px-4 py-3 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-lighter">
      <p className="text-sm text-text-muted">
        Menampilkan <span className="font-semibold text-text-main">{from}–{to}</span> dari{' '}
        <span className="font-semibold text-text-main">{total}</span> pesanan
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-1.5 rounded-lg text-text-muted hover:bg-white hover:text-text-main disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {getPageNumbers().map((page, idx) =>
          page === '...' ? (
            <span key={`dots-${idx}`} className="px-2 text-text-muted text-sm">…</span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`min-w-[32px] h-8 px-2 rounded-lg text-sm font-medium transition-colors ${
                page === currentPage
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-text-muted hover:bg-white hover:text-text-main'
              }`}
            >
              {page}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === lastPage}
          className="p-1.5 rounded-lg text-text-muted hover:bg-white hover:text-text-main disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ── Print PDF Modal ─────────────────────────────────────────────────────────
function PrintPdfModal({ onClose }) {
  const [dateFrom, setDateFrom]   = useState('');
  const [dateTo, setDateTo]       = useState('');
  const [status, setStatus]       = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePrint = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.append('date_from', dateFrom);
      if (dateTo)   params.append('date_to',   dateTo);
      if (status)   params.append('status',    status);

      // Get auth token from cookies
      const token = document.cookie.split('; ')
        .find(row => row.startsWith('auth_token='))
        ?.split('=')[1];

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const url = `${baseUrl}/admin/orders/export-pdf?${params.toString()}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Gagal mengunduh PDF');

      const blob = await res.blob();
      const link = document.createElement('a');
      link.href  = URL.createObjectURL(blob);
      link.download = `laporan-pesanan-${Date.now()}.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
      onClose();
    } catch (err) {
      alert('Gagal mengunduh PDF. Coba lagi.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 border-b border-border flex justify-between items-center bg-surface-lighter">
          <h2 className="font-bold text-lg text-text-main flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" /> Cetak Laporan PDF
          </h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-main transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-sm text-text-muted">
            Pilih rentang tanggal untuk mencetak laporan pesanan. Kosongkan untuk semua pesanan.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-text-main flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-text-muted" /> Tanggal Mulai
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-text-main flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-text-muted" /> Tanggal Akhir
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                min={dateFrom}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text-main">Filter Status (opsional)</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
            >
              <option value="">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Diproses</option>
              <option value="shipped">Dikirim</option>
              <option value="delivered">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>

          {/* Preview info */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-700">
            <div className="font-semibold mb-1">Isi laporan PDF:</div>
            <ul className="list-disc list-inside space-y-0.5 text-xs">
              <li>Ringkasan: total pesanan, pendapatan, status bayar</li>
              <li>Daftar lengkap pesanan dalam periode tersebut</li>
              <li>Format A4 landscape, siap cetak</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg font-medium text-text-muted hover:bg-surface-lighter transition-colors text-sm"
          >
            Batal
          </button>
          <button
            onClick={handlePrint}
            disabled={isLoading}
            className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm"
          >
            {isLoading ? (
              <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" /> Memproses...</>
            ) : (
              <><Download className="w-4 h-4" /> Unduh PDF</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────────
export default function AdminOrders() {
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [searchInput, setSearchInput] = useState('');

  // Filters
  const [dateFrom, setDateFrom]     = useState('');
  const [dateTo, setDateTo]         = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage]       = useState(1);
  const [total, setTotal]             = useState(0);
  const [perPage]                     = useState(15);

  // Modals
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen]   = useState(false);
  const [selectedOrder, setSelectedOrder]   = useState(null);
  const [statusForm, setStatusForm]         = useState({ status: '', payment_status: '' });
  const [isSubmitting, setIsSubmitting]     = useState(false);

  const fetchOrders = async (page) => {
    setLoading(true);
    try {
      const params = { page, per_page: perPage };
      if (search)       params.search    = search;
      if (dateFrom)     params.date_from = dateFrom;
      if (dateTo)       params.date_to   = dateTo;
      if (statusFilter) params.status    = statusFilter;

      const res = await api.get('/admin/orders', { params });
      const data = res.data;
      setOrders(data.data || []);
      setCurrentPage(data.current_page || 1);
      setLastPage(data.last_page || 1);
      setTotal(data.total || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, dateFrom, dateTo, statusFilter]);

  // Fetch whenever page or filters change
  useEffect(() => {
    fetchOrders(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search, dateFrom, dateTo, statusFilter]);

  // Search debounce
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handlePageChange = (page) => {
    if (page < 1 || page > lastPage) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    setDateFrom('');
    setDateTo('');
    setStatusFilter('');
    setSearchInput('');
  };

  const hasActiveFilters = dateFrom || dateTo || statusFilter || search;

  const openDetailModal = (order) => {
    setSelectedOrder(order);
    setStatusForm({ status: order.status, payment_status: order.payment_status });
    setIsModalOpen(true);
  };

  const openStatusModal = (order) => {
    setSelectedOrder(order);
    setStatusForm({ status: order.status, payment_status: order.payment_status });
    setIsStatusModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    if (!isStatusModalOpen) setSelectedOrder(null);
  };

  const closeStatusModal = () => {
    setIsStatusModalOpen(false);
    if (!isModalOpen) setSelectedOrder(null);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setIsSubmitting(true);
    try {
      await api.put(`/admin/orders/${selectedOrder.id}/status`, statusForm);
      setIsModalOpen(false);
      setIsStatusModalOpen(false);
      setSelectedOrder(null);
      fetchOrders(currentPage);
    } catch (error) {
      alert('Gagal mengupdate status pesanan.');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadLabel = async () => {
    if (!selectedOrder?.biteship_order_id) return;
    try {
      const res = await api.get(`/admin/orders/${selectedOrder.id}/label`, { responseType: 'text' });
      const blob = new Blob([res.data], { type: 'text/html' });
      const url  = window.URL.createObjectURL(blob);
      const win  = window.open(url, '_blank');
      win.focus();
    } catch (error) {
      alert('Gagal mendownload label. Pastikan resi sudah terbuat.');
      console.error(error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':    return <span className="bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><Clock className="w-3 h-3" /> Pending</span>;
      case 'processing': return <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><Package className="w-3 h-3" /> Diproses</span>;
      case 'shipped':    return <span className="bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full text-xs font-medium w-fit">Dikirim</span>;
      case 'delivered':  return <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><CheckCircle2 className="w-3 h-3" /> Selesai</span>;
      case 'cancelled':  return <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit"><AlertCircle className="w-3 h-3" /> Dibatalkan</span>;
      default:           return <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-xs font-medium w-fit">{status}</span>;
    }
  };

  const getPaymentBadge = (status) => {
    switch (status) {
      case 'paid':     return <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium w-fit">Lunas</span>;
      case 'unpaid':   return <span className="bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full text-xs font-medium w-fit">Belum Bayar</span>;
      case 'refunded': return <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-xs font-medium w-fit">Dikembalikan</span>;
      default:         return <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-xs font-medium w-fit">{status}</span>;
    }
  };

  return (
    <div className="p-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-main flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-primary" /> Manajemen Pesanan
          </h1>
          <p className="text-text-muted mt-1">Pantau dan kelola pesanan pelanggan.</p>
        </div>
        <button
          onClick={() => setIsPrintModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm"
        >
          <Printer className="w-4 h-4" /> Cetak PDF
        </button>
      </div>

      <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden">
        {/* Filters Bar */}
        <div className="p-4 border-b border-border bg-surface-lighter space-y-3">
          <div className="flex flex-wrap gap-3 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Cari ID Pesanan / Nama..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                className="w-full bg-white border border-border rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Date from */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-text-muted" />
              <input
                type="date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-main"
                title="Tanggal mulai"
              />
              <span className="text-text-muted text-sm">–</span>
              <input
                type="date"
                value={dateTo}
                min={dateFrom}
                onChange={e => setDateTo(e.target.value)}
                className="border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-main"
                title="Tanggal akhir"
              />
            </div>

            {/* Status filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-text-muted" />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-main"
              >
                <option value="">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Diproses</option>
                <option value="shipped">Dikirim</option>
                <option value="delivered">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>

            {/* Reset */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors font-medium"
              >
                <X className="w-3.5 h-3.5" /> Reset
              </button>
            )}

            <div className="ml-auto text-sm text-text-muted font-medium">
              Total: <span className="text-text-main font-bold">{total}</span>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-surface-lighter text-text-muted font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">ID Pesanan</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Pelanggan</th>
                <th className="px-6 py-4">Total Harga</th>
                <th className="px-6 py-4">Pembayaran</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-surface-darker border-t-primary" />
                      <p className="text-sm text-text-muted">Memuat data pesanan...</p>
                    </div>
                  </td>
                </tr>
              ) : orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-lighter/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-text-main">{order.order_number}</td>
                    <td className="px-6 py-4 text-text-muted">
                      {new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-text-main">{order.recipient_name}</div>
                      <div className="text-xs text-text-muted">{order.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-primary">
                      Rp {parseInt(order.total_price).toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4">{getPaymentBadge(order.payment_status)}</td>
                    <td className="px-6 py-4">{getStatusBadge(order.status)}</td>
                    <td className="px-6 py-4 flex justify-end gap-2">
                      <button
                        onClick={() => openStatusModal(order)}
                        className="py-1.5 px-3 text-xs flex items-center gap-1 font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 rounded transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" /> Status
                      </button>
                      <button
                        onClick={() => openDetailModal(order)}
                        className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Detail
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-text-muted">
                      <ShoppingCart className="w-10 h-10 opacity-30" />
                      <p className="font-medium">Pesanan tidak ditemukan.</p>
                      {hasActiveFilters && (
                        <button onClick={resetFilters} className="text-primary text-sm hover:underline">
                          Reset filter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && (
          <Pagination
            currentPage={currentPage}
            lastPage={lastPage}
            total={total}
            perPage={perPage}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      {/* ── Detail Modal ──────────────────────────────────────────────── */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto py-12">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-border flex justify-between items-center bg-surface-lighter">
              <h2 className="font-bold text-lg text-text-main flex items-center gap-2">
                Detail Pesanan <span className="text-primary">{selectedOrder.order_number}</span>
              </h2>
              <button onClick={closeModal} className="text-text-muted hover:text-text-main transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Order Info */}
              <div className="space-y-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-3">Informasi Pelanggan</h3>
                    <div className="bg-surface-lighter p-4 rounded-lg border border-border space-y-2 text-sm">
                      <p><span className="text-text-muted">Nama:</span> <span className="font-medium text-text-main">{selectedOrder.recipient_name}</span></p>
                      <p><span className="text-text-muted">Telepon:</span> <span className="font-medium text-text-main">{selectedOrder.recipient_phone}</span></p>
                      <p><span className="text-text-muted">Email:</span> <span className="font-medium text-text-main">{selectedOrder.user?.email}</span></p>
                      <div className="pt-2 mt-2 border-t border-border">
                        <span className="text-text-muted block mb-1">Alamat Pengiriman:</span>
                        <p className="font-medium text-text-main leading-relaxed">{selectedOrder.shipping_address}</p>
                      </div>
                      {selectedOrder.notes && (
                        <div className="pt-2 mt-2 border-t border-border">
                          <span className="text-text-muted block mb-1">Catatan:</span>
                          <p className="font-medium text-text-main italic">{selectedOrder.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-3 flex items-center justify-between">
                      Informasi Pengiriman
                      {selectedOrder.biteship_order_id && (
                        <button
                          onClick={handleDownloadLabel}
                          className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium bg-blue-50 px-2 py-1 rounded"
                        >
                          <Printer className="w-3 h-3" /> Cetak Label
                        </button>
                      )}
                    </h3>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-2 text-sm">
                      <p><span className="text-blue-700">Kurir:</span> <span className="font-medium text-blue-900">{selectedOrder.courier_service_name || '-'}</span></p>
                      <p><span className="text-blue-700">No. Resi:</span> <span className="font-mono font-bold text-blue-900">{selectedOrder.biteship_waybill_id || '-'}</span></p>
                      {!selectedOrder.biteship_waybill_id && (
                        <p className="text-xs text-orange-600 italic mt-2">Resi akan dibuat otomatis saat status diubah menjadi "Dikirim".</p>
                      )}
                      {selectedOrder.biteship_waybill_id && (
                        <a
                          href={`/tracking?waybill_id=${selectedOrder.biteship_waybill_id}`}
                          target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline mt-2 font-medium"
                        >
                          <MapPin className="w-3 h-3" /> Lacak Paket
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-3">Update Status</h3>
                  <form onSubmit={handleUpdateStatus} className="bg-white p-4 rounded-lg border border-border shadow-sm space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-main block">Status Pembayaran</label>
                      <select
                        value={statusForm.payment_status}
                        onChange={(e) => setStatusForm({...statusForm, payment_status: e.target.value})}
                        className="w-full bg-surface-lighter border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      >
                        <option value="unpaid">Belum Bayar (Unpaid)</option>
                        <option value="paid">Lunas (Paid)</option>
                        <option value="refunded">Dikembalikan (Refunded)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-main block">Status Pesanan</label>
                      <select
                        value={statusForm.status}
                        onChange={(e) => setStatusForm({...statusForm, status: e.target.value})}
                        className="w-full bg-surface-lighter border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Diproses (Processing)</option>
                        <option value="shipped">Dikirim (Shipped)</option>
                        <option value="delivered">Selesai (Delivered)</option>
                        <option value="cancelled">Dibatalkan (Cancelled)</option>
                      </select>
                    </div>
                    <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
                      {isSubmitting ? 'Menyimpan...' : 'Update Status'}
                    </button>
                  </form>
                </div>
              </div>

              {/* Items List */}
              <div>
                <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-3 flex justify-between">
                  <span>Daftar Item</span>
                  <span>Rp {parseInt(selectedOrder.total_price).toLocaleString('id-ID')}</span>
                </h3>
                <div className="bg-surface-lighter rounded-lg border border-border overflow-hidden">
                  <div className="max-h-[350px] overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {selectedOrder.items?.map((item) => (
                      <div key={item.id} className="flex gap-3 text-sm bg-white p-3 rounded border border-border shadow-sm">
                        <div className="w-12 h-12 bg-surface-lighter rounded flex items-center justify-center shrink-0 border border-border p-1">
                          {item.product?.image ? (
                            <img src={item.product.image} alt={item.product.name} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                          ) : (
                            <Package className="w-5 h-5 text-text-muted" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-text-main line-clamp-2 leading-snug mb-1">{item.product?.name || 'Produk Dihapus'}</p>
                          <div className="flex justify-between items-center text-text-muted">
                            <span>{item.quantity} x Rp {parseInt(item.price).toLocaleString('id-ID')}</span>
                            <span className="font-bold text-text-main">Rp {parseInt(item.subtotal).toLocaleString('id-ID')}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 border-t border-border bg-white flex justify-between items-center">
                    <span className="font-bold text-text-main">Total Pembayaran</span>
                    <span className="text-lg font-extrabold text-primary">Rp {parseInt(selectedOrder.total_price).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Status Modal ──────────────────────────────────────────────── */}
      {isStatusModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-border flex justify-between items-center bg-surface-lighter">
              <h2 className="font-bold text-lg text-text-main">Update Status</h2>
              <button onClick={closeStatusModal} className="text-text-muted hover:text-text-main transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="p-5 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-main block">Status Pembayaran</label>
                <select
                  value={statusForm.payment_status}
                  onChange={(e) => setStatusForm({...statusForm, payment_status: e.target.value})}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="unpaid">Belum Bayar (Unpaid)</option>
                  <option value="paid">Lunas (Paid)</option>
                  <option value="refunded">Dikembalikan (Refunded)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-main block">Status Pesanan</label>
                <select
                  value={statusForm.status}
                  onChange={(e) => setStatusForm({...statusForm, status: e.target.value})}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Diproses (Processing)</option>
                  <option value="shipped">Dikirim (Shipped)</option>
                  <option value="delivered">Selesai (Delivered)</option>
                  <option value="cancelled">Dibatalkan (Cancelled)</option>
                </select>
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={closeStatusModal}
                  className="flex-1 px-4 py-2 rounded-lg font-medium text-text-muted hover:bg-surface-lighter transition-colors"
                >
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} className="flex-1 btn-primary">
                  {isSubmitting ? '...' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Print PDF Modal ────────────────────────────────────────────── */}
      {isPrintModalOpen && (
        <PrintPdfModal onClose={() => setIsPrintModalOpen(false)} />
      )}
    </div>
  );
}
