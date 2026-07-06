<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Pesanan</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 11px;
            background: #fff;
        }
        .page {
            padding: 24px 30px;
        }

        /* ── Header ── */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 14px;
            margin-bottom: 18px;
        }
        .brand-name {
            font-size: 22px;
            font-weight: 800;
            color: #3b82f6;
            letter-spacing: -0.5px;
        }
        .brand-sub { font-size: 10px; color: #64748b; margin-top: 2px; }
        .report-meta { text-align: right; }
        .report-meta h2 {
            font-size: 16px;
            font-weight: 700;
            color: #1e293b;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .report-meta p { color: #64748b; margin-top: 3px; font-size: 10px; }

        /* ── Summary Cards ── */
        .summary-grid {
            display: table;
            width: 100%;
            margin-bottom: 18px;
            border-collapse: separate;
            border-spacing: 8px 0;
        }
        .summary-card {
            display: table-cell;
            width: 25%;
            padding: 12px 14px;
            border-radius: 8px;
            vertical-align: top;
        }
        .card-blue   { background: #eff6ff; border: 1px solid #bfdbfe; }
        .card-green  { background: #f0fdf4; border: 1px solid #bbf7d0; }
        .card-orange { background: #fff7ed; border: 1px solid #fed7aa; }
        .card-purple { background: #faf5ff; border: 1px solid #e9d5ff; }
        .card-label {
            font-size: 9px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
        }
        .card-blue   .card-label { color: #3b82f6; }
        .card-green  .card-label { color: #16a34a; }
        .card-orange .card-label { color: #ea580c; }
        .card-purple .card-label { color: #9333ea; }
        .card-value {
            font-size: 16px;
            font-weight: 800;
            color: #0f172a;
            line-height: 1.2;
        }
        .card-sub { font-size: 9px; color: #64748b; margin-top: 2px; }

        /* ── Table ── */
        .section-title {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #475569;
            margin-bottom: 8px;
            padding-bottom: 4px;
            border-bottom: 1px solid #e2e8f0;
        }
        table.orders-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
        }
        table.orders-table thead tr {
            background: #f8fafc;
        }
        table.orders-table th {
            padding: 8px 10px;
            text-align: left;
            font-weight: 700;
            color: #475569;
            text-transform: uppercase;
            font-size: 9px;
            letter-spacing: 0.3px;
            border-bottom: 2px solid #e2e8f0;
        }
        table.orders-table td {
            padding: 7px 10px;
            border-bottom: 1px solid #f1f5f9;
            color: #334155;
            vertical-align: middle;
        }
        table.orders-table tr:nth-child(even) td {
            background: #f8fafc;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }

        /* badges */
        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 20px;
            font-size: 8.5px;
            font-weight: 700;
            text-transform: uppercase;
        }
        .badge-pending    { background: #fef9c3; color: #854d0e; }
        .badge-processing { background: #dbeafe; color: #1e40af; }
        .badge-shipped    { background: #ede9fe; color: #6d28d9; }
        .badge-delivered  { background: #dcfce7; color: #15803d; }
        .badge-cancelled  { background: #fee2e2; color: #b91c1c; }
        .badge-paid       { background: #dcfce7; color: #15803d; }
        .badge-unpaid     { background: #ffedd5; color: #c2410c; }
        .badge-refunded   { background: #f3f4f6; color: #374151; }

        .font-bold { font-weight: 700; }
        .text-primary { color: #3b82f6; }

        /* ── Footer ── */
        .footer {
            margin-top: 20px;
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
            text-align: center;
            font-size: 9px;
            color: #94a3b8;
        }
        .no-data {
            text-align: center;
            padding: 24px;
            color: #94a3b8;
            font-style: italic;
        }
    </style>
</head>
<body>
<div class="page">

    {{-- Header --}}
    <div class="header">
        <div>
            <div class="brand-name">GudangKomputer</div>
            <div class="brand-sub">Platform Belanja Komponen Komputer Terpercaya</div>
        </div>
        <div class="report-meta">
            <h2>Laporan Pesanan</h2>
            @if($dateFrom || $dateTo)
                <p>
                    Periode:
                    {{ $dateFrom ? \Carbon\Carbon::parse($dateFrom)->format('d M Y') : '—' }}
                    s/d
                    {{ $dateTo ? \Carbon\Carbon::parse($dateTo)->format('d M Y') : '—' }}
                </p>
            @else
                <p>Semua Pesanan</p>
            @endif
            <p>Dicetak: {{ now()->format('d M Y, H:i') }} WIB</p>
        </div>
    </div>

    {{-- Summary Cards --}}
    <table class="summary-grid">
        <tr>
            <td class="summary-card card-blue">
                <div class="card-label">Total Pesanan</div>
                <div class="card-value">{{ number_format($summary['total_orders']) }}</div>
                <div class="card-sub">Pesanan dalam periode ini</div>
            </td>
            <td class="summary-card card-green">
                <div class="card-label">Total Pendapatan</div>
                <div class="card-value">Rp {{ number_format($summary['total_revenue'], 0, ',', '.') }}</div>
                <div class="card-sub">Dari semua pesanan</div>
            </td>
            <td class="summary-card card-orange">
                <div class="card-label">Sudah Dibayar</div>
                <div class="card-value">{{ number_format($summary['paid_orders']) }}</div>
                <div class="card-sub">Pesanan lunas</div>
            </td>
            <td class="summary-card card-purple">
                <div class="card-label">Menunggu</div>
                <div class="card-value">{{ number_format($summary['pending_orders']) }}</div>
                <div class="card-sub">Pesanan pending</div>
            </td>
        </tr>
    </table>

    {{-- Orders Table --}}
    <div class="section-title">Daftar Pesanan</div>

    @if($orders->isEmpty())
        <div class="no-data">Tidak ada pesanan dalam periode yang dipilih.</div>
    @else
    <table class="orders-table">
        <thead>
            <tr>
                <th style="width:5%">No.</th>
                <th style="width:14%">ID Pesanan</th>
                <th style="width:10%">Tanggal</th>
                <th style="width:18%">Pelanggan</th>
                <th style="width:18%">Kurir</th>
                <th class="text-center" style="width:11%">Status</th>
                <th class="text-center" style="width:12%">Pembayaran</th>
                <th class="text-right" style="width:12%">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($orders as $i => $order)
            <tr>
                <td class="text-center">{{ $i + 1 }}</td>
                <td class="font-bold text-primary">{{ $order->order_number }}</td>
                <td>{{ \Carbon\Carbon::parse($order->created_at)->format('d M Y') }}</td>
                <td>
                    {{ $order->recipient_name }}<br>
                    <span style="color:#94a3b8; font-size:9px;">{{ $order->user?->email ?? '-' }}</span>
                </td>
                <td>{{ $order->courier_service_name ?: '-' }}</td>
                <td class="text-center">
                    @switch($order->status)
                        @case('pending')    <span class="badge badge-pending">Pending</span>    @break
                        @case('processing') <span class="badge badge-processing">Diproses</span> @break
                        @case('shipped')    <span class="badge badge-shipped">Dikirim</span>    @break
                        @case('delivered')  <span class="badge badge-delivered">Selesai</span>  @break
                        @case('cancelled')  <span class="badge badge-cancelled">Dibatalkan</span> @break
                        @default            <span class="badge" style="background:#f1f5f9;color:#475569;">{{ $order->status }}</span>
                    @endswitch
                </td>
                <td class="text-center">
                    @if($order->payment_status === 'paid')
                        <span class="badge badge-paid">Lunas</span>
                    @elseif($order->payment_status === 'refunded')
                        <span class="badge badge-refunded">Refund</span>
                    @else
                        <span class="badge badge-unpaid">Belum Bayar</span>
                    @endif
                </td>
                <td class="text-right font-bold">Rp {{ number_format($order->total_price, 0, ',', '.') }}</td>
            </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr>
                <td colspan="7" class="text-right font-bold" style="padding: 10px; border-top: 2px solid #334155; background:#f8fafc;">
                    TOTAL KESELURUHAN
                </td>
                <td class="text-right font-bold" style="padding: 10px; border-top: 2px solid #334155; background:#f8fafc; color:#3b82f6; font-size:12px;">
                    Rp {{ number_format($summary['total_revenue'], 0, ',', '.') }}
                </td>
            </tr>
        </tfoot>
    </table>
    @endif

    {{-- Footer --}}
    <div class="footer">
        GudangKomputer &mdash; Laporan ini dibuat secara otomatis oleh sistem. &copy; {{ now()->year }}
        &nbsp;&bull;&nbsp; Total {{ $orders->count() }} pesanan ditampilkan.
    </div>

</div>
</body>
</html>
