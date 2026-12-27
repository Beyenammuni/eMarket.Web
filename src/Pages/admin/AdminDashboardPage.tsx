import {
  Boxes,
  CreditCard,
  ShoppingBag,
  Store,
  Users,
  Clock3,
  ShieldCheck,
  ChartNoAxesCombined,
  AlertCircle,
  CheckCircle2,
  Truck,
  Percent,
  Info,
  UserCheck,
  Plus,
  Upload,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAdminDashboard,
  getSellerPlans,
  createSellerPlan,
  getSellerPlanSubscriptions,
  getSellerPlanPayments,
  updateSellerPlan,
  type SellerPlan,
  type SellerPlanSubscription,
  type SellerPlanPayment,
  type AdminDashboardResponse,
  getPlatformRevenueSummary,
  type PlatformRevenueSummary,
  getB2BRefundManagement,
  createB2BPurchaseOrderRefund,
  type B2BRefundManagementResponse,
  type B2BRefundablePayment,
  getB2CRefundManagement,
  createB2CPaymentRefund,
  type B2CRefundManagementResponse,
  type B2CRefundableItem,
  getSellerPlanRefunds,
  createSellerPlanRefund,
  type SellerPlanRefundHistoryItem,
  getIyzicoSettlementBatches,
  importIyzicoSettlementFile,
  confirmIyzicoBankSettlementMatch,
  type IyzicoSettlementBatchSummary,
  getIyzicoSettlementBatch,
  type IyzicoSettlementBatchDetail,
  getB2BCommissionPolicy,
  updateB2BCommissionPolicy,
  type B2BCommissionPolicy,
} from "../../api/admin-dashboard.api";
import AdminPlatformMetrics, { type DashboardStat } from "../../components/admin/AdminPlatformMetrics";
import SellerPlanEditorModal from "../../components/admin/SellerPlanEditorModal";
import SellerPlanCard from "../../components/admin/SellerPlanCard";
import SellerPlanCreateModal, { type SellerPlanCreateFormValues } from "../../components/admin/SellerPlanCreateModal";
import AdminPendingBusinessesPanel from "../../components/admin/AdminPendingBusinessesPanel";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { Banner, LoadingState } from "../../shared/ui/States";
import { formatCount } from "../../shared/lib/format";

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] =
    useState<AdminDashboardResponse | null>(null);
    const [sellerPlans, setSellerPlans] = useState<SellerPlan[]>([]);
    const [editingSellerPlan, setEditingSellerPlan] =
  useState<SellerPlan | null>(null);
const [showCreateSellerPlan, setShowCreateSellerPlan] = useState(false);
const [creatingSellerPlan, setCreatingSellerPlan] = useState(false);
const [createSellerPlanError, setCreateSellerPlanError] = useState<string | null>(null);
const [newSellerPlanForm, setNewSellerPlanForm] = useState<SellerPlanCreateFormValues>({ code: "", name: "", price: 0, durationDays: 0, currency: "TRY" });

const [sellerPlanForm, setSellerPlanForm] = useState({
  name: "",
  price: 0,
  durationDays: 0,
  isActive: true,
});
const [savingSellerPlan, setSavingSellerPlan] = useState(false);
const [sellerSubscriptions, setSellerSubscriptions] =
  useState<SellerPlanSubscription[]>([]);
const [sellerPayments, setSellerPayments] =
  useState<SellerPlanPayment[]>([]);
