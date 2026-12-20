
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Wallet,
  ShoppingBag,
  Package,
  TrendingUp,
  RefreshCw,
  Store,
  LockKeyhole,
  CreditCard,
  Download,
  FileSpreadsheet,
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

import {
  getMyBusinesses,
  getSellerPlanFeatures,
} from "../../api/businesses.api";

import {
  getAdvancedSalesReport,
  getStorePerformanceReport,
  type AdvancedSalesReport,
  type StorePerformanceReport,
} from "../../api/reports.api";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 2,
  }).format(value ?? 0);

const formatNumber = (value: number) =>
  new Intl.NumberFormat("tr-TR").format(value ?? 0);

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
// Reusable UI Components
// --------------------------------------------------

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconClassName?: string;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName = "bg-emerald-50 text-emerald-700",
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
            {value}
          </h3>

          <p className="mt-2 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900">
        {title}
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        {description}
      </p>
    </div>
  );
}


function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        <ChartNoAxesCombined size={26} />
      </div>

      <h3 className="mt-4 font-semibold text-gray-900">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm text-gray-500">
        {description}
      </p>
    </div>
  );
}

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

  const [advancedReport, setAdvancedReport] =
    useState<AdvancedSalesReport | null>(null);

  const [performanceReport, setPerformanceReport] =
    useState<StorePerformanceReport | null>(null);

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
          (business) =>
            business.status.toLowerCase() === "active"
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

        const planFeatures = await getSellerPlanFeatures(businessId);

        if (cancelled) return;

        setFeatures(planFeatures);

        const { fromUtc, toUtc } = getUtcRange(fromDate, toDate);

        const [advanced, performance] = await Promise.all([
          planFeatures.reports.advancedSales
            ? getAdvancedSalesReport(businessId, fromUtc, toUtc)
            : Promise.resolve(null),

          planFeatures.reports.storePerformance
            ? getStorePerformanceReport(businessId, fromUtc, toUtc)
            : Promise.resolve(null),
        ]);

        if (cancelled) return;

        setAdvancedReport(advanced);
        setPerformanceReport(performance);
      } catch {
        if (!cancelled) {
          setError(
            "Raporlar yüklenirken bir hata oluştu. Lütfen tekrar deneyin."
          );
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

  const hasAdvancedSales =
    features?.reports.advancedSales === true;

  const hasStorePerformance =
    features?.reports.storePerformance === true;

  const hasAnyReport =
    hasAdvancedSales || hasStorePerformance;

  const selectedBusiness = businesses.find(
    (business) => business.id === businessId
  );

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

    if (performanceReport) {
      summaryData.push(
        [],
        ["Mağaza Performansı", "Değer"],
        ["Ortalama Sipariş Tutarı", performanceReport.averageOrderValue],
        ["Satılan Ürün Adedi", performanceReport.totalProductsSold]
      );
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    summarySheet["!cols"] = [
      { wch: 32 },
      { wch: 22 },
    ];

    XLSX.utils.book_append_sheet(
      workbook,
      summarySheet,
      "Finansal Özet"
    );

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
        { wch: 16 },
        { wch: 20 },
        { wch: 22 },
        { wch: 20 },
        { wch: 16 },
      ];

      XLSX.utils.book_append_sheet(
        workbook,
        dailySalesSheet,
        "Günlük Satışlar"
      );
    }

    XLSX.writeFile(
      workbook,
      `Pazora-Rapor-${fromDate}-${toDate}.xlsx`
    );
  } catch (error) {
    console.error("Excel export error:", error);
    setError("Excel raporu oluşturulurken bir hata oluştu.");
  }
};
  // ------------------------------------------------
  // Loading state
  // ------------------------------------------------

  if (businessLoading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw
            className="animate-spin text-emerald-600"
            size={28}
          />

          <p className="text-sm text-gray-500">
            Mağazalar yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  if (businesses.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Raporlar
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Mağazanızın satış ve performans raporlarını inceleyin.
          </p>
        </div>

        <EmptyState
          title="Henüz aktif mağazanız bulunmuyor"
          description="Raporları görüntüleyebilmek için aktif bir mağazanızın olması gerekiyor."
        />
      </div>
    );
  }

  const handleExportPdf = async () => {
  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    
 
   // Load Turkish-compatible Noto Sans font
const fontResponse = await fetch("/fonts/NotoSans-Regular.ttf");

if (!fontResponse.ok) {
  throw new Error("Noto Sans font could not be loaded.");
}

    const fontBuffer = await fontResponse.arrayBuffer();
    const fontBytes = new Uint8Array(fontBuffer);

    let binary = "";

    for (let i = 0; i < fontBytes.length; i += 0x8000) {
      binary += String.fromCharCode(
        ...fontBytes.subarray(i, i + 0x8000)
      );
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
    doc.text(
      `Magaza: ${selectedBusiness?.name ?? "-"}`,
      14,
      40
    );

    doc.text(
      `Rapor Tarihi: ${fromDate} - ${toDate}`,
      14,
      47
    );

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
      styles: {
        font: "NotoSans",
        fontStyle: "normal",
        fontSize: 10,
        cellPadding: 4,
      },
      headStyles: {
        font: "NotoSans",
        fontStyle: "normal",
        fillColor: [5, 150, 105],
        textColor: 255,
      },
    });

    // Daily sales
    if (advancedReport?.dailySales?.length) {
      const finalY =
        (doc as any).lastAutoTable?.finalY ?? 100;

      doc.setFont("NotoSans");
      doc.setFontSize(13);
      doc.text("Gunluk Satis Detaylari", 14, finalY + 12);

      autoTable(doc, {
        startY: finalY + 17,
        head: [[
          "Tarih",
          "Toplam Satis",
          "Komisyon",
          "Satici Net",
          "Siparis"
        ]],
        body: advancedReport.dailySales.map((item) => [
          new Date(item.date).toLocaleDateString("tr-TR"),
          formatCurrency(item.totalSales),
          formatCurrency(item.platformCommission),
          formatCurrency(item.sellerNetAmount),
          formatNumber(item.ordersCount),
        ]),
        theme: "striped",
        styles: {
          font: "NotoSans",
          fontStyle: "normal",
          fontSize: 8,
          cellPadding: 3,
        },
        headStyles: {
          font: "NotoSans",
          fontStyle: "normal",
          fillColor: [31, 41, 55],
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
      doc.text(
        `Pazora | Sayfa ${page} / ${pageCount}`,
        14,
        287
      );
    }

    doc.save(`Pazora-Rapor-${fromDate}-${toDate}.pdf`);
  } catch (error) {
    console.error("PDF export error:", error);
    setError("PDF raporu oluşturulurken bir hata oluştu.");
  }
};
  // ------------------------------------------------
  // Main UI
  // ------------------------------------------------

  return (
    <div className="pazora-workspace space-y-7 pb-10">

      {/* Header */}

   <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
  <div>
    <div className="flex items-center gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <ChartNoAxesCombined size={21} />
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Raporlar
      </h1>
    </div>

    <p className="mt-2 text-sm text-gray-500">
      Satışlarınızı, gelirlerinizi ve mağaza performansınızı analiz edin.
    </p>
  </div>

<div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
  <button
    type="button"
    onClick={handleExportPdf}
    disabled={loading || (!advancedReport && !performanceReport)}
    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 sm:w-auto text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <Download size={17} />
    PDF Olarak İndir
  </button>

  <button
    type="button"
    onClick={handleExportExcel}
    disabled={loading || (!advancedReport && !performanceReport)}
    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
    <FileSpreadsheet size={17} />
    Excel Olarak İndir
  </button>
</div> 
    </div>

      {/* Filters */}

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={18} className="text-emerald-700" />

          <h2 className="font-semibold text-gray-900">
            Rapor Filtreleri
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-500">
              MAĞAZA
            </label>

            <div className="relative">
              <Store
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm font-medium text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                {businesses.map((business) => (
                  <option key={business.id} value={business.id}>
                    {business.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-500">
              BAŞLANGIÇ TARİHİ
            </label>

            <input
              type="date"
              value={fromDate}
              max={toDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-500">
              BİTİŞ TARİHİ
            </label>

            <input
              type="date"
              value={toDate}
              min={fromDate}
              max={getDateString(new Date())}
              onChange={(e) => setToDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

        </div>
      </div>

      {/* Error */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}

      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 text-sm text-gray-500">
          <RefreshCw
            size={18}
            className="animate-spin text-emerald-600"
          />
          Raporlar hazırlanıyor...
        </div>
      )}

      {/* No PRO access */}

      {!loading && features && !hasAnyReport && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600">
              <LockKeyhole size={22} />
            </div>

            <div>
              <h3 className="font-bold text-gray-900">
                Gelişmiş Raporlar PRO Planında
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Gelişmiş satış ve mağaza performansı raporlarına erişmek için
                mağazanızın abonelik planını yükseltebilirsiniz.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Advanced sales report */}

      {!loading && hasAdvancedSales && advancedReport && (
        <>
          <section className="space-y-4">
            <SectionTitle
              title="Satış Özeti"
              description={`Satış ve ödeme sonuçları · ${selectedBusiness?.name ?? ""}`}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Toplam Satış"
                value={formatCurrency(advancedReport.totalSales)}
                description="Başarılı ödemelerin toplam tutarı"
                icon={Wallet}
              />

              <StatCard
                title="Platform Komisyonu"
                value={formatCurrency(advancedReport.platformCommission)}
                description="Platform komisyonu toplamı"
                icon={CreditCard}
                iconClassName="bg-orange-50 text-orange-600"
              />

              <StatCard
                title="Satıcı Net Geliri"
                value={formatCurrency(advancedReport.sellerNetAmount)}
                description="Komisyon sonrası satıcı geliri"
                icon={TrendingUp}
                iconClassName="bg-blue-50 text-blue-600"
              />

              <StatCard
                title="Ödenen Siparişler"
                value={formatNumber(advancedReport.paidOrdersCount)}
                description={`${formatNumber(advancedReport.successfulPaymentsCount)} başarılı ödeme kaydı`}
                icon={ShoppingBag}
                iconClassName="bg-violet-50 text-violet-600"
              />
            </div>
          </section>

          {/* Sales chart */}

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-6">
              <SectionTitle
                title="Satış Trendi"
                description="Seçilen dönemde günlük satış performansı"
              />
            </div>

            {chartData.length === 0 ? (
              <EmptyState
                title="Henüz satış verisi bulunmuyor"
                description="Seçtiğiniz tarih aralığında başarılı ödeme bulunamadı."
              />
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 12, left: 8, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="salesGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#059669"
                          stopOpacity={0.22}
                        />

                        <stop
                          offset="95%"
                          stopColor="#059669"
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="#f0f0f0"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="chartDate"
                      tick={{ fontSize: 12, fill: "#9ca3af" }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={25}
                    />

                    <YAxis
                      tickFormatter={(value) =>
                        new Intl.NumberFormat("tr-TR", {
                          notation: "compact",
                          maximumFractionDigits: 1,
                        }).format(value)
                      }
                      tick={{ fontSize: 12, fill: "#9ca3af" }}
                      axisLine={false}
                      tickLine={false}
                      width={65}
                    />

                    <Tooltip
                      formatter={(value) => [
                        formatCurrency(Number(value)),
                        "Satış",
                      ]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e5e7eb",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="totalSales"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#salesGradient)"
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </>
      )}

      {/* Store performance */}

      {!loading && hasStorePerformance && performanceReport && (
        <section className="space-y-4">
          <SectionTitle
            title="Mağaza Performansı"
            description="Mağazanızın seçilen dönemdeki performans göstergeleri"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Ortalama Sipariş Tutarı"
              value={formatCurrency(performanceReport.averageOrderValue)}
              description="Ödenen siparişlerin ortalama değeri"
              icon={TrendingUp}
              iconClassName="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="Satılan Ürün Adedi"
              value={formatNumber(performanceReport.totalProductsSold)}
              description="Toplam satılan ürün miktarı"
              icon={Package}
              iconClassName="bg-violet-50 text-violet-600"
            />

            <StatCard
              title="Ödenen Sipariş Sayısı"
              value={formatNumber(performanceReport.paidOrdersCount)}
              description="Ödemesi başarıyla tamamlanan siparişler"
              icon={ShoppingBag}
            />
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-gray-900">
              Finansal Performans Özeti
            </h3>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-gray-500">
                  Toplam Satış
                </span>

                <span className="font-semibold text-gray-900">
                  {formatCurrency(performanceReport.totalSales)}
                </span>
              </div>

              <div className="h-px bg-gray-100" />

              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-gray-500">
                  Platform Komisyonu
                </span>

                <span className="font-semibold text-orange-600">
                  {formatCurrency(performanceReport.platformCommission)}
                </span>
              </div>

              <div className="h-px bg-gray-100" />

              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-gray-500">
                  Satıcı Net Geliri
                </span>

                <span className="text-lg font-bold text-emerald-700">
                  {formatCurrency(performanceReport.sellerNetAmount)}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Empty reports */}

      {!loading &&
        features &&
        ((hasAdvancedSales && !advancedReport) ||
          (hasStorePerformance && !performanceReport)) &&
        !error && (
          <EmptyState
            title="Rapor verisi bulunamadı"
            description="Seçilen tarih aralığında görüntülenecek yeterli veri bulunmuyor."
          />
        )}
    </div>
  );
}
