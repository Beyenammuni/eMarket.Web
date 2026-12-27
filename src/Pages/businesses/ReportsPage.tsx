import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Wallet,
  ShoppingBag,
  Package,
  TrendingUp,
  Store,
  LockKeyhole,
  CreditCard,
  Download,
  FileSpreadsheet,
  ClipboardList,
  Percent,
  Layers,
} from "lucide-react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { Input, Select } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatMoney, formatMoneyCompact, formatCount } from "../../shared/lib/format";

import {
  getMyBusinesses,
  getSellerPlanFeatures,
} from "../../api/businesses.api";

import {
  getAdvancedSalesReport,
  getStorePerformanceReport,
  getAdvancedOrderAnalytics,
  type AdvancedSalesReport,
  type StorePerformanceReport,
  type AdvancedOrderAnalyticsReport,
} from "../../api/reports.api";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const formatCurrency = (value: number) => formatMoney(value);
const formatNumber = (value: number) => formatCount(value);

const getDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getUtcRange = (from: string, to: string) => {
  const fromDate = new Date(`${from}T00:00:00`);
  const toDate = new Date(`${to}T00:00:00`);

  // Backend bitiş tarihini hariç tutarak filtreler.
  toDate.setDate(toDate.getDate() + 1);

  return {
    fromUtc: fromDate.toISOString(),
    toUtc: toDate.toISOString(),
  };
};

const getDefaultDates = () => {
  const today = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);

  return {
    from: getDateString(from),
    to: getDateString(today),
  };
};

// --------------------------------------------------
// Reports Page
// --------------------------------------------------