const [sellerPlansLoading, setSellerPlansLoading] = useState(true);
const [sellerPlansError, setSellerPlansError] = useState<string | null>(null);
const [platformRevenue, setPlatformRevenue] = useState<PlatformRevenueSummary | null>(null);
const [platformRevenueLoading, setPlatformRevenueLoading] = useState(true);
const [platformRevenueError, setPlatformRevenueError] = useState<string | null>(null);
const [b2bRefundManagement, setB2bRefundManagement] = useState<B2BRefundManagementResponse | null>(null);
const [b2bRefundLoading, setB2bRefundLoading] = useState(true);
const [b2bRefundError, setB2bRefundError] = useState<string | null>(null);
const [b2bRefundNotice, setB2bRefundNotice] = useState<string | null>(null);
const [refundAmounts, setRefundAmounts] = useState<Record<string, string>>({});
const [refundRequestKeys, setRefundRequestKeys] = useState<Record<string, string>>({});
const [refundBusyId, setRefundBusyId] = useState<string | null>(null);
const [b2cRefundManagement, setB2cRefundManagement] = useState<B2CRefundManagementResponse | null>(null);
const [b2cRefundLoading, setB2cRefundLoading] = useState(true);
const [b2cRefundError, setB2cRefundError] = useState<string | null>(null);
const [b2cRefundNotice, setB2cRefundNotice] = useState<string | null>(null);
const [b2cRefundAmounts, setB2cRefundAmounts] = useState<Record<string, string>>({});
const [b2cRefundRequestKeys, setB2cRefundRequestKeys] = useState<Record<string, string>>({});
const [b2cRefundBusyId, setB2cRefundBusyId] = useState<string | null>(null);
const [sellerPlanRefunds, setSellerPlanRefunds] = useState<SellerPlanRefundHistoryItem[]>([]);
const [sellerPlanRefundLoading, setSellerPlanRefundLoading] = useState(true);
const [sellerPlanRefundError, setSellerPlanRefundError] = useState<string | null>(null);
const [sellerPlanRefundNotice, setSellerPlanRefundNotice] = useState<string | null>(null);
const [sellerPlanRefundKeys, setSellerPlanRefundKeys] = useState<Record<string, string>>({});
const [sellerPlanRefundBusyId, setSellerPlanRefundBusyId] = useState<string | null>(null);
const [settlementBatches, setSettlementBatches] = useState<IyzicoSettlementBatchSummary[]>([]);
const [settlementLoading, setSettlementLoading] = useState(true);
const [settlementError, setSettlementError] = useState<string | null>(null);
const [settlementNotice, setSettlementNotice] = useState<string | null>(null);
const [settlementFile, setSettlementFile] = useState<File | null>(null);
const [settlementImporting, setSettlementImporting] = useState(false);
const [bankMatchInputs, setBankMatchInputs] = useState<Record<string, { reference: string; amount: string; currency: string; date: string }>>({});
const [bankMatchBusyId, setBankMatchBusyId] = useState<string | null>(null);
const [expandedSettlementBatchId, setExpandedSettlementBatchId] = useState<string | null>(null);
const [settlementDetails, setSettlementDetails] = useState<Record<string, IyzicoSettlementBatchDetail>>({});
const [settlementDetailLoadingId, setSettlementDetailLoadingId] = useState<string | null>(null);
const [b2bCommissionPolicy, setB2bCommissionPolicy] = useState<B2BCommissionPolicy | null>(null);
const [b2bCommissionRate, setB2bCommissionRate] = useState("0");
const [b2bCommissionLoading, setB2bCommissionLoading] = useState(true);
const [b2bCommissionSaving, setB2bCommissionSaving] = useState(false);
const [b2bCommissionError, setB2bCommissionError] = useState<string | null>(null);
const [b2bCommissionNotice, setB2bCommissionNotice] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError(null);

        const data = await getAdminDashboard(30);

        if (!cancelled) {
          setDashboard(data);
        }
      } catch {
        if (!cancelled) {
          setError("Yönetim verileri yüklenemedi.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);
useEffect(() => {
  let cancelled = false;

  async function loadSellerPlanData() {
    try {
      setSellerPlansLoading(true);
      setSellerPlansError(null);

      const [plans, subscriptions, payments] = await Promise.all([
        getSellerPlans(),
        getSellerPlanSubscriptions(),
        getSellerPlanPayments(),
      ]);

      if (!cancelled) {
        setSellerPlans(plans);
        setSellerSubscriptions(subscriptions);
        setSellerPayments(payments);
      }
    } catch {
      if (!cancelled) {
        setSellerPlansError("Pazora Pro verileri yüklenemedi.");
      }
    } finally {
      if (!cancelled) {
        setSellerPlansLoading(false);
      }
    }
  }

  void loadSellerPlanData();

  return () => {
    cancelled = true;
  };
}, []);


useEffect(() => {
  let cancelled = false;
  async function loadB2BCommissionPolicy() {
    try {
      setB2bCommissionLoading(true);
      setB2bCommissionError(null);
      const policy = await getB2BCommissionPolicy();
      if (!cancelled) {
        setB2bCommissionPolicy(policy);
        if (policy) setB2bCommissionRate(String(policy.rate));
      }
    } catch {
      if (!cancelled) setB2bCommissionError("B2B komisyon politikası yüklenemedi. Yönetici erişiminizi ve API bağlantısını kontrol edin.");
    } finally {
      if (!cancelled) setB2bCommissionLoading(false);
    }
  }
  void loadB2BCommissionPolicy();
  return () => { cancelled = true; };
}, []);

useEffect(() => {
  let cancelled = false;
  async function loadPlatformRevenue() {
    try {
      setPlatformRevenueLoading(true);
      setPlatformRevenueError(null);
      const to = new Date();
      const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
      const summary = await getPlatformRevenueSummary(from.toISOString(), to.toISOString());
      if (!cancelled) setPlatformRevenue(summary);
    } catch {
      if (!cancelled) setPlatformRevenueError("Gelir defteri özeti yüklenemedi.");
    } finally {
      if (!cancelled) setPlatformRevenueLoading(false);
    }
  }
  void loadPlatformRevenue();
  return () => { cancelled = true; };
}, []);

useEffect(() => {
  let cancelled = false;
  async function loadB2CRefundManagement() {
    try {
      setB2cRefundLoading(true);
      setB2cRefundError(null);
      const data = await getB2CRefundManagement(50);
      if (!cancelled) setB2cRefundManagement(data);
    } catch {
      if (!cancelled) setB2cRefundError("B2C iade kayıtları yüklenemedi.");
    } finally {
      if (!cancelled) setB2cRefundLoading(false);
    }
  }
  void loadB2CRefundManagement();
  return () => { cancelled = true; };
}, []);

useEffect(() => {
  let cancelled = false;
  async function loadSettlementBatches() {
    try {
      setSettlementLoading(true);
      setSettlementError(null);
      const data = await getIyzicoSettlementBatches(50);
      if (!cancelled) setSettlementBatches(data);
    } catch {
      if (!cancelled) setSettlementError("iyzico mutabakat kayıtları yüklenemedi.");
    } finally {
      if (!cancelled) setSettlementLoading(false);
    }
  }
  void loadSettlementBatches();
  return () => { cancelled = true; };
}, []);

useEffect(() => {
  let cancelled = false;
  async function loadSellerPlanRefunds() {
    try {
      setSellerPlanRefundLoading(true);
      setSellerPlanRefundError(null);
      const data = await getSellerPlanRefunds();
      if (!cancelled) setSellerPlanRefunds(data);
    } catch {
      if (!cancelled) setSellerPlanRefundError("Pazora Pro iade kayıtları yüklenemedi.");
    } finally {
      if (!cancelled) setSellerPlanRefundLoading(false);
    }
  }
  void loadSellerPlanRefunds();
  return () => { cancelled = true; };
}, []);

useEffect(() => {
  let cancelled = false;
  async function loadB2BRefundManagement() {
    try {
      setB2bRefundLoading(true);
      setB2bRefundError(null);
      const data = await getB2BRefundManagement(50);
      if (!cancelled) setB2bRefundManagement(data);
    } catch {
      if (!cancelled) setB2bRefundError("B2B iade kayıtları yüklenemedi.");
    } finally {
      if (!cancelled) setB2bRefundLoading(false);
    }
  }
  void loadB2BRefundManagement();
  return () => { cancelled = true; };
}, []);

  const formatCurrency = (amount: number) =>
    amount.toLocaleString("tr-TR", {
      style: "currency",
      currency: "TRY",
      maximumFractionDigits: 2,
    });

  const stats: DashboardStat[] = [
    {
      title: "Toplam Satış",
      value: formatCurrency(dashboard?.totalRevenue ?? 0),
      change: `Bugünkü satış: ${formatCurrency(
        dashboard?.revenueToday ?? 0
      )}`,
      icon: CreditCard,
    },
    {
      title: "Toplam Sipariş",
      value: formatCount(dashboard?.totalOrders ?? 0),
      change: `Bugünkü sipariş: ${dashboard?.ordersToday ?? 0}`,
      icon: ShoppingBag,
    },
    {
      title: "Aktif Mağazalar",
      value: formatCount(dashboard?.activeBusinesses ?? 0),
      change: `Toplam mağaza: ${dashboard?.totalBusinesses ?? 0}`,
      icon: Store,
    },
    {
      title: "Toplam Kullanıcı",
      value: formatCount(dashboard?.totalUsers ?? 0),
      change: `Aktif kullanıcı: ${dashboard?.activeUsers ?? 0}`,
      icon: Users,
    },
  ];

 const formatSellerCurrency = (amount: number, currency: string) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);

const formatSellerDate = (date: string) => {
  if (!date || new Date(date).getFullYear() <= 1) return "—";

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const getSellerSubscriptionStatus = (status: string) => {
  const statuses: Record<string, string> = {
    Active: "Aktif",
    Pending: "Ödeme bekliyor",
    Failed: "Başarısız",
    Cancelled: "İptal edildi",
    Expired: "Süresi doldu",
  };

  return statuses[status] ?? status;
};

const getSellerPaymentStatus = (status: string) => {
  const statuses: Record<string, string> = {
    Paid: "Başarılı",
    Pending: "Bekliyor",
    Failed: "Başarısız",
    Cancelled: "İptal edildi",
    Refunded: "İade edildi",
  };

  return statuses[status] ?? status;
};
const handleEditSellerPlan = (plan: SellerPlan) => {
  setEditingSellerPlan(plan);

  setSellerPlanForm({
    name: plan.name,
    price: plan.price,
    durationDays: plan.durationDays,
    isActive: plan.isActive,
  });
};

const handleCreateB2BRefund = async (payment: B2BRefundablePayment) => {
  const amount = Number(refundAmounts[payment.purchaseOrderId] ?? payment.refundableAmount.toFixed(2));
  if (!Number.isFinite(amount) || amount <= 0 || amount > payment.refundableAmount ||
      amount !== Math.round(amount * 100) / 100) {
    setB2bRefundError("İade tutarı kalan iade edilebilir bakiyeyi aşmamalı ve iki ondalık basamaklı olmalıdır.");
    return;
  }

  if (!window.confirm(`${payment.purchaseOrderId} numaralı B2B sipariş için ${formatSellerCurrency(amount, payment.currency)} iade edilsin mi?`)) {
    return;
  }

  const requestKey = `${payment.purchaseOrderId}:${amount.toFixed(2)}`;
  const idempotencyKey = refundRequestKeys[requestKey] ?? crypto.randomUUID();
  setRefundRequestKeys((current) => ({ ...current, [requestKey]: idempotencyKey }));
  setRefundBusyId(payment.purchaseOrderId);
  setB2bRefundError(null);
  setB2bRefundNotice(null);

  try {
    const result = await createB2BPurchaseOrderRefund(
      payment.purchaseOrderId,
      amount,
      idempotencyKey
    );
    setB2bRefundNotice(
      result.status === "Succeeded"
        ? "İade iyzico tarafından onaylandı ve finansal deftere işlendi."
        : "İade isteği beklemede. Aynı isteği tekrarlamayın; durum mutabakatla netleştirilecek."
    );
    const refreshed = await getB2BRefundManagement(50);
    setB2bRefundManagement(refreshed);
    if (result.status === "Succeeded") {
      setRefundRequestKeys((current) => {
        const next = { ...current };
        delete next[requestKey];
        return next;
      });
      setRefundAmounts((current) => {
        const next = { ...current };
        delete next[payment.purchaseOrderId];
        return next;
      });
    }
  } catch (error: any) {
    if (error.response?.status === 502) {
      setRefundRequestKeys((current) => {
        const next = { ...current };
        delete next[requestKey];
        return next;
      });
      setB2bRefundError("iyzico iade isteğini başarısız olarak yanıtladı. Yeni bir deneme başlatabilirsiniz.");
    } else {
      setB2bRefundError("İade sonucu doğrulanamadı. Aynı tutar için tekrar denerseniz aynı istek anahtarı kullanılacaktır.");
    }
  } finally {
    setRefundBusyId(null);
  }
};

const handleCreateB2CRefund = async (item: B2CRefundableItem) => {
  const amount = Number(b2cRefundAmounts[item.providerTransactionId] ?? item.refundableAmount.toFixed(2));
  if (!Number.isFinite(amount) || amount <= 0 || amount > item.refundableAmount ||
      amount !== Math.round(amount * 100) / 100) {
    setB2cRefundError("İade tutarı ürünün kalan iade edilebilir bakiyesini aşmamalı ve iki ondalık basamaklı olmalıdır.");
    return;
  }

  if (!window.confirm(`Sipariş ${item.orderId} içindeki ${item.itemId} ürünü için ${formatSellerCurrency(amount, item.currency)} iade edilsin mi?`)) {
    return;
  }

  const requestKey = `${item.paymentId}:${item.providerTransactionId}:${amount.toFixed(2)}`;
  const idempotencyKey = b2cRefundRequestKeys[requestKey] ?? crypto.randomUUID();
  setB2cRefundRequestKeys((current) => ({ ...current, [requestKey]: idempotencyKey }));
  setB2cRefundBusyId(item.providerTransactionId);
  setB2cRefundError(null);
  setB2cRefundNotice(null);

  try {
    const result = await createB2CPaymentRefund(
      item.paymentId,
      item.providerTransactionId,
      amount,
      idempotencyKey
    );
    setB2cRefundNotice(
      result.status === "Succeeded"
        ? "B2C ürün iadesi iyzico tarafından onaylandı ve komisyon ters kaydı oluşturuldu."
        : "B2C iade isteği beklemede. Aynı istek anahtarını değiştirmeyin; sonuç mutabakatla netleştirilecek."
    );
    const refreshed = await getB2CRefundManagement(50);
    setB2cRefundManagement(refreshed);
    if (result.status === "Succeeded") {
      setB2cRefundRequestKeys((current) => {
        const next = { ...current };
        delete next[requestKey];
        return next;
      });
      setB2cRefundAmounts((current) => {
        const next = { ...current };
        delete next[item.providerTransactionId];
        return next;
      });
    }
  } catch (error: any) {
    if (error.response?.status === 502) {
      setB2cRefundRequestKeys((current) => {
        const next = { ...current };
        delete next[requestKey];
        return next;
      });
      setB2cRefundError("iyzico ürün iadesini başarısız olarak yanıtladı. Yeni bir deneme başlatabilirsiniz.");
    } else {
      setB2cRefundError("İade sonucu doğrulanamadı. Tekrar denerseniz aynı istek anahtarı kullanılacaktır.");
    }
  } finally {
    setB2cRefundBusyId(null);
  }
};

const handleCreateSellerPlanRefund = async (payment: SellerPlanPayment) => {
  if (payment.status.toLowerCase() !== "paid") return;
  if (!window.confirm(
    `${payment.businessName} mağazasının ${formatSellerCurrency(payment.amount, payment.currency)} tutarındaki Pazora Pro ödemesinin tamamı iade edilecek ve ilgili Pro erişimi sona erecek. Devam edilsin mi?`
  )) return;

  const idempotencyKey = sellerPlanRefundKeys[payment.id] ?? crypto.randomUUID();
  setSellerPlanRefundKeys((current) => ({ ...current, [payment.id]: idempotencyKey }));
  setSellerPlanRefundBusyId(payment.id);
  setSellerPlanRefundError(null);
  setSellerPlanRefundNotice(null);

  try {
    const result = await createSellerPlanRefund(payment.id, idempotencyKey);
    setSellerPlanRefundNotice(
      result.status === "Succeeded"
        ? "Pazora Pro ödemesi iade edildi, abonelik erişimi sonlandırıldı ve gelir defterine ters kayıt eklendi."
        : "Pazora Pro iadesi beklemede. Aynı ödeme için yeni bir istek oluşturmayın; önce mutabakat yapılmalıdır."
    );
    const [refunds, payments] = await Promise.all([
      getSellerPlanRefunds(),
      getSellerPlanPayments(),
    ]);
    setSellerPlanRefunds(refunds);
    setSellerPayments(payments);
    if (result.status === "Succeeded") {
      setSellerPlanRefundKeys((current) => {
        const next = { ...current };
        delete next[payment.id];
        return next;
      });
    }
  } catch (error: any) {
    if (error.response?.status === 502) {
      setSellerPlanRefundKeys((current) => {
        const next = { ...current };
        delete next[payment.id];
        return next;
      });
      setSellerPlanRefundError("iyzico Pazora Pro iadesini başarısız olarak yanıtladı. Yeni bir deneme başlatabilirsiniz.");
    } else {
      setSellerPlanRefundError("Pazora Pro iadesinin sonucu doğrulanamadı. Tekrar denerseniz aynı istek anahtarı kullanılacaktır.");
    }
  } finally {
    setSellerPlanRefundBusyId(null);
  }
};

const handleImportSettlementFile = async () => {
  if (!settlementFile || settlementImporting) return;
  setSettlementImporting(true);
  setSettlementError(null);
  setSettlementNotice(null);
  try {
    const result = await importIyzicoSettlementFile(settlementFile);
    setSettlementNotice(
      result.duplicate
        ? "Bu iyzico dosyası daha önce içe aktarılmış; yinelenen kayıt oluşturulmadı."
        : `Mutabakat dosyası alındı: ${result.batch.matchedCount}/${result.batch.rowCount} satır eşleşti. Banka ekstresi onayı hâlâ gereklidir.`
    );
    setSettlementFile(null);
    const refreshed = await getIyzicoSettlementBatches(50);
    setSettlementBatches(refreshed);
  } catch (error: any) {
    setSettlementError(error.response?.data?.error ?? "iyzico mutabakat dosyası içe aktarılamadı.");
  } finally {
    setSettlementImporting(false);
  }
};

const handleConfirmBankMatch = async (batch: IyzicoSettlementBatchSummary) => {
  const input = bankMatchInputs[batch.id] ?? {
    reference: batch.bankReferenceCode ?? "",
    amount: String(batch.totalMerchantPayoutAmount ?? batch.netAmount ?? ""),
    currency: batch.currency,
    date: new Date().toISOString().slice(0, 10),
  };
  const amount = Number(input.amount);
  if (!input.reference.trim() || !Number.isFinite(amount) || amount < 0 ||
      !input.currency.trim() || input.currency.trim().length !== 3 || !input.date) {
    setSettlementError("Banka referansı, tutar, para birimi ve ekstre tarihi gereklidir.");
    return;
  }
  if (!window.confirm("Bu bilgilerin banka ekstresindeki gerçek kayıtla karşılaştırıldığını onaylıyor musunuz?")) {
    return;
  }

  setBankMatchBusyId(batch.id);
  setSettlementError(null);
  setSettlementNotice(null);
  try {
    const updated = await confirmIyzicoBankSettlementMatch(batch.id, {
      bankReferenceCode: input.reference.trim(),
      amount,
      currency: input.currency.trim().toUpperCase(),
      statementDateUtc: new Date(`${input.date}T00:00:00.000Z`).toISOString(),
    });
    setSettlementBatches((current) => current.map((item) => item.id === updated.id ? updated : item));
    setSettlementNotice(
      updated.bankReconciliationStatus === "Matched"
        ? "Banka ekstresi ile iyzico ödeme referansı, para birimi ve tutar eşleşti."
        : "Banka ekstresi bilgileri kaydedildi ancak iyzico mutabakat özetiyle uyuşmuyor; kayıt inceleme gerektiriyor."
    );
  } catch (error: any) {
    setSettlementError(error.response?.data?.error ?? "Banka mutabakatı kaydedilemedi.");
  } finally {
    setBankMatchBusyId(null);
  }
};

const handleToggleSettlementDetails = async (batchId: string) => {
  if (expandedSettlementBatchId === batchId) {
    setExpandedSettlementBatchId(null);
    return;
  }
  setExpandedSettlementBatchId(batchId);
  if (settlementDetails[batchId]) return;

  setSettlementDetailLoadingId(batchId);
  try {
    const detail = await getIyzicoSettlementBatch(batchId);
    setSettlementDetails((current) => ({ ...current, [batchId]: detail }));
  } catch {
    setSettlementError("Mutabakat satırlarının ayrıntıları yüklenemedi.");
  } finally {
    setSettlementDetailLoadingId(null);
  }
};


const handleCreateSellerPlan = async () => {
  if (creatingSellerPlan) return;
  const request = {
    code: newSellerPlanForm.code.trim().toUpperCase(),
    name: newSellerPlanForm.name.trim(),
    price: newSellerPlanForm.price,
    durationDays: newSellerPlanForm.durationDays,
    currency: newSellerPlanForm.currency.trim().toUpperCase(),
  };

  if (
    !request.code ||
    !/^[A-Z0-9_-]+$/.test(request.code) ||
    !request.name ||
    !Number.isFinite(request.price) ||
    request.price < 0 ||
    !Number.isInteger(request.durationDays) ||
    request.durationDays < 0 ||
    !/^[A-Z]{3}$/.test(request.currency)
  ) {
    setCreateSellerPlanError("Plan kodu, adı, fiyatı, süresi veya para birimi geçersiz.");
    return;
  }

  setCreatingSellerPlan(true);
  setCreateSellerPlanError(null);
  try {
    await createSellerPlan(request);
    const updatedPlans = await getSellerPlans();
    setSellerPlans(updatedPlans);
    setShowCreateSellerPlan(false);
    setNewSellerPlanForm({ code: "", name: "", price: 0, durationDays: 0, currency: "TRY" });
  } catch (error: any) {
    setCreateSellerPlanError(
      error.response?.data?.message ?? "Yeni abonelik planı oluşturulamadı. Plan kodunun daha önce kullanılmadığını kontrol edin."
    );
  } finally {
    setCreatingSellerPlan(false);
  }
};

const handleSaveSellerPlan = async () => {
  if (!editingSellerPlan || savingSellerPlan) return;

  const normalizedName = sellerPlanForm.name.trim();
  if (
    !normalizedName ||
    !Number.isFinite(sellerPlanForm.price) ||
    sellerPlanForm.price < 0 ||
    !Number.isInteger(sellerPlanForm.durationDays) ||
    sellerPlanForm.durationDays < 0
  ) {
    setSellerPlansError("Plan adı zorunludur; fiyat geçerli ve negatif olmayan bir sayı, abonelik süresi ise negatif olmayan tam gün olmalıdır.");
    return;
  }

  setSavingSellerPlan(true);
  setSellerPlansError(null);

  try {
    await updateSellerPlan({
      id: editingSellerPlan.id,
      ...sellerPlanForm,
      name: normalizedName,
    });

    const updatedPlans = await getSellerPlans();
    setSellerPlans(updatedPlans);
    setEditingSellerPlan(null);
  } catch {
    setSellerPlansError("Plan güncellenirken bir hata oluştu.");
  } finally {
    setSavingSellerPlan(false);
  }
};

const handleSaveB2BCommissionPolicy = async () => {
  const rate = Number(b2bCommissionRate);
  if (!b2bCommissionRate.trim() || !Number.isFinite(rate) || rate < 0 || rate > 100) {
    setB2bCommissionError("Komisyon oranı 0 ile 100 arasında geçerli bir sayı olmalıdır.");
    return;
  }
  setB2bCommissionSaving(true);
  setB2bCommissionError(null);
  setB2bCommissionNotice(null);
  try {
    const updated = await updateB2BCommissionPolicy(rate);
    setB2bCommissionPolicy(updated);
    setB2bCommissionRate(String(updated.rate));
    setB2bCommissionNotice("B2B komisyon politikası başarıyla güncellendi. Yeni oran yeni siparişlerde uygulanacaktır.");
  } catch {
    setB2bCommissionError("Komisyon politikası kaydedilemedi. Değişikliğin uygulanıp uygulanmadığını kontrol etmeden isteği tekrar göndermeyin.");
  } finally {
    setB2bCommissionSaving(false);
  }
};

return (
  <div className="flex min-w-0 flex-col gap-6">
    <PageHeader
      eyebrow="Super Admin"
      title="Platform ve abonelik yönetimi"
      description="Pazora platformunu ve mağaza aboneliklerini yönetin."
      actions={
        <>
          <span className="hidden items-center gap-2 rounded-[10px] border border-pine-200 bg-pine-50 px-3 py-2 text-sm font-medium text-pine-700 sm:inline-flex">
            <ShieldCheck size={16} aria-hidden="true" />
            Yetkili Yönetici
          </span>
          <Button variant="secondary" icon={<CreditCard size={16} />} asChild?={undefined}>
            <Link to="/admin/marketplace-approvals">Marketplace onay mutabakatı</Link>
          </Button>
        </>
      }
    />

    {/* Platform overview banner */}
    <section className="rounded-[20px] border border-pine-200 bg-gradient-to-br from-pine-50 to-paper px-6 py-6 sm:px-8">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-pine-200 bg-paper px-3 py-1 text-xs font-semibold tracking-wide text-pine-700">
            <ShieldCheck size={13} aria-hidden="true" />
            Pazora · Super Admin
          </div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Platform yönetimi, tek merkezde.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
            Mağazaları, abonelikleri ve platform performansını tek bir yönetim alanından kontrol edin.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start rounded-[12px] border border-line bg-paper p-4 shadow-soft lg:self-auto">
          <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
            <ChartNoAxesCombined size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Platform Genel Bakış</p>
            <p className="mt-0.5 text-xs text-ink-muted">Mevcut yönetim verileri</p>
          </div>
        </div>
      </div>
    </section>

    <AdminPendingBusinessesPanel />

    {/* B2B commission policy */}
    <Card
      title={
        <span className="flex items-center gap-2">
          <Percent size={18} className="text-pine-700" aria-hidden="true" />
          B2B tedarik komisyonu
        </span>
      }
      description="Tedarikçi ve mağaza arasındaki B2B siparişlerde uygulanacak platform komisyon oranını yönetin. Yeni oran yalnızca bundan sonra oluşturulan siparişlerin komisyon anlık görüntüsünü etkiler."
      scale="panel"
      actions={b2bCommissionPolicy ? (
        <span className="rounded-full bg-pine-50 px-3 py-1.5 text-xs font-semibold text-pine-700">Aktif politika</span>
      ) : undefined}
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        {b2bCommissionLoading ? (
          <LoadingState label="Komisyon politikası yükleniyor…" />
        ) : b2bCommissionError && !b2bCommissionPolicy ? (
          <Banner tone="danger">{b2bCommissionError}</Banner>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
              <div className="rounded-[12px] border border-line bg-mist p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Mevcut oran</p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-ink">
                  {b2bCommissionPolicy ? `%${b2bCommissionPolicy.rate.toLocaleString("tr-TR")}` : "Henüz ayarlanmadı"}
                </p>
                {b2bCommissionPolicy && (
                  <p className="mt-2 text-xs text-ink-muted">Geçerlilik: {formatSellerDate(b2bCommissionPolicy.effectiveFromUtc)}</p>
                )}
              </div>
              <div className="flex flex-col gap-3">
                <Input
                  id="b2b-commission-rate"
                  label="Yeni komisyon oranı (%)"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  inputMode="decimal"
                  value={b2bCommissionRate}
                  onChange={(event) => setB2bCommissionRate(event.target.value)}
                  placeholder="Örn. 5"
                  hint="0 ile 100 arasında değer girin. Değişiklik yeni bir politika oluşturur ve önceki aktif politikayı pasifleştirir."
                />
                <div>
                  <Button
                    type="button"
                    loading={b2bCommissionSaving}
                    disabled={b2bCommissionSaving || b2bCommissionRate.trim() === "" || !Number.isFinite(Number(b2bCommissionRate)) || Number(b2bCommissionRate) < 0 || Number(b2bCommissionRate) > 100}
                    onClick={() => void handleSaveB2BCommissionPolicy()}
                  >
                    {b2bCommissionSaving ? "Kaydediliyor…" : "Oranı güncelle"}
                  </Button>
                </div>
              </div>
            </div>
            {b2bCommissionNotice && <Banner tone="ok">{b2bCommissionNotice}</Banner>}
            {b2bCommissionError && <Banner tone="danger">{b2bCommissionError}</Banner>}
          </>
        )}
      </div>
    </Card>

    {/* Unified platform revenue ledger */}
    <Card
      title={
        <span className="flex items-center gap-2">
          <ChartNoAxesCombined size={18} className="text-pine-700" aria-hidden="true" />
          Pazora gelir defteri
        </span>
      }
      description="Son 30 günün doğrulanmış platform gelirleri. Tutarlar para birimine göre ayrı gösterilir."
      scale="panel"
      actions={
        <span className="text-xs text-ink-muted">
          {platformRevenue ? `${formatCount(platformRevenue.entryCount)} finansal kayıt` : ""}
        </span>
      }
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        {platformRevenueLoading ? (
          <LoadingState label="Gelir kayıtları yükleniyor…" />
        ) : platformRevenueError ? (
          <Banner tone="danger">{platformRevenueError}</Banner>
        ) : !platformRevenue || platformRevenue.byCurrency.length === 0 ? (
          <p className="py-4 text-sm text-ink-muted">
            Bu dönemde gelir defterine kaydedilmiş doğrulanmış gelir bulunmuyor.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {platformRevenue.byCurrency.map((item) => (
                <div key={item.currency} className="rounded-[12px] border border-line bg-mist p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Net platform geliri · {item.currency}
                  </p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-ink">
                    {formatSellerCurrency(item.netRevenue, item.currency)}
                  </p>
                  <div className="mt-3 flex flex-col gap-1 text-xs text-ink-muted">
                    <p>Brüt platform geliri: {formatSellerCurrency(item.recognizedRevenue, item.currency)}</p>
                    <p>İade/ters kayıt: {formatSellerCurrency(item.reversedRevenue, item.currency)}</p>
                    <p>İşlem hacmi: {formatSellerCurrency(item.grossTransactionValue, item.currency)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="rounded-l-[10px] px-3 py-3 font-semibold">Gelir kaynağı</th>
                    <th className="px-3 py-3 font-semibold">Para birimi</th>
                    <th className="px-3 py-3 text-right font-semibold">Kayıt</th>
                    <th className="px-3 py-3 text-right font-semibold">Brüt gelir</th>
                    <th className="px-3 py-3 text-right font-semibold">İade</th>
                    <th className="rounded-r-[10px] px-3 py-3 text-right font-semibold">Net gelir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {platformRevenue.byCategory.map((item) => (
                    <tr key={item.category + item.currency}>
                      <td className="px-3 py-3 font-medium text-ink-soft">
                        {item.category === "B2CMarketplaceCommission" ? "B2C komisyonu" :
                         item.category === "B2BSupplierCommission" ? "B2B tedarik komisyonu" :
                         item.category === "SellerProSubscription" ? "Pazora Pro aboneliği" :
                         item.category === "AdvancedAnalyticsSubscription" ? "Gelişmiş analiz" :
                         item.category === "LogisticsServiceFee" ? "Lojistik hizmeti" : item.category}
                      </td>
                      <td className="px-3 py-3 text-ink-muted">{item.currency}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-muted">{item.entries}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-soft">
                        {formatSellerCurrency(item.recognizedRevenue, item.currency)}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-muted">
                        {formatSellerCurrency(item.reversedRevenue, item.currency)}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink">
                        {formatSellerCurrency(item.netRevenue, item.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Banner tone="warn">
              Bu rapor tahsilatı doğrulanmış ve deftere kaydedilmiş platform gelirlerini gösterir; banka mutabakatı,
              iyzico kesintileri ve henüz ödeme alınmamış B2B komisyonları bu toplama dahil değildir.
            </Banner>
          </>
        )}
      </div>
    </Card>

    {/* iyzico settlement and bank reconciliation */}
    <Card
      title="iyzico mutabakat ve banka eşleştirme"
      description="iyzico SFTP alanından indirdiğiniz settlement CSV dosyasını yükleyin. Sistem işlem satırlarını Pazora ödeme/iade kayıtlarıyla eşleştirir. Banka eşleşmesi, gerçek banka ekstresini kontrol ettikten sonra ayrıca onaylanır."
      scale="panel"
      actions={
        <span className="text-xs text-ink-muted">{settlementBatches.length} mutabakat dosyası</span>
      }
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        {settlementNotice && <Banner tone="ok">{settlementNotice}</Banner>}
        {settlementError && <Banner tone="danger">{settlementError}</Banner>}

        <div className="flex flex-col gap-3 rounded-[12px] border border-line bg-mist p-4 sm:flex-row sm:items-end">
          <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-[13px] font-semibold text-ink-soft">
            iyzico settlement CSV dosyası (maks. 10 MB)
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => setSettlementFile(event.target.files?.[0] ?? null)}
              className="w-full rounded-[10px] border border-line bg-paper px-3 py-2 text-sm font-normal text-ink-soft file:mr-3 file:rounded-[6px] file:border-0 file:bg-pine-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-pine-700"
            />
          </label>
          <Button
            type="button"
            className="shrink-0"
            icon={<Upload size={16} />}
            disabled={!settlementFile || settlementImporting}
            loading={settlementImporting}
            onClick={() => void handleImportSettlementFile()}
          >
            {settlementImporting ? "İçe aktarılıyor…" : "Dosyayı eşleştir"}
          </Button>
        </div>

        <p className="text-xs leading-5 text-warn">
          Aynı dosya SHA-256 özetiyle yalnızca bir kez içe aktarılır. Eski B2C ödemelerinde ürün işlem kimliği yoksa satır otomatik eşleştirilmez. İçe aktarma banka hesabına para geçtiğini tek başına kanıtlamaz.
        </p>

        {settlementLoading ? (
          <LoadingState label="Mutabakat kayıtları yükleniyor…" />
        ) : settlementBatches.length === 0 ? (
          <p className="rounded-[12px] border border-dashed border-line px-4 py-8 text-center text-sm text-ink-muted">
            Henüz iyzico settlement dosyası içe aktarılmadı.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {settlementBatches.map((batch) => {
              const expectedAmount = batch.totalMerchantPayoutAmount ?? batch.netAmount;
              const input = bankMatchInputs[batch.id] ?? {
                reference: batch.bankReferenceCode ?? "",
                amount: expectedAmount === null ? "" : expectedAmount.toFixed(2),
                currency: batch.currency,
                date: new Date().toISOString().slice(0, 10),
              };
              return (
                <div key={batch.id} className="rounded-[12px] border border-line p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-ink">{batch.fileName}</p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {formatSellerDate(batch.importedAtUtc)} · {batch.rowCount} işlem · {batch.currency}
                      </p>
                      <p className="mt-2 text-xs text-ink-muted">
                        SHA-256: <span className="break-all font-mono">{batch.fileSha256}</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-mist px-2.5 py-1.5 text-ink-soft">
                        iyzico: {batch.providerReconciliationStatus}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1.5 ${
                          batch.bankReconciliationStatus === "Matched"
                            ? "bg-ok-soft text-ok"
                            : "bg-warn-soft text-warn"
                        }`}
                      >
                        Banka: {batch.bankReconciliationStatus}
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleToggleSettlementDetails(batch.id)}
                      >
                        {expandedSettlementBatchId === batch.id ? "Satırları gizle" : "Satırları incele"}
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-[10px] bg-mist p-3">
                      <p className="text-xs text-ink-muted">Eşleşen</p>
                      <p className="mt-1 text-lg font-semibold text-ok">{batch.matchedCount}</p>
                    </div>
                    <div className="rounded-[10px] bg-mist p-3">
                      <p className="text-xs text-ink-muted">Eşleşmeyen</p>
                      <p className="mt-1 text-lg font-semibold text-warn">{batch.unmatchedCount}</p>
                    </div>
                    <div className="rounded-[10px] bg-mist p-3">
                      <p className="text-xs text-ink-muted">Farklı kayıt</p>
                      <p className="mt-1 text-lg font-semibold text-danger">{batch.discrepancyCount}</p>
                    </div>
                    <div className="rounded-[10px] bg-mist p-3">
                      <p className="text-xs text-ink-muted">Beklenen ödeme</p>
                      <p className="mt-1 text-lg font-semibold text-ink">
                        {expectedAmount === null ? "—" : formatSellerCurrency(expectedAmount, batch.currency)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-line pt-4">
                    <p className="mb-3 text-sm font-semibold text-ink">Banka ekstresiyle doğrula</p>
                    {batch.bankReconciliationStatus === "Matched" ? (
                      <p className="text-sm text-ok">
                        Banka referansı {batch.bankStatementReference} · {batch.bankStatementAmount === null ? "—" : formatSellerCurrency(batch.bankStatementAmount, batch.bankStatementCurrency ?? batch.currency)} · {batch.bankStatementDateUtc ? formatSellerDate(batch.bankStatementDateUtc) : "—"}
                      </p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                        <input
                          value={input.reference}
                          onChange={(event) => setBankMatchInputs((current) => ({
                            ...current,
                            [batch.id]: { ...input, reference: event.target.value },
                          }))}
                          placeholder="Banka referansı"
                          aria-label="Banka referansı"
                          className="min-w-0 rounded-[10px] border border-line bg-paper px-2.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-pine-500 focus:outline-none focus:ring-4 focus:ring-pine-500/10"
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={input.amount}
                          onChange={(event) => setBankMatchInputs((current) => ({
                            ...current,
                            [batch.id]: { ...input, amount: event.target.value },
                          }))}
                          placeholder="Tutar"
                          aria-label="Banka tutarı"
                          className="min-w-0 rounded-[10px] border border-line bg-paper px-2.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-pine-500 focus:outline-none focus:ring-4 focus:ring-pine-500/10"
                        />
                        <input
                          value={input.currency}
                          onChange={(event) => setBankMatchInputs((current) => ({
                            ...current,
                            [batch.id]: { ...input, currency: event.target.value },
                          }))}
                          maxLength={3}
                          aria-label="Banka para birimi"
                          className="min-w-0 rounded-[10px] border border-line bg-paper px-2.5 py-2 text-sm uppercase text-ink placeholder:text-ink-faint focus:border-pine-500 focus:outline-none focus:ring-4 focus:ring-pine-500/10"
                        />
                        <input
                          type="date"
                          value={input.date}
                          onChange={(event) => setBankMatchInputs((current) => ({
                            ...current,
                            [batch.id]: { ...input, date: event.target.value },
                          }))}
                          aria-label="Banka ekstresi tarihi"
                          className="min-w-0 rounded-[10px] border border-line bg-paper px-2.5 py-2 text-sm text-ink focus:border-pine-500 focus:outline-none focus:ring-4 focus:ring-pine-500/10"
                        />
                        <Button
                          size="sm"
                          className="lg:w-fit"
                          block
                          disabled={bankMatchBusyId !== null || !batch.bankReferenceCode}
                          loading={bankMatchBusyId === batch.id}
                          onClick={() => void handleConfirmBankMatch(batch)}
                        >
                          Banka eşleşmesini doğrula
                        </Button>
                      </div>
                    )}
                    {!batch.bankReferenceCode && (
                      <p className="mt-2 text-xs text-warn">
                        Bu dosyanın özetinde banka referansı bulunmadığı için otomatik banka eşleşmesi açılamaz.
                      </p>
                    )}
                  </div>

                  {expandedSettlementBatchId === batch.id && (
                    <div className="mt-4 border-t border-line pt-4">
                      {settlementDetailLoadingId === batch.id ? (
                        <LoadingState label="İşlem satırları yükleniyor…" />
                      ) : !settlementDetails[batch.id] ? (
                        <p className="py-4 text-sm text-ink-muted">Satır detayları alınamadı.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-left text-xs">
                            <thead className="bg-mist uppercase tracking-wide text-ink-muted">
                              <tr>
                                <th className="rounded-l-[10px] px-3 py-2 font-semibold">Satır</th>
                                <th className="px-3 py-2 font-semibold">Tür</th>
                                <th className="px-3 py-2 font-semibold">iyzico işlem ID</th>
                                <th className="px-3 py-2 text-right font-semibold">Ödenen</th>
                                <th className="px-3 py-2 text-right font-semibold">Komisyon</th>
                                <th className="px-3 py-2 text-right font-semibold">Ödeme</th>
                                <th className="px-3 py-2 font-semibold">Eşleşme</th>
                                <th className="rounded-r-[10px] px-3 py-2 font-semibold">Açıklama</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                              {settlementDetails[batch.id].lines.map((line) => (
                                <tr key={line.id}>
                                  <td className="px-3 py-2 tabular-nums text-ink-soft">{line.rowNumber}</td>
                                  <td className="px-3 py-2 text-ink-soft">{line.transactionType}</td>
                                  <td className="px-3 py-2 font-mono text-ink-soft">{line.paymentTransactionId ?? "—"}</td>
                                  <td className="px-3 py-2 text-right tabular-nums text-ink-soft">
                                    {line.paidPrice === null ? "—" : formatSellerCurrency(line.paidPrice, line.currency)}
                                  </td>
                                  <td className="px-3 py-2 text-right tabular-nums text-ink-soft">
                                    {line.iyzicoCommissionFee === null ? "—" : formatSellerCurrency(line.iyzicoCommissionFee, line.currency)}
                                  </td>
                                  <td className="px-3 py-2 text-right tabular-nums text-ink-soft">
                                    {line.settlementAmount === null ? "—" : formatSellerCurrency(line.settlementAmount, line.currency)}
                                  </td>
                                  <td className="px-3 py-2 text-ink-soft">{line.matchStatus}</td>
                                  <td className="max-w-xs px-3 py-2 text-ink-muted">{line.matchNote ?? "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>

    {/* B2C item-level refund management */}
    <Card
      title="B2C ürün bazlı iade yönetimi"
      description="Her ürün için iyzico paymentTransactionId ve kalan iade bakiyesi üzerinden işlem yapın."
      scale="panel"
      actions={
        <span className="text-xs text-ink-muted">
          {b2cRefundManagement?.refundHistory.length ?? 0} son iade kaydı
        </span>
      }
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        {b2cRefundNotice && <Banner tone="ok">{b2cRefundNotice}</Banner>}
        {b2cRefundError && <Banner tone="danger">{b2cRefundError}</Banner>}

        {b2cRefundLoading ? (
          <LoadingState label="B2C iade bakiyeleri yükleniyor…" />
        ) : !b2cRefundManagement || b2cRefundManagement.refundableItems.length === 0 ? (
          <p className="rounded-[12px] border border-dashed border-line px-4 py-8 text-center text-sm text-ink-muted">
            Şu anda iade edilebilir B2C ürün ödemesi bulunmuyor. Eski ödemelerde ürün işlem kimliği kayıtlı değilse iade burada açılmaz.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="rounded-l-[10px] px-3 py-3 font-semibold">Sipariş / Ürün</th>
                  <th className="px-3 py-3 text-right font-semibold">Ödenen</th>
                  <th className="px-3 py-3 text-right font-semibold">İade / Bekleyen</th>
                  <th className="px-3 py-3 text-right font-semibold">Kalan</th>
                  <th className="px-3 py-3 font-semibold">İade tutarı</th>
                  <th className="rounded-r-[10px] px-3 py-3 text-right font-semibold">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {b2cRefundManagement.refundableItems.map((item) => (
                  <tr key={item.providerTransactionId}>
                    <td className="px-3 py-3">
                      <p className="font-medium text-ink">{item.orderId}</p>
                      <p className="mt-1 text-xs text-ink-muted">Ürün: {item.itemId}</p>
                      <p className="mt-1 text-[11px] text-ink-faint">{item.providerTransactionId}</p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-ink-soft">
                      {formatSellerCurrency(item.originalPaidAmount, item.currency)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-ink-muted">
                      {formatSellerCurrency(item.reservedOrRefundedAmount, item.currency)}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink">
                      {formatSellerCurrency(item.refundableAmount, item.currency)}
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min="0.01"
                        max={item.refundableAmount}
                        step="0.01"
                        value={b2cRefundAmounts[item.providerTransactionId] ?? item.refundableAmount.toFixed(2)}
                        onChange={(event) => setB2cRefundAmounts((current) => ({
                          ...current,
                          [item.providerTransactionId]: event.target.value,
                        }))}
                        className="w-32 rounded-[10px] border border-line bg-paper px-2 py-2 text-right tabular-nums text-ink focus:border-pine-500 focus:outline-none focus:ring-4 focus:ring-pine-500/10"
                        aria-label={`B2C iade tutarı ${item.orderId} ${item.itemId}`}
                      />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={b2cRefundBusyId !== null}
                        loading={b2cRefundBusyId === item.providerTransactionId}
                        onClick={() => void handleCreateB2CRefund(item)}
                      >
                        Ürünü iade et
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">B2C iade geçmişi</h3>
          {b2cRefundLoading ? (
            <LoadingState label="İade geçmişi yükleniyor…" />
          ) : !b2cRefundManagement || b2cRefundManagement.refundHistory.length === 0 ? (
            <p className="py-4 text-sm text-ink-muted">Henüz B2C iade denemesi bulunmuyor.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="rounded-l-[10px] px-3 py-3 font-semibold">Sipariş / İşlem</th>
                    <th className="px-3 py-3 text-right font-semibold">Tutar</th>
                    <th className="px-3 py-3 font-semibold">Durum</th>
                    <th className="px-3 py-3 font-semibold">iyzico referansı</th>
                    <th className="rounded-r-[10px] px-3 py-3 font-semibold">Tarih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {b2cRefundManagement.refundHistory.map((refund) => (
                    <tr key={refund.refundId}>
                      <td className="px-3 py-3">
                        <p className="font-medium text-ink">{refund.orderId}</p>
                        <p className="mt-1 text-xs text-ink-faint">{refund.providerTransactionId ?? "İşlem kimliği yok"}</p>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-soft">
                        {formatSellerCurrency(refund.amount, refund.currency)}
                      </td>
                      <td className="px-3 py-3 text-ink-soft">{refund.status}</td>
                      <td className="px-3 py-3 text-xs text-ink-muted">{refund.providerReference ?? refund.errorCode ?? "—"}</td>
                      <td className="px-3 py-3 text-ink-muted">{formatSellerDate(refund.createdAtUtc)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Card>

    {/* B2B refund management */}
    <Card
      title="B2B iade yönetimi"
      description="Yalnızca iyzico tarafından doğrulanmış B2B sipariş ödemeleri için iade oluşturun ve önceki denemeleri izleyin."
      scale="panel"
      actions={
        <span className="text-xs text-ink-muted">
          {b2bRefundManagement?.refundHistory.length ?? 0} son iade kaydı
        </span>
      }
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        {b2bRefundNotice && <Banner tone="ok">{b2bRefundNotice}</Banner>}
        {b2bRefundError && <Banner tone="danger">{b2bRefundError}</Banner>}

        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">İade edilebilir B2B ödemeleri</h3>
          {b2bRefundLoading ? (
            <LoadingState label="İade bakiyeleri yükleniyor..." />
          ) : !b2bRefundManagement || b2bRefundManagement.refundablePayments.length === 0 ? (
            <p className="rounded-[12px] border border-dashed border-line px-4 py-8 text-center text-sm text-ink-muted">
              Şu anda iade edilebilir B2B ödeme bulunmuyor.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="rounded-l-[10px] px-3 py-3 font-semibold">B2B sipariş</th>
                    <th className="px-3 py-3 text-right font-semibold">Ödenen</th>
                    <th className="px-3 py-3 text-right font-semibold">İade / bekleyen</th>
                    <th className="px-3 py-3 text-right font-semibold">Kalan</th>
                    <th className="px-3 py-3 font-semibold">Yeni iade tutarı</th>
                    <th className="rounded-r-[10px] px-3 py-3 text-right font-semibold">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {b2bRefundManagement.refundablePayments.map((payment) => (
                    <tr key={payment.paymentId}>
                      <td className="px-3 py-3">
                        <p className="font-medium text-ink">{payment.purchaseOrderId}</p>
                        <p className="mt-1 text-xs text-ink-faint">{formatSellerDate(payment.paymentCreatedAtUtc)}</p>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-soft">
                        {formatSellerCurrency(payment.originalAmount, payment.currency)}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-ink-muted">
                        {formatSellerCurrency(payment.reservedOrRefundedAmount, payment.currency)}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink">
                        {formatSellerCurrency(payment.refundableAmount, payment.currency)}
                      </td>
                      <td className="px-3 py-3">
                        <input
                          type="number"
                          min="0.01"
                          max={payment.refundableAmount}
                          step="0.01"
                          value={refundAmounts[payment.purchaseOrderId] ?? payment.refundableAmount.toFixed(2)}
                          onChange={(event) => setRefundAmounts((current) => ({
                            ...current,
                            [payment.purchaseOrderId]: event.target.value,
                          }))}
                          className="w-32 rounded-[10px] border border-line bg-paper px-2 py-2 text-right tabular-nums text-ink focus:border-pine-500 focus:outline-none focus:ring-4 focus:ring-pine-500/10"
                          aria-label={`İade tutarı ${payment.purchaseOrderId}`}
                        />
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={refundBusyId !== null}
                          loading={refundBusyId === payment.purchaseOrderId}
                          onClick={() => void handleCreateB2BRefund(payment)}
                        >
                          İade et
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">İade geçmişi</h3>
          {b2bRefundLoading ? (
            <LoadingState label="İade geçmişi yükleniyor..." />
          ) : !b2bRefundManagement || b2bRefundManagement.refundHistory.length === 0 ? (
            <p className="py-4 text-sm text-ink-muted">Henüz B2B iade denemesi bulunmuyor.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="rounded-l-[10px] px-3 py-3 font-semibold">Sipariş</th>
                    <th className="px-3 py-3 text-right font-semibold">Tutar</th>
                    <th className="px-3 py-3 font-semibold">Durum</th>
                    <th className="px-3 py-3 font-semibold">İşlem zamanı</th>
                    <th className="rounded-r-[10px] px-3 py-3 font-semibold">iyzico referansı</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {b2bRefundManagement.refundHistory.map((refund) => {
                    const statusClass =
                      refund.status === "Succeeded"
                        ? "bg-ok-soft text-ok"
                        : refund.status === "Pending"
                          ? "bg-warn-soft text-warn"
                          : "bg-danger-soft text-danger";
                    const statusLabel =
                      refund.status === "Succeeded"
                        ? "Başarılı"
                        : refund.status === "Pending"
                          ? "Beklemede"
                          : refund.status === "Failed"
                            ? "Başarısız"
                            : refund.status;

                    return (
                      <tr key={refund.refundId}>
                        <td className="px-3 py-3 font-medium text-ink-soft">{refund.purchaseOrderId}</td>
                        <td className="px-3 py-3 text-right tabular-nums text-ink-soft">
                          {formatSellerCurrency(refund.amount, refund.currency)}
                        </td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>
                            {statusLabel}
                          </span>
                          {refund.errorCode && (
                            <p className="mt-1 text-xs text-danger">{refund.errorCode}</p>
                          )}
                        </td>
                        <td className="px-3 py-3 text-ink-muted">{formatSellerDate(refund.createdAtUtc)}</td>
                        <td className="px-3 py-3 text-xs text-ink-muted">{refund.providerReference ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <Banner tone="warn">
          Bu ekran şu anda B2B sipariş iadelerini yönetir. B2C ürün bazlı iadeler ve Pazora Pro abonelik iadeleri bu akışta etkin değildir.
          Bekleyen iadeler bakiyeyi rezerve eder; sonuç netleşmeden aynı işlemi yeni bir anahtarla tekrar göndermeyin.
        </Banner>
      </div>
    </Card>

    {/* Loading */}
    {loading && <LoadingState label="Yönetim verileri yükleniyor..." />}

    {/* Error */}
    {error && (
      <Banner tone="danger">
        <span className="flex items-start gap-2.5">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-bold">Veriler yüklenemedi</span>
            <span className="mt-1 block font-normal">{error}</span>
          </span>
        </span>
      </Banner>
    )}

    {/* Platform metrics */}
    <AdminPlatformMetrics stats={stats} loading={loading} />

    {/* Pazora Pro — Subscription Management */}
    <Card
      title="Pazora Pro — Abonelik Yönetimi"
      description="Mağaza planlarını, fiyatlandırmayı ve abonelik durumlarını yönetin."
      scale="panel"
      actions={
        <Button
          type="button"
          icon={<Plus size={16} />}
          disabled={sellerPlansLoading}
          onClick={() => { setCreateSellerPlanError(null); setShowCreateSellerPlan(true); }}
        >
          Yeni Plan Oluştur
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:p-6">
        {sellerPlansLoading ? (
          <LoadingState className="col-span-full" label="Planlar yükleniyor..." />
        ) : sellerPlansError ? (
          <Banner tone="danger" className="col-span-full">{sellerPlansError}</Banner>
        ) : sellerPlans.length === 0 ? (
          <p className="col-span-full rounded-[12px] border border-dashed border-line p-5 text-center text-sm text-ink-muted">
            Henüz tanımlanmış bir abonelik planı bulunmuyor.
          </p>
        ) : (
          sellerPlans.map((plan, index) => (
            <SellerPlanCard
              key={plan.id}
              plan={plan}
              index={index}
              formatCurrency={formatSellerCurrency}
              onEdit={handleEditSellerPlan}
            />
          ))
        )}
      </div>

      <div className="flex items-start gap-3 border-t border-line bg-pine-50/50 px-5 py-4 sm:px-6">
        <Info size={17} className="mt-0.5 shrink-0 text-pine-700" aria-hidden="true" />
        <p className="text-sm leading-6 text-ink-soft">
          Plan bilgileri ve fiyatlar sunucudan yüklenmektedir.
          Ücretli özellikler yalnızca sunucu tarafında doğrulanmış
          ödeme sonrasında etkinleştirilir.
        </p>
      </div>
    </Card>

{showCreateSellerPlan && (
  <SellerPlanCreateModal
    form={newSellerPlanForm}
    saving={creatingSellerPlan}
    error={createSellerPlanError}
    onClose={() => { if (!creatingSellerPlan) setShowCreateSellerPlan(false); }}
    onSave={() => void handleCreateSellerPlan()}
    onChange={(field, value) => setNewSellerPlanForm((current) => ({ ...current, [field]: value }))}
  />
)}

{editingSellerPlan && (
  <SellerPlanEditorModal
    form={sellerPlanForm}
    saving={savingSellerPlan}
    onClose={() => setEditingSellerPlan(null)}
    onSave={() => void handleSaveSellerPlan()}
    onNameChange={(name) => setSellerPlanForm((current) => ({ ...current, name }))}
    onPriceChange={(price) => setSellerPlanForm((current) => ({ ...current, price }))}
    onDurationDaysChange={(durationDays) => setSellerPlanForm((current) => ({ ...current, durationDays }))}
    onActiveChange={(isActive) => setSellerPlanForm((current) => ({ ...current, isActive }))}
  />
)}

    {/* Store subscriptions */}
    <Card
      title="Mağaza Abonelikleri"
      description="Mağaza planlarını ve abonelik durumlarını takip edin."
      scale="panel"
      actions={
        <span className="rounded-full bg-pine-50 px-3 py-1.5 text-xs font-semibold text-pine-700">
          API bağlantısı aktif
        </span>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-mist text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-6 py-4 font-semibold">Mağaza</th>
              <th className="px-6 py-4 font-semibold">Abonelik Planı</th>
              <th className="px-6 py-4 font-semibold">Durum</th>
              <th className="px-6 py-4 font-semibold">Bitiş Tarihi</th>
              <th className="px-6 py-4 font-semibold">Başlangıç Tarihi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {sellerPlansLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-sm text-ink-muted">
                  Abonelikler yükleniyor...
                </td>
              </tr>
            ) : sellerPlansError ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-sm text-danger">
                  Abonelik verileri yüklenemedi.
                </td>
              </tr>
            ) : sellerSubscriptions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] bg-pine-50 text-pine-700">
                    <Store size={22} aria-hidden="true" />
                  </div>

                  <p className="mt-4 font-semibold text-ink">
                    Henüz mağaza aboneliği bulunmuyor
                  </p>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">
                    Yeni mağaza abonelikleri oluşturulduğunda mağaza,
                    plan, durum ve tarih bilgileri burada gösterilecektir.
                  </p>
                </td>
              </tr>
            ) : (
              sellerSubscriptions.map((subscription) => {
                const status = subscription.status.toLowerCase();

                const statusClass =
                  status === "active"
                    ? "bg-ok-soft text-ok"
                    : status === "pending"
                      ? "bg-warn-soft text-warn"
                      : status === "failed"
                        ? "bg-danger-soft text-danger"
                        : "bg-mist-deep text-ink-muted";

                return (
                  <tr
                    key={subscription.id}
                    className="transition-colors hover:bg-mist/60"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-ink">
                        {subscription.businessName}
                      </div>
                      <div className="mt-1 text-xs text-ink-faint">
                        {subscription.businessId}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-medium text-ink-soft">
                        {subscription.planName}
                      </div>
                      <div className="mt-1 text-xs text-ink-muted">
                        {formatSellerCurrency(
                          subscription.planPrice,
                          subscription.currency
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}
                      >
                        {getSellerSubscriptionStatus(subscription.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-ink-muted">
                      {formatSellerDate(subscription.expiresAt)}
                    </td>

                    <td className="px-6 py-4 text-ink-muted">
                      {formatSellerDate(subscription.startedAt)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-line bg-mist/60 px-5 py-3 sm:px-6">
        <p className="text-xs text-ink-muted">
          Toplam abonelik: {sellerSubscriptions.length}
        </p>

        <p className="text-xs text-ink-muted">
          Gerçek zamanlı API verileri
        </p>
      </div>
    </Card>

    {/* Operations and inventory */}
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
      <Card
        title="Operasyon özeti"
        description="Sipariş ve teslimat durumu"
        scale="panel"
        actions={<ShoppingBag size={19} className="text-pine-700" aria-hidden="true" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {[
            {
              label: "İşleme alınan siparişler",
              value: dashboard?.processingOrders ?? 0,
              icon: Clock3,
              iconClass: "text-info",
            },
            {
              label: "Teslim edilen siparişler",
              value: dashboard?.deliveredOrders ?? 0,
              icon: CheckCircle2,
              iconClass: "text-ok",
            },
            {
              label: "Kargoya verilen siparişler",
              value: dashboard?.shippedOrders ?? 0,
              icon: Truck,
              iconClass: "text-ink-muted",
            },
            {
              label: "Ödeme bekleyen siparişler",
              value: dashboard?.pendingPaymentOrders ?? 0,
              icon: CreditCard,
              iconClass: "text-warn",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="border-b border-line p-5 last:border-b-0 sm:p-6 odd:sm:border-r nth-[n+3]:sm:border-b-0"
              >
                <div className="flex items-center gap-2 text-sm text-ink-muted">
                  <Icon size={16} className={item.iconClass} aria-hidden="true" />
                  {item.label}
                </div>
                <p className="mt-4 text-2xl font-bold tabular-nums text-ink">
                  {loading ? "—" : formatCount(item.value)}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      <Card
        title="Stok durumu"
        description="Ürün envanteri göstergeleri"
        scale="panel"
        actions={<Boxes size={19} className="text-pine-700" aria-hidden="true" />}
      >
        <div className="flex flex-col gap-6 p-5 sm:p-6">
          {[
            {
              label: "Aktif ürünler",
              value: dashboard?.activeProducts ?? 0,
              bar: "bg-pine-600",
              text: "text-ink",
            },
            {
              label: "Düşük stoklu ürünler",
              value: dashboard?.lowStockProducts ?? 0,
              bar: "bg-sand-500",
              text: "text-warn",
            },
            {
              label: "Stokta olmayan ürünler",
              value: dashboard?.outOfStockProducts ?? 0,
              bar: "bg-danger",
              text: "text-danger",
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-ink-soft">{item.label}</span>
                <span className={`font-semibold tabular-nums ${item.text}`}>
                  {loading ? "—" : formatCount(item.value)}
                </span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-mist-deep">
                <div
                  className={`h-full rounded-full ${item.bar}`}
                  style={{
                    width:
                      loading
                        ? "0%"
                        : item.value > 0
                          ? `${Math.min(100, Math.max(5, (item.value / Math.max(1, dashboard?.activeProducts ?? 0, dashboard?.lowStockProducts ?? 0, dashboard?.outOfStockProducts ?? 0)) * 100))}%`
                          : "0%",
                  }}
                />
              </div>
            </div>
          ))}

          <div className="border-t border-line pt-5">
            <div className="flex items-start gap-3">
              <Store size={18} className="mt-0.5 text-pine-700" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-ink">
                  Aktif mağazalar
                </p>
                <p className="mt-1 text-sm leading-5 text-ink-muted">
                  {loading
                    ? "Mağaza verileri yükleniyor..."
                    : `${formatCount(dashboard?.activeBusinesses ?? 0)} mağaza platformda hizmet veriyor.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </section>

    {/* Payment performance */}
    <Card
      title="Ödeme performansı"
      description="Mevcut sipariş ödeme göstergeleri"
      scale="panel"
      actions={
        <span className="flex items-center gap-2 text-sm font-medium text-pine-700">
          <CreditCard size={16} aria-hidden="true" />
          Finansal görünüm
        </span>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 sm:divide-x sm:divide-line">
        {[
          {
            label: "Başarılı ödemeler",
            value: dashboard?.successfulPayments ?? 0,
            icon: CheckCircle2,
          },
          {
            label: "Toplam kullanıcı",
            value: dashboard?.totalUsers ?? 0,
            icon: Users,
          },
          {
            label: "Aktif kullanıcılar",
            value: dashboard?.activeUsers ?? 0,
            icon: UserCheck,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="border-b border-line p-5 last:border-b-0 sm:border-b-0 sm:px-6 sm:py-6">
              <div className="flex items-center gap-2 text-sm text-ink-muted">
                <Icon size={16} className="text-pine-700" aria-hidden="true" />
                {item.label}
              </div>
              <p className="mt-4 text-2xl font-bold tabular-nums text-ink">
                {loading ? "—" : formatCount(item.value)}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-line bg-mist/60 px-5 py-3 sm:px-6">
        <p className="text-xs leading-5 text-ink-muted">
          Bu göstergeler mevcut yönetim API'sinden gelir. Pazora Pro
          abonelik gelirleri ve abonelik durumları ayrı bir API ile
          yönetilecektir.
        </p>
      </div>
    </Card>

    {/* Pazora Pro Payment History */}
    <Card
      title="Pazora Pro — Ödeme Geçmişi"
      description="Mağaza aboneliklerine ait ödeme işlemlerini takip edin."
      scale="panel"
      actions={
        <span className="rounded-full bg-pine-50 px-3 py-1.5 text-xs font-semibold text-pine-700">
          Abonelik ödemeleri
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:px-6">
        <div className="rounded-[12px] border border-line bg-mist p-4">
          <p className="text-sm text-ink-muted">Toplam ödeme</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-ink">
            {sellerPlansLoading ? "—" : sellerPayments.length}
          </p>
        </div>

        <div className="rounded-[12px] border border-line bg-mist p-4">
          <p className="text-sm text-ink-muted">Başarılı ödemeler</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-ok">
            {sellerPlansLoading
              ? "—"
              : sellerPayments.filter(
                  (p) => p.status.toLowerCase() === "paid"
                ).length}
          </p>
        </div>

        <div className="rounded-[12px] border border-line bg-mist p-4">
          <p className="text-sm text-ink-muted">Bekleyen ödemeler</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-warn">
            {sellerPlansLoading
              ? "—"
              : sellerPayments.filter(
                  (p) => p.status.toLowerCase() === "pending"
                ).length}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-mist text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-6 py-4 font-semibold">Mağaza</th>
              <th className="px-6 py-4 font-semibold">Plan</th>
              <th className="px-6 py-4 font-semibold">Tutar</th>
              <th className="px-6 py-4 font-semibold">Durum</th>
              <th className="px-6 py-4 font-semibold">Ödeme Tarihi</th>
              <th className="px-6 py-4 font-semibold">Doğrulama Tarihi</th>
              <th className="px-6 py-4 text-right font-semibold">İşlem</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {sellerPlansLoading ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-sm text-ink-muted">
                  Ödeme kayıtları yükleniyor...
                </td>
              </tr>
            ) : sellerPlansError ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-sm text-danger">
                  Ödeme kayıtları yüklenemedi.
                </td>
              </tr>
            ) : sellerPayments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] bg-pine-50 text-pine-700">
                    <CreditCard size={22} aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-semibold text-ink">
                    Henüz ödeme kaydı bulunmuyor
                  </p>
                  <p className="mt-2 text-sm text-ink-muted">
                    Mağaza abonelik ödemeleri burada listelenecektir.
                  </p>
                </td>
              </tr>
            ) : (
              sellerPayments.map((payment) => {
                const status = payment.status.toLowerCase();

                const statusClass =
                  status === "paid"
                    ? "bg-ok-soft text-ok"
                    : status === "pending"
                      ? "bg-warn-soft text-warn"
                      : status === "failed"
                        ? "bg-danger-soft text-danger"
                        : "bg-mist-deep text-ink-muted";

                return (
                  <tr key={payment.id} className="transition-colors hover:bg-mist/60">
                    <td className="px-6 py-4">
                      <p className="font-medium text-ink">
                        {payment.businessName}
                      </p>
                      <p className="mt-1 text-xs text-ink-faint">
                        {payment.businessId}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-ink-soft">
                      {payment.planName}
                    </td>

                    <td className="px-6 py-4 font-semibold text-ink">
                      {formatSellerCurrency(payment.amount, payment.currency)}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>
                        {getSellerPaymentStatus(payment.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-ink-muted">
                      {formatSellerDate(payment.createdAt)}
                    </td>

                    <td className="px-6 py-4 text-ink-muted">
                      {payment.verifiedAt
                        ? formatSellerDate(payment.verifiedAt)
                        : "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        size="sm"
                        variant="danger-ghost"
                        disabled={payment.status.toLowerCase() !== "paid" || sellerPlanRefundBusyId !== null}
                        loading={sellerPlanRefundBusyId === payment.id}
                        onClick={() => void handleCreateSellerPlanRefund(payment)}
                      >
                        {payment.status.toLowerCase() === "refunded" ? "İade edildi" : "Tam iade"}
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-line bg-mist/60 px-5 py-3 sm:px-6">
        <p className="text-xs text-ink-muted">
          Toplam kayıt: {sellerPayments.length} · Pazora Pro abonelik ödemeleri
        </p>
      </div>
    </Card>

    {/* Pazora Pro refund history */}
    <Card
      title="Pazora Pro iade geçmişi"
      description="Tamamı iyzico tarafından onaylanan Pro ödeme iadeleri ve erişim iptalleri."
      scale="panel"
      actions={
        <span className="text-xs text-ink-muted">{sellerPlanRefunds.length} iade kaydı</span>
      }
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        {sellerPlanRefundNotice && <Banner tone="ok">{sellerPlanRefundNotice}</Banner>}
        {sellerPlanRefundError && <Banner tone="danger">{sellerPlanRefundError}</Banner>}
        {sellerPlanRefundLoading ? (
          <LoadingState label="Pazora Pro iade kayıtları yükleniyor…" />
        ) : sellerPlanRefunds.length === 0 ? (
          <p className="py-4 text-sm text-ink-muted">Henüz Pazora Pro iadesi bulunmuyor.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="rounded-l-[10px] px-3 py-3 font-semibold">Mağaza</th>
                  <th className="px-3 py-3 text-right font-semibold">Tutar</th>
                  <th className="px-3 py-3 font-semibold">Durum</th>
                  <th className="px-3 py-3 font-semibold">iyzico referansı</th>
                  <th className="rounded-r-[10px] px-3 py-3 font-semibold">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sellerPlanRefunds.map((refund) => (
                  <tr key={refund.id}>
                    <td className="px-3 py-3">
                      <p className="font-medium text-ink">{refund.businessName}</p>
                      <p className="mt-1 text-xs text-ink-faint">{refund.sellerPlanPaymentId}</p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-ink-soft">
                      {formatSellerCurrency(refund.amount, refund.currency)}
                    </td>
                    <td className="px-3 py-3 text-ink-soft">{refund.status}</td>
                    <td className="px-3 py-3 text-xs text-ink-muted">{refund.providerReference ?? refund.errorCode ?? "—"}</td>
                    <td className="px-3 py-3 text-ink-muted">{formatSellerDate(refund.createdAtUtc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  </div>
);
}
