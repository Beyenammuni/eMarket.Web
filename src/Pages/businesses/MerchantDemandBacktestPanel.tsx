import { useState } from "react";
import { Activity, AlertTriangle, BarChart3, RefreshCw } from "lucide-react";
import { getMerchantDemandBacktest, type MerchantDemandBacktestResponse } from "../../api/merchant-ai.api";

const number = (value: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value || 0);
const percent = (value: number | null) => value == null ? "Hesaplanamadı" : `%${number(value)}`;

function completeUtcRange(days: number) {
  const today = new Date();
  const to = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - days);
  return { fromUtc: from.toISOString(), toUtc: to.toISOString() };
}

export default function MerchantDemandBacktestPanel({ businessId }: { businessId: string }) {
  const [days, setDays] = useState(90);
  const [result, setResult] = useState<MerchantDemandBacktestResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runBacktest() {
    setLoading(true);
    setError("");
    try {
      const range = completeUtcRange(days);
      const report = await getMerchantDemandBacktest(businessId, range.fromUtc, range.toUtc);
      setResult(report);
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(status === 402
        ? "Geçmiş talep doğrulaması için Pazora Pro talep planlama özelliği gerekir."
        : status === 403
          ? "Bu rapor için mağaza görüntüleme yetkisi gerekir."
          : "Geçmiş talep doğrulaması alınamadı. Tarih aralığını ve satış verilerini kontrol edin.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  const report = result?.report;
  const betterThanLastDay = report?.dailyWapePercent != null &&
    report.naiveBaselineDailyWapePercent != null &&
    report.dailyWapePercent < report.naiveBaselineDailyWapePercent;
  const betterThanSeasonal = report?.dailyWapePercent != null &&
    report.seasonalNaiveDailyWapePercent != null &&
    report.dailyWapePercent < report.seasonalNaiveDailyWapePercent;

  return (
    <section className="border border-[#DCE9DF] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#EDF2EE] p-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#27805A]"><BarChart3 size={17}/><span className="text-[11px] font-bold tracking-[0.16em]">GEÇMİŞ TAHMİN DOĞRULAMASI</span></div>
          <h2 className="mt-2 font-semibold text-[#173C2B]">Tahmin performansı</h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-[#82958A]">Geçmiş dönemler üzerinde kronolojik test: 7 gün eğitim, sonraki 7 gün tahmin ve 7 günlük adımlarla ilerleme. Gerçekleşen satışlarla karşılaştırılır.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="text-xs text-[#718579]">Test dönemi
            <select value={days} onChange={e => setDays(Number(e.target.value))} className="mt-1 block w-full border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#365443] outline-none focus:border-[#27805A]">
              <option value={90}>Son 90 tam gün</option>
              <option value={180}>Son 180 tam gün</option>
              <option value={365}>Son 365 tam gün</option>
            </select>
          </label>
          <button type="button" onClick={runBacktest} disabled={loading} className="inline-flex items-center justify-center gap-2 bg-[#176B45] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
            <RefreshCw size={15} className={loading ? "animate-spin" : ""}/>{loading ? "Hesaplanıyor…" : "Doğrulamayı çalıştır"}
          </button>
        </div>
      </div>

      {error && <div role="alert" className="m-5 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {!report && !loading && !error && <div className="p-7 text-center"><Activity size={24} className="mx-auto text-[#8AA092]"/><p className="mt-2 text-sm text-[#718579]">Henüz geçmiş doğrulama çalıştırılmadı.</p><p className="mt-1 text-xs text-[#91A096]">Rapor, gerçek sipariş geçmişi üzerinden hesaplanır; örnek veri kullanılmaz.</p></div>}
      {report && (
        <>
          {result?.accuracyMeasured ? (
            <>
              <div className="border-b border-[#EDF2EE] bg-[#FAFCFA] px-5 py-3 text-xs leading-5 text-[#718579]">
                Ana karşılaştırma günlük ürün-gün gözlemleri üzerinden yapılır. Pencere toplamı WAPE değeri ayrıca raporlanır; 7 günlük ufukta hareketli ortalama ile Seasonal Naive aynı toplam tahmini üretebilir.
              </div>
              <div className="grid gap-px bg-[#EDF2EE] sm:grid-cols-2 xl:grid-cols-4">
                <div className="bg-white p-5"><p className="text-xs text-[#82958A]">Günlük WAPE · 7 günlük ortalama</p><p className="mt-2 text-2xl font-semibold text-[#176B45]">{percent(report.dailyWapePercent)}</p><p className="mt-1 text-xs text-[#82958A]">Günlük MAE: {number(report.dailyMeanAbsoluteError)} adet</p></div>
                <div className="bg-white p-5"><p className="text-xs text-[#82958A]">Günlük WAPE · son gün</p><p className="mt-2 text-2xl font-semibold text-[#365443]">{percent(report.naiveBaselineDailyWapePercent)}</p><p className="mt-1 text-xs text-[#82958A]">Günlük MAE: {number(report.naiveBaselineDailyMeanAbsoluteError)} adet</p></div>
                <div className="bg-white p-5"><p className="text-xs text-[#82958A]">Günlük WAPE · Seasonal Naive</p><p className="mt-2 text-2xl font-semibold text-[#365443]">{percent(report.seasonalNaiveDailyWapePercent)}</p><p className="mt-1 text-xs text-[#82958A]">Günlük MAE: {report.seasonalNaiveDailyMeanAbsoluteError == null ? "Hesaplanamadı" : `${number(report.seasonalNaiveDailyMeanAbsoluteError)} adet`}</p></div>
                <div className="bg-white p-5"><p className="text-xs text-[#82958A]">Test kapsamı</p><p className="mt-2 text-2xl font-semibold text-[#173C2B]">{number(report.productsEvaluated)}</p><p className="text-xs text-[#82958A]">ürün · {report.evaluationWindows} dönem</p></div>
              </div>
              <div className="grid gap-px border-t border-[#EDF2EE] bg-[#EDF2EE] sm:grid-cols-2">
                <div className="bg-white p-4"><p className="text-xs text-[#82958A]">Empirical 80% interval · observed coverage</p><p className="mt-1 text-xl font-semibold text-[#365443]">{percent(report.predictionInterval80CoveragePercent)}</p><p className="mt-1 text-xs text-[#82958A]">{number(report.predictionInterval80Evaluations)} product-day evaluations</p></div>
                <div className="bg-white p-4"><p className="text-xs text-[#82958A]">Average interval width</p><p className="mt-1 text-xl font-semibold text-[#365443]">{report.predictionInterval80AverageWidthUnits == null ? "Hesaplanamadı" : `${number(report.predictionInterval80AverageWidthUnits)} adet`}</p><p className="mt-1 text-xs text-[#82958A]">Nominal central 80% residual interval</p></div>
              </div>
              <div className="border-t border-[#EDF2EE] px-5 py-3 text-xs leading-5 text-[#718579]">
                <p>{report.predictionIntervalMethod}</p>
                <p className="mt-1">Bu aralık geçmişte gözlenen satış hatalarından türetilir; stokta olmayan ürünlerdeki gizli talebi tahmin etmez ve %80 kapsama garantisi vermez.</p>
                <p className="mt-2"><span className={betterThanLastDay ? "font-semibold text-[#176B45]" : "font-semibold text-[#9A6B2C]"}>{betterThanLastDay ? "Hareketli ortalama, son gün baz çizgisinden daha düşük günlük WAPE üretti." : "Hareketli ortalama, son gün baz çizgisini geçemedi veya karşılaştırma yapılamadı."}</span></p>
                {report.seasonalNaiveBaselineAvailable && <p className="mt-1"><span className={betterThanSeasonal ? "font-semibold text-[#176B45]" : "font-semibold text-[#9A6B2C]"}>{betterThanSeasonal ? "Hareketli ortalama, Seasonal Naive baz çizgisinden daha düşük günlük WAPE üretti." : "Hareketli ortalama, Seasonal Naive baz çizgisini geçemedi veya karşılaştırma yapılamadı."}</span></p>}
                {!report.seasonalNaiveBaselineAvailable && <p className="mt-1">Seasonal Naive için yeterli eğitim haftası bulunmadığından bu baz çizgisi hesaplanmadı.</p>}
                <p className="mt-1">Pencere toplamı WAPE: model {percent(report.wapePercent)} · son gün {percent(report.naiveBaselineWapePercent)} · Seasonal Naive {percent(report.seasonalNaiveBaselineWapePercent)}. WAPE ve MAE geçmişteki hataları ölçer; gelecekteki performans garantisi değildir.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-[#FAFCFA] text-xs text-[#82958A]"><tr><th className="px-5 py-3 font-medium">Ürün</th><th className="px-4 py-3 text-right font-medium">Gerçekleşen</th><th className="px-4 py-3 text-right font-medium">Günlük MAE · model</th><th className="px-4 py-3 text-right font-medium">Günlük WAPE · model</th><th className="px-4 py-3 text-right font-medium">Son gün WAPE</th><th className="px-5 py-3 text-right font-medium">Seasonal WAPE</th></tr></thead>
                  <tbody className="divide-y divide-[#EDF2EE]">{report.products.slice(0, 20).map(item => <tr key={item.productId}><td className="px-5 py-3 font-medium text-[#365443]">{item.productName}</td><td className="px-4 py-3 text-right text-[#718579]">{number(item.actualUnits)}</td><td className="px-4 py-3 text-right text-[#718579]">{number(item.dailyMeanAbsoluteError)}</td><td className="px-4 py-3 text-right font-medium text-[#365443]">{percent(item.dailyWapePercent)}</td><td className="px-4 py-3 text-right text-[#718579]">{percent(item.naiveBaselineDailyWapePercent)}</td><td className="px-5 py-3 text-right text-[#718579]">{percent(item.seasonalNaiveDailyWapePercent)}</td></tr>)}</tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="m-5 flex gap-3 border border-[#E7D9B9] bg-[#FFFCF5] p-4 text-sm text-[#80612D]"><AlertTriangle size={18} className="mt-0.5 shrink-0"/><p>Bu aralıkta ölçülebilir ürün satış geçmişi bulunamadı. Bu nedenle doğruluk metriği yayımlanmıyor.</p></div>
          )}
          <div className="border-t border-[#EDF2EE] bg-[#FAFCFA] px-5 py-3 text-xs leading-5 text-[#718579]">
            {report.dataLimitations} Stok tükenmesi nedeniyle karşılanamayan talep bu veri kümesinde bulunmadığından testte düzeltilemez.
          </div>
        </>
      )}
    </section>
  );
}