export default function ReportsPage() {
  const defaultDates = useMemo(() => getDefaultDates(), []);

  const [businesses, setBusinesses] = useState<
    Awaited<ReturnType<typeof getMyBusinesses>>
  >([]);

  const [businessId, setBusinessId] = useState("");

  const [features, setFeatures] = useState<
    Awaited<ReturnType<typeof getSellerPlanFeatures>> | null
  >(null);

  const [advancedReport, setAdvancedReport] = useState<AdvancedSalesReport | null>(null);
  const [performanceReport, setPerformanceReport] = useState<StorePerformanceReport | null>(null);
  const [orderAnalytics, setOrderAnalytics] = useState<AdvancedOrderAnalyticsReport | null>(null);

  const [fromDate, setFromDate] = useState(defaultDates.from);
  const [toDate, setToDate] = useState(defaultDates.to);

  const [businessLoading, setBusinessLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ------------------------------------------------
  // Load seller businesses
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadBusinesses = async () => {
      try {
        setBusinessLoading(true);
        const result = await getMyBusinesses();
        if (cancelled) return;

        const activeBusinesses = result.filter(
          (business) => business.status.toLowerCase() === "active"
        );

        setBusinesses(activeBusinesses);
        if (activeBusinesses.length > 0) {
          setBusinessId(activeBusinesses[0].id);
        }
      } catch {
        if (!cancelled) {
          setError("Mağazalar yüklenirken bir hata oluştu.");
        }
      } finally {
        if (!cancelled) {
          setBusinessLoading(false);
        }
      }
    };

    loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, []);

  // ------------------------------------------------
  // Load plan features and reports
  // ------------------------------------------------

  useEffect(() => {
    if (!businessId || !fromDate || !toDate) return;

    if (fromDate > toDate) {
      setError("Başlangıç tarihi, bitiş tarihinden sonra olamaz.");
      return;
    }

    let cancelled = false;

    const loadReports = async () => {
      try {
        setLoading(true);
        setError("");

        setAdvancedReport(null);
        setPerformanceReport(null);
        setOrderAnalytics(null);

        const planFeatures = await getSellerPlanFeatures(businessId);
        if (cancelled) return;

        setFeatures(planFeatures);

        const { fromUtc, toUtc } = getUtcRange(fromDate, toDate);

        const [advanced, performance, orders] = await Promise.all([
          planFeatures.reports.advancedSales
            ? getAdvancedSalesReport(businessId, fromUtc, toUtc)
            : Promise.resolve(null),
          planFeatures.reports.storePerformance
            ? getStorePerformanceReport(businessId, fromUtc, toUtc)
            : Promise.resolve(null),
          planFeatures.orders.advancedAnalytics
            ? getAdvancedOrderAnalytics(businessId, fromUtc, toUtc)
            : Promise.resolve(null),
        ]);

        if (cancelled) return;

        setAdvancedReport(advanced);
        setPerformanceReport(performance);
        setOrderAnalytics(orders);
      } catch {
        if (!cancelled) {
          setError("Raporlar yüklenirken bir hata oluştu. Lütfen tekrar deneyin.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadReports();

    return () => {
      cancelled = true;
    };
  }, [businessId, fromDate, toDate]);

  // ------------------------------------------------
  // Derived data
  // ------------------------------------------------

  const hasAdvancedSales = features?.reports.advancedSales === true;
  const hasStorePerformance = features?.reports.storePerformance === true;
  const hasOrderAnalytics = features?.orders.advancedAnalytics === true;
  const hasAnyReport = hasAdvancedSales || hasStorePerformance || hasOrderAnalytics;

  const selectedBusiness = businesses.find((business) => business.id === businessId);
  const chartData = useMemo(
    () =>
      (advancedReport?.dailySales ?? []).map((item) => ({
        ...item,
        chartDate: new Date(item.date).toLocaleDateString("tr-TR", {
          day: "2-digit",
          month: "short",
          timeZone: "UTC",
        }),
      })),
    [advancedReport]
  );

  const handleExportExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();

      const summaryData: (string | number)[][] = [
        ["PAZORA - MAĞAZA RAPORU"],
        ["Mağaza", selectedBusiness?.name ?? "-"],
        ["Başlangıç Tarihi", fromDate],
        ["Bitiş Tarihi", toDate],
        [],
        ["Finansal Performans", "Değer"],
      ];

      if (advancedReport) {
        summaryData.push(
          ["Toplam Satış", advancedReport.totalSales],
          ["Platform Komisyonu", advancedReport.platformCommission],
          ["Satıcı Net Geliri", advancedReport.sellerNetAmount],
          ["Ödenen Siparişler", advancedReport.paidOrdersCount],
          ["Başarılı Ödeme Kayıtları", advancedReport.successfulPaymentsCount]
        );
      } else if (performanceReport) {
        summaryData.push(
          ["Toplam Satış", performanceReport.totalSales],
          ["Platform Komisyonu", performanceReport.platformCommission],
          ["Satıcı Net Geliri", performanceReport.sellerNetAmount],
          ["Ödenen Siparişler", performanceReport.paidOrdersCount]
        );
      }

      if (orderAnalytics) {
        summaryData.push(
          ["Toplam Sipariş", orderAnalytics.totalOrders],
          ["İptal Edilen Sipariş", orderAnalytics.cancelledOrders],
          ["İptal Oranı (%)", orderAnalytics.cancellationRate],
          ["Ortalama Ürün / Sipariş", orderAnalytics.averageProductsPerOrder]
        );
      }

      if (performanceReport) {
        summaryData.push(
          [],
          ["Mağaza Performansı", "Değer"],
          ["Ortalama Sipariş Tutarı", performanceReport.averageOrderValue],
          ["Satılan Ürün Adedi", performanceReport.totalProductsSold]
        );
      }

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      summarySheet["!cols"] = [{ wch: 32 }, { wch: 22 }];

      XLSX.utils.book_append_sheet(workbook, summarySheet, "Finansal Özet");

      if (advancedReport?.dailySales?.length) {
        const dailySalesData = advancedReport.dailySales.map((item) => ({
          Tarih: new Date(item.date).toLocaleDateString("tr-TR", {
            timeZone: "UTC",
          }),
          "Toplam Satış": item.totalSales,
          "Platform Komisyonu": item.platformCommission,
          "Satıcı Net Geliri": item.sellerNetAmount,
          "Sipariş Sayısı": item.ordersCount,
        }));

        const dailySalesSheet = XLSX.utils.json_to_sheet(dailySalesData);
        dailySalesSheet["!cols"] = [
          { wch: 16 }, { wch: 20 }, { wch: 22 }, { wch: 20 }, { wch: 16 },
        ];

        XLSX.utils.book_append_sheet(workbook, dailySalesSheet, "Günlük Satışlar");
      }

      if (orderAnalytics) {
        const orderRows: (string | number)[][] = [
          ["Sipariş Durum Dağılımı", "Sipariş Sayısı"],
          ...orderAnalytics.ordersByStatus.map(item => [item.status, item.count]),
          [],
          ["En Çok Sipariş Edilen Ürün", "Toplam Adet", "Sipariş Sayısı"],
          ...orderAnalytics.topProducts.map(item => [item.productName, item.totalQuantity, item.ordersCount]),
        ];
        const orderSheet = XLSX.utils.aoa_to_sheet(orderRows);
        orderSheet["!cols"] = [{ wch: 34 }, { wch: 18 }, { wch: 18 }];
        XLSX.utils.book_append_sheet(workbook, orderSheet, "Sipariş Analizi");
      }

      XLSX.writeFile(workbook, `Pazora-Rapor-${fromDate}-${toDate}.xlsx`);
    } catch (err) {
      console.error("Excel export error:", err);
      setError("Excel raporu oluşturulurken bir hata oluştu.");
    }
  };

  const handleExportPdf = async () => {
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      // Load Turkish-compatible Noto Sans font
      const fontResponse = await fetch("/fonts/NotoSans-Regular.ttf");
      if (!fontResponse.ok) {
        throw new Error("Noto Sans font could not be loaded.");
      }

      const fontBuffer = await fontResponse.arrayBuffer();
      const fontBytes = new Uint8Array(fontBuffer);

      let binary = "";
      for (let i = 0; i < fontBytes.length; i += 0x8000) {
        binary += String.fromCharCode(...fontBytes.subarray(i, i + 0x8000));
      }

      doc.addFileToVFS("NotoSans-Regular.ttf", btoa(binary));
      doc.addFont("NotoSans-Regular.ttf", "NotoSans", "normal");
      doc.setFont("NotoSans");

      // Header
      doc.setFontSize(20);
      doc.text("PAZORA", 14, 20);
      doc.setFontSize(13);
      doc.text("Magaza Raporu", 14, 30);
      doc.setFontSize(10);
      doc.text(`Magaza: ${selectedBusiness?.name ?? "-"}`, 14, 40);
      doc.text(`Rapor Tarihi: ${fromDate} - ${toDate}`, 14, 47);

      // Financial summary
      const summaryRows: string[][] = [];

      if (advancedReport) {
        summaryRows.push(
          ["Toplam Satis", formatCurrency(advancedReport.totalSales)],
          ["Platform Komisyonu", formatCurrency(advancedReport.platformCommission)],
          ["Satici Net Geliri", formatCurrency(advancedReport.sellerNetAmount)],
          ["Odenen Siparisler", formatNumber(advancedReport.paidOrdersCount)],
          ["Basarili Odeme Kayitlari", formatNumber(advancedReport.successfulPaymentsCount)]
        );
      }

      if (orderAnalytics) {
        summaryRows.push(
          ["Toplam Siparis", formatNumber(orderAnalytics.totalOrders)],
          ["Iptal Edilen Siparis", formatNumber(orderAnalytics.cancelledOrders)],
          ["Iptal Orani", orderAnalytics.cancellationRate.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + "%"],
          ["Ortalama Urun / Siparis", orderAnalytics.averageProductsPerOrder.toLocaleString("tr-TR", { maximumFractionDigits: 2 })]
        );
      }

      if (performanceReport) {
        summaryRows.push(
          ["Ortalama Siparis Tutari", formatCurrency(performanceReport.averageOrderValue)],
          ["Satilan Urun Adedi", formatNumber(performanceReport.totalProductsSold)]
        );
      }

      autoTable(doc, {
        startY: 55,
        head: [["Finansal Performans", "Deger"]],
        body: summaryRows,
        theme: "grid",
        styles: { font: "NotoSans", fontStyle: "normal", fontSize: 10, cellPadding: 4 },
        headStyles: {
          font: "NotoSans",
          fontStyle: "normal",
          fillColor: [14, 95, 79],
          textColor: 255,
        },
      });

      // Daily sales
      if (advancedReport?.dailySales?.length) {
        const finalY = (doc as any).lastAutoTable?.finalY ?? 100;

        doc.setFont("NotoSans");
        doc.setFontSize(13);
        doc.text("Gunluk Satis Detaylari", 14, finalY + 12);

        autoTable(doc, {
          startY: finalY + 17,
          head: [["Tarih", "Toplam Satis", "Komisyon", "Satici Net", "Siparis"]],
          body: advancedReport.dailySales.map((item) => [
            new Date(item.date).toLocaleDateString("tr-TR"),
            formatCurrency(item.totalSales),
            formatCurrency(item.platformCommission),
            formatCurrency(item.sellerNetAmount),
            formatNumber(item.ordersCount),
          ]),
          theme: "striped",
          styles: { font: "NotoSans", fontStyle: "normal", fontSize: 8, cellPadding: 3 },
          headStyles: {
            font: "NotoSans",
            fontStyle: "normal",
            fillColor: [22, 36, 30],
            textColor: 255,
          },
        });
      }

      // Footer on every page
      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);
        doc.setFont("NotoSans");
        doc.setFontSize(8);
        doc.text(`Pazora | Sayfa ${page} / ${pageCount}`, 14, 287);
      }

      doc.save(`Pazora-Rapor-${fromDate}-${toDate}.pdf`);
    } catch (err) {
      console.error("PDF export error:", err);
      setError("PDF raporu oluşturulurken bir hata oluştu.");
    }
  };

  // ------------------------------------------------
  // Loading state
  // ------------------------------------------------

  if (businessLoading) {
    return <LoadingState label="Mağazalar yükleniyor..." className="min-h-100" />;
  }

  if (businesses.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Raporlar"
          description="Mağazanızın satış ve performans raporlarını inceleyin."
        />
        <EmptyState
          icon={<ChartNoAxesCombined size={24} aria-hidden="true" />}
          title="Henüz aktif mağazanız bulunmuyor"
          description="Raporları görüntüleyebilmek için aktif bir mağazanızın olması gerekiyor."
        />
      </div>
    );
  }

  // ------------------------------------------------
  // Main UI
  // ------------------------------------------------

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-7 pb-10">
      <PageHeader
        eyebrow={
          <span className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
              <ChartNoAxesCombined size={21} aria-hidden="true" />
            </span>
            Raporlar
          </span>
        }
        title="Raporlar"
        description="Satışlarınızı, gelirlerinizi ve mağaza performansınızı analiz edin."
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Button
              icon={<Download size={17} />}
              onClick={handleExportPdf}
              disabled={loading || (!advancedReport && !performanceReport && !orderAnalytics)}
            >
              PDF Olarak İndir
            </Button>
            <Button
              variant="secondary"
              icon={<FileSpreadsheet size={17} />}
              onClick={handleExportExcel}
              disabled={loading || (!advancedReport && !performanceReport && !orderAnalytics)}
            >
              Excel Olarak İndir
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card>
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={18} className="text-pine-700" aria-hidden="true" />
          <h2 className="text-[15px] font-bold tracking-tight text-ink">Rapor Filtreleri</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Select
            label="Mağaza"
            value={businessId}
            onChange={(e) => setBusinessId(e.target.value)}
            leadingIcon={<Store size={16} />}
            options={businesses.map((business) => ({ value: business.id, label: business.name }))}
          />

          <Input
            label="Başlangıç Tarihi"
            type="date"
            value={fromDate}
            max={toDate}
            onChange={(e) => setFromDate(e.target.value)}
          />

          <Input
            label="Bitiş Tarihi"
            type="date"
            value={toDate}
            min={fromDate}
            max={getDateString(new Date())}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </Card>

      {error && <Banner tone="danger">{error}</Banner>}

      {loading && <LoadingState label="Raporlar hazırlanıyor..." />}

      {/* No PRO access */}
      {!loading && features && !hasAnyReport && (
        <div className="rounded-2xl border border-warn/25 bg-warn-soft/60 p-6">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-paper text-warn">
              <LockKeyhole size={22} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-bold text-ink">Gelişmiş Raporlar PRO Planında</h3>
              <p className="mt-1 text-sm leading-6 text-ink-muted">
                Gelişmiş satış, sipariş ve mağaza performansı analizlerine erişmek için
                mağazanızın abonelik planını yükseltebilirsiniz.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Advanced sales report */}
      {!loading && hasAdvancedSales && advancedReport && (
        <>
          <section className="flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">Satış Özeti</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Satış ve ödeme sonuçları · {selectedBusiness?.name ?? ""}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Toplam Satış"
                value={formatCurrency(advancedReport.totalSales)}
                hint="Başarılı ödemelerin toplam tutarı"
                icon={Wallet}
              />
              <StatCard
                label="Platform Komisyonu"
                value={formatCurrency(advancedReport.platformCommission)}
                hint="Platform komisyonu toplamı"
                icon={CreditCard}
                tone="sand"
              />
              <StatCard
                label="Satıcı Net Geliri"
                value={formatCurrency(advancedReport.sellerNetAmount)}
                hint="Komisyon sonrası satıcı geliri"
                icon={TrendingUp}
                tone="info"
              />
              <StatCard
                label="Ödenen Siparişler"
                value={formatNumber(advancedReport.paidOrdersCount)}
                hint={`${formatNumber(advancedReport.successfulPaymentsCount)} başarılı ödeme kaydı`}
                icon={ShoppingBag}
                tone="pine"
              />
            </div>
          </section>

          {/* Sales chart */}
          <Card title="Satış Trendi" description="Seçilen dönemde günlük satış performansı">
            {chartData.length === 0 ? (
              <EmptyState
                icon={<ChartNoAxesCombined size={24} aria-hidden="true" />}
                title="Henüz satış verisi bulunmuyor"
                description="Seçtiğiniz tarih aralığında başarılı ödeme bulunamadı."
              />
            ) : (
              <div className="h-80 w-full p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0E5F4F" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#0E5F4F" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid stroke="#E6ECE8" strokeDasharray="4 4" vertical={false} />

                    <XAxis
                      dataKey="chartDate"
                      tick={{ fontSize: 12, fill: "#5c6b63" }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={25}
                    />

                    <YAxis
                      tickFormatter={(value) => formatMoneyCompact(Number(value))}
                      tick={{ fontSize: 12, fill: "#5c6b63" }}
                      axisLine={false}
                      tickLine={false}
                      width={65}
                    />

                    <Tooltip
                      formatter={(value) => [formatCurrency(Number(value)), "Satış"]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #DCE5E0",
                        boxShadow: "0 8px 24px rgba(22,36,30,.08)",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="totalSales"
                      stroke="#0E5F4F"
                      strokeWidth={2.5}
                      fill="url(#salesGradient)"
                      activeDot={{ r: 5, strokeWidth: 0, fill: "#C9A227" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </>
      )}

      {/* Advanced order analytics */}
      {!loading && hasOrderAnalytics && orderAnalytics && (
        <section className="flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">Gelişmiş Sipariş Analizi</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Sipariş davranışı, iptal oranı ve en çok sipariş edilen ürünler · {selectedBusiness?.name ?? ""}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Toplam Sipariş" value={formatNumber(orderAnalytics.totalOrders)} hint="Seçilen tarih aralığındaki siparişler" icon={ClipboardList} />
            <StatCard label="İptal Edilen" value={formatNumber(orderAnalytics.cancelledOrders)} hint="İptal durumundaki siparişler" icon={ShoppingBag} tone="warn" />
            <StatCard label="İptal Oranı" value={orderAnalytics.cancellationRate.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + "%"} hint="İptal / toplam sipariş" icon={Percent} tone="danger" />
            <StatCard label="Sipariş Başına Ürün" value={orderAnalytics.averageProductsPerOrder.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} hint="Sipariş başına ortalama ürün adedi" icon={Layers} tone="info" />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Card title="Sipariş Durum Dağılımı" description="Seçilen dönemdeki siparişlerin mevcut durumları">
              {orderAnalytics.ordersByStatus.length ? (
                <div className="flex flex-col gap-4 p-5">
                  {orderAnalytics.ordersByStatus.map((item) => {
                    const percentage = orderAnalytics.totalOrders > 0 ? (item.count / orderAnalytics.totalOrders) * 100 : 0;
                    const statusLabels: Record<string, string> = { PendingPayment: "Ödeme bekliyor", Paid: "Ödendi", Processing: "Hazırlanıyor", Shipped: "Kargoda", Delivered: "Teslim edildi", Cancelled: "İptal edildi" };
                    return (
                      <div key={item.status} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-ink-soft">{statusLabels[item.status] ?? item.status}</span>
                          <span className="font-semibold tabular-nums text-ink">{formatNumber(item.count)} <span className="font-normal text-ink-muted">({percentage.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}%)</span></span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-pine-50" role="progressbar" aria-label={statusLabels[item.status] ?? item.status} aria-valuenow={Math.round(percentage)} aria-valuemin={0} aria-valuemax={100}>
                          <div className="h-full rounded-full bg-pine-600 transition-all" style={{ width: String(Math.min(100, percentage)) + "%" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <EmptyState title="Bu dönemde sipariş bulunmuyor." className="py-8" />}
            </Card>
            <Card title="En Çok Sipariş Edilen Ürünler" description="Sipariş kalemlerindeki toplam adet ve sipariş sayısı">
              {orderAnalytics.topProducts.length ? (
                <div className="divide-y divide-line">
                  {orderAnalytics.topProducts.map((item, index) => {
                    const maxQuantity = Math.max(...orderAnalytics.topProducts.map((product) => product.totalQuantity), 1);
                    const percentage = (item.totalQuantity / maxQuantity) * 100;
                    return (
                      <div key={index} className="flex flex-col gap-2 px-5 py-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-xs font-bold text-pine-700">{index + 1}</span><span className="truncate text-sm font-semibold text-ink-soft">{item.productName}</span></div>
                          <div className="shrink-0 text-right"><p className="text-sm font-bold text-ink">{formatNumber(item.totalQuantity)} adet</p><p className="text-xs text-ink-muted">{formatNumber(item.ordersCount)} sipariş</p></div>
                        </div>
                        <div className="ml-11 h-1.5 overflow-hidden rounded-full bg-pine-50"><div className="h-full rounded-full bg-sand-500" style={{ width: String(percentage) + "%" }} /></div>
                      </div>
                    );
                  })}
                </div>
              ) : <EmptyState title="Ürün sipariş verisi bulunmuyor." className="py-8" />}
            </Card>
          </div>
        </section>
      )}

      {/* Store performance */}
      {!loading && hasStorePerformance && performanceReport && (
        <section className="flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">Mağaza Performansı</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Mağazanızın seçilen dönemdeki performans göstergeleri
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="Ortalama Sipariş Tutarı"
              value={formatCurrency(performanceReport.averageOrderValue)}
              hint="Ödenen siparişlerin ortalama değeri"
              icon={TrendingUp}
              tone="info"
            />
            <StatCard
              label="Satılan Ürün Adedi"
              value={formatNumber(performanceReport.totalProductsSold)}
              hint="Toplam satılan ürün miktarı"
              icon={Package}
              tone="sand"
            />
            <StatCard
              label="Ödenen Sipariş Sayısı"
              value={formatNumber(performanceReport.paidOrdersCount)}
              hint="Ödemesi başarıyla tamamlanan siparişler"
              icon={ShoppingBag}
            />
          </div>

          <Card title="Finansal Performans Özeti">
            <div className="flex flex-col gap-4 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-ink-muted">Toplam Satış</span>
                <span className="font-semibold text-ink">
                  {formatCurrency(performanceReport.totalSales)}
                </span>
              </div>

              <div className="h-px bg-line" />

              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-ink-muted">Platform Komisyonu</span>
                <span className="font-semibold text-sand-600">
                  {formatCurrency(performanceReport.platformCommission)}
                </span>
              </div>

              <div className="h-px bg-line" />

              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-ink-muted">Satıcı Net Geliri</span>
                <span className="text-lg font-bold text-pine-700">
                  {formatCurrency(performanceReport.sellerNetAmount)}
                </span>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* Empty reports */}
      {!loading &&
        features &&
        ((hasAdvancedSales && !advancedReport) ||
          (hasStorePerformance && !performanceReport) ||
          (hasOrderAnalytics && !orderAnalytics)) &&
        !error && (
          <EmptyState
            icon={<ChartNoAxesCombined size={24} aria-hidden="true" />}
            title="Rapor verisi bulunamadı"
            description="Seçilen tarih aralığında görüntülenecek yeterli veri bulunmuyor."
          />
        )}
    </div>
  );
}