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
  Info,
  Pencil,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import {
  getAdminDashboard,
   getSellerPlans,
  getSellerPlanSubscriptions,
  getSellerPlanPayments,
  updateSellerPlan,
  type SellerPlan,
  type SellerPlanSubscription,
  type SellerPlanPayment,
  type AdminDashboardResponse,
  getB2BCommissionPolicy,
  updateB2BCommissionPolicy,
  type B2BCommissionPolicy,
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
} from "../../api/admin-dashboard.api";
import PazoraLogo from "../../components/brand/PazoraLogo";

interface DashboardStat {
  title: string;
  value: string;
  change: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  color: string;
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] =
    useState<AdminDashboardResponse | null>(null);
    const [sellerPlans, setSellerPlans] = useState<SellerPlan[]>([]);
    const [editingSellerPlan, setEditingSellerPlan] =
  useState<SellerPlan | null>(null);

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
const [b2bPolicy, setB2bPolicy] = useState<B2BCommissionPolicy | null>(null);
const [b2bRateInput, setB2bRateInput] = useState("");
const [b2bPolicyLoading, setB2bPolicyLoading] = useState(true);
const [b2bPolicySaving, setB2bPolicySaving] = useState(false);
const [b2bPolicyError, setB2bPolicyError] = useState<string | null>(null);
const [b2bPolicyNotice, setB2bPolicyNotice] = useState<string | null>(null);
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
      setB2bPolicyLoading(true);
      const policy = await getB2BCommissionPolicy();
      if (!cancelled) {
        setB2bPolicy(policy);
        setB2bRateInput(policy ? String(policy.rate) : "");
      }
    } catch {
      if (!cancelled) setB2bPolicyError("B2B komisyon politikası yüklenemedi.");
    } finally {
      if (!cancelled) setB2bPolicyLoading(false);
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

const handleSaveB2BCommissionPolicy = async () => {
  const rate = Number(b2bRateInput);
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    setB2bPolicyError("Komisyon oranı 0 ile 100 arasında olmalıdır.");
    return;
  }
  setB2bPolicySaving(true);
  setB2bPolicyError(null);
  setB2bPolicyNotice(null);
  try {
    const policy = await updateB2BCommissionPolicy(rate);
    setB2bPolicy(policy);
    setB2bRateInput(String(policy.rate));
    setB2bPolicyNotice("Yeni B2B komisyon politikası kaydedildi. Önceki siparişlerin oranı değişmedi.");
  } catch {
    setB2bPolicyError("B2B komisyon oranı kaydedilemedi.");
  } finally {
    setB2bPolicySaving(false);
  }
};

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
      color: "emerald",
    },
    {
      title: "Toplam Sipariş",
      value: (dashboard?.totalOrders ?? 0).toLocaleString("tr-TR"),
      change: `Bugünkü sipariş: ${dashboard?.ordersToday ?? 0}`,
      icon: ShoppingBag,
      color: "blue",
    },
    {
      title: "Aktif Mağazalar",
      value: (dashboard?.activeBusinesses ?? 0).toLocaleString("tr-TR"),
      change: `Toplam mağaza: ${dashboard?.totalBusinesses ?? 0}`,
      icon: Store,
      color: "orange",
    },
    {
      title: "Toplam Kullanıcı",
      value: (dashboard?.totalUsers ?? 0).toLocaleString("tr-TR"),
      change: `Aktif kullanıcı: ${dashboard?.activeUsers ?? 0}`,
      icon: Users,
      color: "violet",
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

const handleSaveSellerPlan = async () => {
  if (!editingSellerPlan || savingSellerPlan) return;

  setSavingSellerPlan(true);
  setSellerPlansError(null);

  try {
    await updateSellerPlan({
      id: editingSellerPlan.id,
      ...sellerPlanForm,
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

return (
  <div className="pazora-workspace min-w-0 space-y-8 bg-[#f8faf8] p-4 text-gray-900 sm:p-6 xl:p-8">
    {/* Header */}
    <header className="flex flex-col justify-between gap-5 border-b border-gray-200 pb-6 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        <div className="flex h-14 items-center">
          <PazoraLogo compact />
        </div>

        <div className="border-l border-gray-200 pl-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
            Super Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-950 sm:text-3xl">
            Abonelik Yönetimi
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Pazora platformunu ve mağaza aboneliklerini yönetin.
          </p>
        </div>
      </div>

      <div className="flex w-fit items-center gap-2 border border-green-200 bg-white px-4 py-2.5 text-sm font-medium text-green-800">
        <ShieldCheck size={17} />
        <span>Yetkili Yönetici</span>
      </div>
    </header>

    {/* Welcome */}
    <section className="relative isolate overflow-hidden bg-green-600">
      <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
  <div className="mb-4 inline-flex items-center gap-2 border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold tracking-wide text-green-800">
    <ShieldCheck size={14} />
    Pazora · Super Admin
  </div>

  <h2 className="text-2xl font-semibold tracking-tight text-green-950 sm:text-3xl">
    Platform yönetimi, tek merkezde.
  </h2>

  <p className="mt-3 max-w-xl text-sm leading-6 text-green-800">
    Mağazaları, abonelikleri ve platform performansını tek bir
    profesyonel yönetim alanından kontrol edin.
  </p>
</div>

        <div className="flex items-center gap-3 border border-white/15 bg-white/5 p-4">
          <div className="flex h-12 w-12 items-center justify-center bg-white/10 text-green-300">
            <ChartNoAxesCombined size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-white">
              Platform Genel Bakış
            </p>
            <p className="mt-1 text-xs text-green-100/70">
              Mevcut yönetim verileri
            </p>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -right-4 -top-12 h-52 w-52 rounded-full border border-white/10" />
    </section>


    {/* B2B commission policy */}
    <section className="border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2">
            <Truck size={19} className="text-green-700" />
            <h2 className="text-lg font-semibold text-gray-950">B2B tedarik komisyonu</h2>
          </div>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Tedarikçi ile mağaza arasındaki yeni satın alma siparişlerine uygulanacak platform komisyonunu belirleyin.
            Her sipariş kullanılan oranı ve politika sürümünü saklar; bu değişiklik geçmiş siparişleri etkilemez.
          </p>
          <p className="mt-2 text-xs text-amber-700">
            Komisyon tutarı, teslim alınan ürünler üzerinden hesaplanır. Ödeme doğrulanmadan platform geliri olarak kabul edilmez.
          </p>
        </div>
        <div className="w-full max-w-md">
          <label className="block text-xs font-semibold text-gray-600">
            B2B komisyon oranı (%)
            <div className="mt-2 flex gap-2">
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={b2bRateInput}
                onChange={(event) => setB2bRateInput(event.target.value)}
                disabled={b2bPolicySaving || b2bPolicyLoading}
                placeholder="Örn. 2"
                className="min-w-0 flex-1 border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-700"
              />
              <button
                type="button"
                onClick={() => void handleSaveB2BCommissionPolicy()}
                disabled={b2bPolicySaving || b2bPolicyLoading || !b2bRateInput.trim()}
                className="shrink-0 bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {b2bPolicySaving ? "Kaydediliyor…" : b2bPolicy ? "Oranı güncelle" : "Oranı etkinleştir"}
              </button>
            </div>
          </label>
          <p className="mt-2 text-xs text-gray-500">
            {b2bPolicyLoading ? "Mevcut politika yükleniyor…" :
              b2bPolicy ? `Aktif oran: %${b2bPolicy.rate} · ${new Date(b2bPolicy.effectiveFromUtc).toLocaleString("tr-TR")}` :
              "Henüz aktif politika yok. Oran tanımlanana kadar B2B satın alma talepleri oluşturulamaz."}
          </p>
        </div>
      </div>
      {b2bPolicyError && <p role="alert" className="mt-3 text-sm text-red-700">{b2bPolicyError}</p>}
      {b2bPolicyNotice && <p role="status" className="mt-3 text-sm text-green-700">{b2bPolicyNotice}</p>}
    </section>


    {/* Unified platform revenue ledger */}
    <section className="space-y-5 border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <ChartNoAxesCombined size={19} className="text-green-700" />
            <h2 className="text-lg font-semibold text-gray-950">Pazora gelir defteri</h2>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Son 30 günün doğrulanmış platform gelirleri. Tutarlar para birimine göre ayrı gösterilir.
          </p>
        </div>
        <span className="text-xs text-gray-500">
          {platformRevenue ? `${platformRevenue.entryCount} finansal kayıt` : ""}
        </span>
      </div>

      {platformRevenueLoading ? (
        <p className="py-6 text-sm text-gray-500">Gelir kayıtları yükleniyor…</p>
      ) : platformRevenueError ? (
        <p role="alert" className="py-4 text-sm text-red-700">{platformRevenueError}</p>
      ) : !platformRevenue || platformRevenue.byCurrency.length === 0 ? (
        <p className="py-6 text-sm text-gray-500">
          Bu dönemde gelir defterine kaydedilmiş doğrulanmış gelir bulunmuyor.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {platformRevenue.byCurrency.map((item) => (
              <div key={item.currency} className="border border-gray-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Net platform geliri · {item.currency}
                </p>
                <p className="mt-2 text-2xl font-semibold text-gray-950">
                  {formatSellerCurrency(item.netRevenue, item.currency)}
                </p>
                <div className="mt-3 space-y-1 text-xs text-gray-500">
                  <p>Brüt platform geliri: {formatSellerCurrency(item.recognizedRevenue, item.currency)}</p>
                  <p>İade/ters kayıt: {formatSellerCurrency(item.reversedRevenue, item.currency)}</p>
                  <p>İşlem hacmi: {formatSellerCurrency(item.grossTransactionValue, item.currency)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-3 font-semibold">Gelir kaynağı</th>
                  <th className="px-3 py-3 font-semibold">Para birimi</th>
                  <th className="px-3 py-3 text-right font-semibold">Kayıt</th>
                  <th className="px-3 py-3 text-right font-semibold">Brüt gelir</th>
                  <th className="px-3 py-3 text-right font-semibold">İade</th>
                  <th className="px-3 py-3 text-right font-semibold">Net gelir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {platformRevenue.byCategory.map((item) => (
                  <tr key={item.category + item.currency}>
                    <td className="px-3 py-3 font-medium text-gray-800">
                      {item.category === "B2CMarketplaceCommission" ? "B2C komisyonu" :
                       item.category === "B2BSupplierCommission" ? "B2B tedarik komisyonu" :
                       item.category === "SellerProSubscription" ? "Pazora Pro aboneliği" :
                       item.category === "AdvancedAnalyticsSubscription" ? "Gelişmiş analiz" :
                       item.category === "LogisticsServiceFee" ? "Lojistik hizmeti" : item.category}
                    </td>
                    <td className="px-3 py-3 text-gray-600">{item.currency}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-gray-600">{item.entries}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                      {formatSellerCurrency(item.recognizedRevenue, item.currency)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-gray-600">
                      {formatSellerCurrency(item.reversedRevenue, item.currency)}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-gray-950">
                      {formatSellerCurrency(item.netRevenue, item.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs leading-5 text-amber-700">
            Bu rapor tahsilatı doğrulanmış ve deftere kaydedilmiş platform gelirlerini gösterir; banka mutabakatı,
            iyzico kesintileri ve henüz ödeme alınmamış B2B komisyonları bu toplama dahil değildir.
          </p>
        </>
      )}
    </section>

    {/* iyzico settlement and bank reconciliation */}
    <section className="space-y-5 border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">iyzico mutabakat ve banka eşleştirme</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-500">
            iyzico SFTP alanından indirdiğiniz settlement CSV dosyasını yükleyin. Sistem işlem satırlarını Pazora ödeme/iade kayıtlarıyla eşleştirir. Banka eşleşmesi, gerçek banka ekstresini kontrol ettikten sonra ayrıca onaylanır.
          </p>
        </div>
        <span className="text-xs text-gray-500">{settlementBatches.length} mutabakat dosyası</span>
      </div>

      {settlementNotice && (
        <div role="status" className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {settlementNotice}
        </div>
      )}
      {settlementError && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {settlementError}
        </div>
      )}

      <div className="flex flex-col gap-3 border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-xs font-semibold text-gray-700">
          iyzico settlement CSV dosyası (maks. 10 MB)
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => setSettlementFile(event.target.files?.[0] ?? null)}
            className="mt-2 block w-full border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-700"
          />
        </label>
        <button
          type="button"
          disabled={!settlementFile || settlementImporting}
          onClick={() => void handleImportSettlementFile()}
          className="shrink-0 bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {settlementImporting ? "İçe aktarılıyor…" : "Dosyayı eşleştir"}
        </button>
      </div>

      <p className="text-xs leading-5 text-amber-700">
        Aynı dosya SHA-256 özetiyle yalnızca bir kez içe aktarılır. Eski B2C ödemelerinde ürün işlem kimliği yoksa satır otomatik eşleştirilmez. İçe aktarma banka hesabına para geçtiğini tek başına kanıtlamaz.
      </p>

      {settlementLoading ? (
        <p className="py-6 text-sm text-gray-500">Mutabakat kayıtları yükleniyor…</p>
      ) : settlementBatches.length === 0 ? (
        <p className="border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500">
          Henüz iyzico settlement dosyası içe aktarılmadı.
        </p>
      ) : (
        <div className="space-y-4">
          {settlementBatches.map((batch) => {
            const expectedAmount = batch.totalMerchantPayoutAmount ?? batch.netAmount;
            const input = bankMatchInputs[batch.id] ?? {
              reference: batch.bankReferenceCode ?? "",
              amount: expectedAmount === null ? "" : expectedAmount.toFixed(2),
              currency: batch.currency,
              date: new Date().toISOString().slice(0, 10),
            };
            return (
              <div key={batch.id} className="border border-gray-200 p-4">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-gray-900">{batch.fileName}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatSellerDate(batch.importedAtUtc)} · {batch.rowCount} işlem · {batch.currency}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      SHA-256: <span className="break-all font-mono">{batch.fileSha256}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-gray-700">
                      iyzico: {batch.providerReconciliationStatus}
                    </span>
                    <span className={`border px-2.5 py-1.5 ${batch.bankReconciliationStatus === "Matched" ? "border-green-200 bg-green-50 text-green-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}>
                      Banka: {batch.bankReconciliationStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleToggleSettlementDetails(batch.id)}
                      className="border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      {expandedSettlementBatchId === batch.id ? "Satırları gizle" : "Satırları incele"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Eşleşen</p>
                    <p className="mt-1 text-lg font-semibold text-green-700">{batch.matchedCount}</p>
                  </div>
                  <div className="bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Eşleşmeyen</p>
                    <p className="mt-1 text-lg font-semibold text-amber-700">{batch.unmatchedCount}</p>
                  </div>
                  <div className="bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Farklı kayıt</p>
                    <p className="mt-1 text-lg font-semibold text-red-700">{batch.discrepancyCount}</p>
                  </div>
                  <div className="bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Beklenen ödeme</p>
                    <p className="mt-1 text-lg font-semibold text-gray-950">
                      {expectedAmount === null ? "—" : formatSellerCurrency(expectedAmount, batch.currency)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-gray-100 pt-4">
                  <p className="mb-3 text-sm font-semibold text-gray-900">Banka ekstresiyle doğrula</p>
                  {batch.bankReconciliationStatus === "Matched" ? (
                    <p className="text-sm text-green-700">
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
                        className="min-w-0 border border-gray-300 px-2.5 py-2 text-sm"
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
                        className="min-w-0 border border-gray-300 px-2.5 py-2 text-sm"
                      />
                      <input
                        value={input.currency}
                        onChange={(event) => setBankMatchInputs((current) => ({
                          ...current,
                          [batch.id]: { ...input, currency: event.target.value },
                        }))}
                        maxLength={3}
                        aria-label="Banka para birimi"
                        className="min-w-0 border border-gray-300 px-2.5 py-2 text-sm uppercase"
                      />
                      <input
                        type="date"
                        value={input.date}
                        onChange={(event) => setBankMatchInputs((current) => ({
                          ...current,
                          [batch.id]: { ...input, date: event.target.value },
                        }))}
                        aria-label="Banka ekstresi tarihi"
                        className="min-w-0 border border-gray-300 px-2.5 py-2 text-sm"
                      />
                      <button
                        type="button"
                        disabled={bankMatchBusyId !== null || !batch.bankReferenceCode}
                        onClick={() => void handleConfirmBankMatch(batch)}
                        className="bg-gray-900 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {bankMatchBusyId === batch.id ? "Kaydediliyor…" : "Banka eşleşmesini doğrula"}
                      </button>
                    </div>
                  )}
                  {!batch.bankReferenceCode && (
                    <p className="mt-2 text-xs text-amber-700">
                      Bu dosyanın özetinde banka referansı bulunmadığı için otomatik banka eşleşmesi açılamaz.
                    </p>
                  )}
                </div>

                {expandedSettlementBatchId === batch.id && (
                  <div className="mt-4 border-t border-gray-100 pt-4">
                    {settlementDetailLoadingId === batch.id ? (
                      <p className="py-4 text-sm text-gray-500">İşlem satırları yükleniyor…</p>
                    ) : !settlementDetails[batch.id] ? (
                      <p className="py-4 text-sm text-gray-500">Satır detayları alınamadı.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
                          <thead className="bg-gray-50 uppercase tracking-wide text-gray-500">
                            <tr>
                              <th className="px-3 py-2">Satır</th>
                              <th className="px-3 py-2">Tür</th>
                              <th className="px-3 py-2">iyzico işlem ID</th>
                              <th className="px-3 py-2 text-right">Ödenen</th>
                              <th className="px-3 py-2 text-right">Komisyon</th>
                              <th className="px-3 py-2 text-right">Ödeme</th>
                              <th className="px-3 py-2">Eşleşme</th>
                              <th className="px-3 py-2">Açıklama</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {settlementDetails[batch.id].lines.map((line) => (
                              <tr key={line.id}>
                                <td className="px-3 py-2 tabular-nums">{line.rowNumber}</td>
                                <td className="px-3 py-2">{line.transactionType}</td>
                                <td className="px-3 py-2 font-mono">{line.paymentTransactionId ?? "—"}</td>
                                <td className="px-3 py-2 text-right tabular-nums">
                                  {line.paidPrice === null ? "—" : formatSellerCurrency(line.paidPrice, line.currency)}
                                </td>
                                <td className="px-3 py-2 text-right tabular-nums">
                                  {line.iyzicoCommissionFee === null ? "—" : formatSellerCurrency(line.iyzicoCommissionFee, line.currency)}
                                </td>
                                <td className="px-3 py-2 text-right tabular-nums">
                                  {line.settlementAmount === null ? "—" : formatSellerCurrency(line.settlementAmount, line.currency)}
                                </td>
                                <td className="px-3 py-2">{line.matchStatus}</td>
                                <td className="max-w-xs px-3 py-2 text-gray-500">{line.matchNote ?? "—"}</td>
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
    </section>

    {/* B2C item-level refund management */}
    <section className="space-y-5 border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">B2C ürün bazlı iade yönetimi</h2>
          <p className="mt-1 text-sm text-gray-500">
            Her ürün için iyzico paymentTransactionId ve kalan iade bakiyesi üzerinden işlem yapın.
          </p>
        </div>
        <span className="text-xs text-gray-500">
          {b2cRefundManagement?.refundHistory.length ?? 0} son iade kaydı
        </span>
      </div>

      {b2cRefundNotice && (
        <div role="status" className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {b2cRefundNotice}
        </div>
      )}
      {b2cRefundError && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {b2cRefundError}
        </div>
      )}

      {b2cRefundLoading ? (
        <p className="py-6 text-sm text-gray-500">B2C iade bakiyeleri yükleniyor…</p>
      ) : !b2cRefundManagement || b2cRefundManagement.refundableItems.length === 0 ? (
        <p className="border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500">
          Şu anda iade edilebilir B2C ürün ödemesi bulunmuyor. Eski ödemelerde ürün işlem kimliği kayıtlı değilse iade burada açılmaz.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-3 py-3 font-semibold">Sipariş / Ürün</th>
                <th className="px-3 py-3 text-right font-semibold">Ödenen</th>
                <th className="px-3 py-3 text-right font-semibold">İade / Bekleyen</th>
                <th className="px-3 py-3 text-right font-semibold">Kalan</th>
                <th className="px-3 py-3 font-semibold">İade tutarı</th>
                <th className="px-3 py-3 text-right font-semibold">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {b2cRefundManagement.refundableItems.map((item) => (
                <tr key={item.providerTransactionId}>
                  <td className="px-3 py-3">
                    <p className="font-medium text-gray-900">{item.orderId}</p>
                    <p className="mt-1 text-xs text-gray-500">Ürün: {item.itemId}</p>
                    <p className="mt-1 text-[11px] text-gray-400">{item.providerTransactionId}</p>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                    {formatSellerCurrency(item.originalPaidAmount, item.currency)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-gray-600">
                    {formatSellerCurrency(item.reservedOrRefundedAmount, item.currency)}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums text-gray-950">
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
                      className="w-32 border border-gray-300 px-2 py-2 text-right tabular-nums outline-none focus:border-green-600"
                      aria-label={`B2C iade tutarı ${item.orderId} ${item.itemId}`}
                    />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      disabled={b2cRefundBusyId !== null}
                      onClick={() => void handleCreateB2CRefund(item)}
                      className="border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {b2cRefundBusyId === item.providerTransactionId ? "İşleniyor…" : "Ürünü iade et"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">B2C iade geçmişi</h3>
        {b2cRefundLoading ? (
          <p className="py-4 text-sm text-gray-500">İade geçmişi yükleniyor…</p>
        ) : !b2cRefundManagement || b2cRefundManagement.refundHistory.length === 0 ? (
          <p className="py-4 text-sm text-gray-500">Henüz B2C iade denemesi bulunmuyor.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-3 font-semibold">Sipariş / İşlem</th>
                  <th className="px-3 py-3 text-right font-semibold">Tutar</th>
                  <th className="px-3 py-3 font-semibold">Durum</th>
                  <th className="px-3 py-3 font-semibold">iyzico referansı</th>
                  <th className="px-3 py-3 font-semibold">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {b2cRefundManagement.refundHistory.map((refund) => (
                  <tr key={refund.refundId}>
                    <td className="px-3 py-3">
                      <p className="font-medium text-gray-900">{refund.orderId}</p>
                      <p className="mt-1 text-xs text-gray-400">{refund.providerTransactionId ?? "İşlem kimliği yok"}</p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                      {formatSellerCurrency(refund.amount, refund.currency)}
                    </td>
                    <td className="px-3 py-3 text-gray-700">{refund.status}</td>
                    <td className="px-3 py-3 text-xs text-gray-500">{refund.providerReference ?? refund.errorCode ?? "—"}</td>
                    <td className="px-3 py-3 text-gray-600">{formatSellerDate(refund.createdAtUtc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>

    {/* B2B refund management */}
    <section className="space-y-5 border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">B2B iade yönetimi</h2>
          <p className="mt-1 text-sm text-gray-500">
            Yalnızca iyzico tarafından doğrulanmış B2B sipariş ödemeleri için iade oluşturun ve önceki denemeleri izleyin.
          </p>
        </div>
        <span className="text-xs text-gray-500">
          {b2bRefundManagement?.refundHistory.length ?? 0} son iade kaydı
        </span>
      </div>

      {b2bRefundNotice && (
        <div role="status" className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {b2bRefundNotice}
        </div>
      )}
      {b2bRefundError && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {b2bRefundError}
        </div>
      )}

      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">İade edilebilir B2B ödemeleri</h3>
        {b2bRefundLoading ? (
          <p className="py-6 text-sm text-gray-500">İade bakiyeleri yükleniyor...</p>
        ) : !b2bRefundManagement || b2bRefundManagement.refundablePayments.length === 0 ? (
          <p className="border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500">
            Şu anda iade edilebilir B2B ödeme bulunmuyor.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-3 font-semibold">B2B sipariş</th>
                  <th className="px-3 py-3 text-right font-semibold">Ödenen</th>
                  <th className="px-3 py-3 text-right font-semibold">İade / bekleyen</th>
                  <th className="px-3 py-3 text-right font-semibold">Kalan</th>
                  <th className="px-3 py-3 font-semibold">Yeni iade tutarı</th>
                  <th className="px-3 py-3 text-right font-semibold">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {b2bRefundManagement.refundablePayments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td className="px-3 py-3">
                      <p className="font-medium text-gray-900">{payment.purchaseOrderId}</p>
                      <p className="mt-1 text-xs text-gray-400">{formatSellerDate(payment.paymentCreatedAtUtc)}</p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                      {formatSellerCurrency(payment.originalAmount, payment.currency)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-gray-600">
                      {formatSellerCurrency(payment.reservedOrRefundedAmount, payment.currency)}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-gray-950">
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
                        className="w-32 border border-gray-300 px-2 py-2 text-right tabular-nums outline-none focus:border-green-600"
                        aria-label={`İade tutarı ${payment.purchaseOrderId}`}
                      />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        disabled={refundBusyId !== null}
                        onClick={() => void handleCreateB2BRefund(payment)}
                        className="border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {refundBusyId === payment.purchaseOrderId ? "İşleniyor..." : "İade et"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">İade geçmişi</h3>
        {b2bRefundLoading ? (
          <p className="py-4 text-sm text-gray-500">İade geçmişi yükleniyor...</p>
        ) : !b2bRefundManagement || b2bRefundManagement.refundHistory.length === 0 ? (
          <p className="py-4 text-sm text-gray-500">Henüz B2B iade denemesi bulunmuyor.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-3 font-semibold">Sipariş</th>
                  <th className="px-3 py-3 text-right font-semibold">Tutar</th>
                  <th className="px-3 py-3 font-semibold">Durum</th>
                  <th className="px-3 py-3 font-semibold">İşlem zamanı</th>
                  <th className="px-3 py-3 font-semibold">iyzico referansı</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {b2bRefundManagement.refundHistory.map((refund) => {
                  const statusStyle =
                    refund.status === "Succeeded"
                      ? "border-green-200 bg-green-50 text-green-700"
                      : refund.status === "Pending"
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-red-200 bg-red-50 text-red-700";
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
                      <td className="px-3 py-3 font-medium text-gray-800">{refund.purchaseOrderId}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                        {formatSellerCurrency(refund.amount, refund.currency)}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex border px-2 py-1 text-xs font-semibold ${statusStyle}`}>
                          {statusLabel}
                        </span>
                        {refund.errorCode && (
                          <p className="mt-1 text-xs text-red-600">{refund.errorCode}</p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-gray-600">{formatSellerDate(refund.createdAtUtc)}</td>
                      <td className="px-3 py-3 text-xs text-gray-500">{refund.providerReference ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs leading-5 text-amber-700">
        Bu ekran şu anda B2B sipariş iadelerini yönetir. B2C ürün bazlı iadeler ve Pazora Pro abonelik iadeleri bu akışta etkin değildir.
        Bekleyen iadeler bakiyeyi rezerve eder; sonuç netleşmeden aynı işlemi yeni bir anahtarla tekrar göndermeyin.
      </p>
    </section>

    {/* Loading */}
    {loading && (
      <div className="flex items-center gap-3 border border-gray-200 bg-white px-5 py-4 text-sm text-gray-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-green-700 border-t-transparent" />
        Yönetim verileri yükleniyor...
      </div>
    )}

    {/* Error */}
    {error && (
      <div
        role="alert"
        className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        <AlertCircle size={19} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold">Veriler yüklenemedi</p>
          <p className="mt-1">{error}</p>
        </div>
      </div>
    )}

    {/* Platform metrics */}
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-semibold tracking-tight text-gray-950">
          Platform performansı
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Mağaza, kullanıcı ve işletme göstergeleri
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const iconStyles = [
            "bg-green-50 text-green-700",
            "bg-blue-50 text-blue-700",
            "bg-orange-50 text-orange-700",
            "bg-violet-50 text-violet-700",
          ];

          return (
            <article
              key={stat.title}
              className="group min-w-0 border border-gray-200 bg-white transition-colors hover:border-green-300"
            >
              <div className="flex items-start justify-between gap-3 p-5 pb-0">
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center ${iconStyles[index % iconStyles.length]}`}
                >
                  <Icon size={19} />
                </div>
              </div>

              <div className="px-5 pb-5 pt-4">
                <p className="wrap-break-word text-2xl font-semibold tracking-tight text-gray-950 sm:text-3xl">
                  {loading ? "—" : stat.value}
                </p>
                <p className="mt-3 border-t border-gray-100 pt-3 text-xs leading-5 text-gray-500">
                  {loading ? "Veriler yükleniyor..." : stat.change}
                </p>
              </div>

              <div className="h-0.5 origin-left scale-x-0 bg-green-700 transition-transform duration-300 group-hover:scale-x-100" />
            </article>
          );
        })}
      </div>
    </section>

  {/* Pazora Pro — Subscription Management */}
<section className="border border-gray-200 bg-white">
  <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:p-6">
    <div className="flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-green-50 text-green-700">
        <CreditCard size={21} />
      </div>

      <div>
        <h2 className="font-semibold text-gray-950">
          Pazora Pro — Abonelik Yönetimi
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Mağaza planlarını, fiyatlandırmayı ve abonelik durumlarını yönetin.
        </p>
      </div>
    </div>

    <span className="w-fit border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
      Plan yönetimi
    </span>
  </div>

  <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:p-6">
    {sellerPlansLoading ? (
      <div className="col-span-full py-10 text-center text-sm text-gray-500">
        Planlar yükleniyor...
      </div>
    ) : sellerPlansError ? (
      <div className="col-span-full border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700">
        {sellerPlansError}
      </div>
    ) : sellerPlans.length === 0 ? (
      <div className="col-span-full border border-gray-200 bg-gray-50 p-5 text-center text-sm text-gray-500">
        Henüz tanımlanmış bir abonelik planı bulunmuyor.
      </div>
    ) : (
      sellerPlans.map((plan, index) => {
        const planCode = plan.code.toLowerCase();

        const isFree =
          plan.price === 0 ||
          planCode.includes("free") ||
          planCode.includes("ücretsiz");

        const isAnnual =
          planCode.includes("annual") ||
          planCode.includes("yearly") ||
          planCode.includes("year");

        const features = isFree
          ? [
              "Ürün ve stok yönetimi",
              "Sipariş yönetimi",
              "Temel mağaza araçları",
            ]
          : [
              "Gelişmiş satış analizleri",
              "Detaylı ve dışa aktarılabilir raporlar",
              "Gelişmiş stok analizleri",
            ];

        return (
          <div
            key={plan.id}
            className={`flex flex-col border p-5 ${
              index === 1
                ? "border-green-600 bg-green-50/40"
                : "border-gray-200 bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-950">
                  {plan.name}
                </h3>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  {isFree
                    ? "Standart mağaza yönetimi"
                    : isAnnual
                      ? "Uzun vadeli kullanım için"
                      : "Mağaza yönetimi için gelişmiş özellikler"}
                </p>
              </div>

              {isAnnual && (
                <span className="shrink-0 bg-green-700 px-2 py-1 text-[10px] font-semibold text-white">
                  YILLIK
                </span>
              )}
            </div>

            <div className="mt-5">
              <p className="text-lg font-semibold text-green-800">
                {isFree
                  ? "Ücretsiz"
                  : formatSellerCurrency(plan.price, plan.currency)}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {plan.durationDays === 0
                  ? "Süresiz"
                  : `${plan.durationDays} gün`}
              </p>
            </div>

            <div className="my-5 border-t border-gray-200" />

            <ul className="flex-1 space-y-3">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-sm leading-5 text-gray-600"
                >
                  <span className="mt-1 h-2 w-2 shrink-0 bg-green-600" />
                  {feature}
                </li>
              ))}
            </ul>

          <div className="mt-6 space-y-3">
  <div
    className={`border px-3 py-2 text-center text-xs font-medium ${
      plan.isActive
        ? "border-green-200 bg-green-50 text-green-800"
        : "border-gray-200 bg-gray-50 text-gray-500"
    }`}
  >
    {plan.isActive ? "Aktif Plan" : "Pasif Plan"}
  </div>

  <button
    type="button"
    onClick={() => handleEditSellerPlan(plan)}
    className="flex w-full cursor-pointer items-center justify-center gap-2 border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-green-700 hover:bg-green-50 hover:text-green-800"
  >
    <Pencil size={16} />
    Düzenle
  </button>
</div>
          </div>
        );
      })
    )}
  </div>

  <div className="border-t border-gray-100 bg-green-50/50 p-5 sm:px-6">
    <div className="flex items-start gap-3">
      <Info size={18} className="mt-0.5 shrink-0 text-green-700" />
      <p className="text-sm leading-6 text-gray-600">
        Plan bilgileri ve fiyatlar sunucudan yüklenmektedir.
        Ücretli özellikler yalnızca sunucu tarafında doğrulanmış
        ödeme sonrasında etkinleştirilir.
      </p>
    </div>
  </div>
</section>

{/* Edit Seller Plan Modal */}
{editingSellerPlan && (
  <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg border border-gray-200 bg-white shadow-2xl">

      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">
            Abonelik Planını Düzenle
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Plan bilgilerini ve fiyatlandırmayı güncelleyin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditingSellerPlan(null)}
          className="p-2 cursor-pointer text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-5 p-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Plan Adı
          </label>
          <input
            type="text"
            value={sellerPlanForm.name}
            onChange={(e) =>
              setSellerPlanForm({
                ...sellerPlanForm,
                name: e.target.value,
              })
            }
            className="w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-700"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Fiyat (TRY)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={sellerPlanForm.price}
            onChange={(e) =>
              setSellerPlanForm({
                ...sellerPlanForm,
                price: Number(e.target.value),
              })
            }
            className="w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-700"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Abonelik Süresi (Gün)
          </label>
          <input
            type="number"
            min="0"
            value={sellerPlanForm.durationDays}
            onChange={(e) =>
              setSellerPlanForm({
                ...sellerPlanForm,
                durationDays: Number(e.target.value),
              })
            }
            className="w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-700"
          />
          <p className="mt-1 text-xs text-gray-500">
            Ücretsiz ve süresiz planlar için 0 kullanın.
          </p>
        </div>

        <label className="flex cursor-pointer items-center justify-between border border-gray-200 p-4">
          <div>
            <p className="text-sm font-medium text-gray-900">
              Plan Durumu
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Planın yeni abonelikler için kullanılabilirliğini belirler.
            </p>
          </div>

          <input
            type="checkbox"
            checked={sellerPlanForm.isActive}
            onChange={(e) =>
              setSellerPlanForm({
                ...sellerPlanForm,
                isActive: e.target.checked,
              })
            }
            className="h-5 w-5 accent-green-700"
          />
        </label>
      </div>

      <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
        <button
          type="button"
          onClick={() => setEditingSellerPlan(null)}
          disabled={savingSellerPlan}
          className="border cursor-pointer border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          Vazgeç
        </button>

        <button
          type="button"
          onClick={handleSaveSellerPlan}
          disabled={
            savingSellerPlan ||
            !sellerPlanForm.name.trim() ||
            sellerPlanForm.price < 0 ||
            sellerPlanForm.durationDays < 0
          }
          className="flex cursor-pointer items-center gap-2 bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {savingSellerPlan ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
        </button>
      </div>
    </div>
  </div>
)}
<section className="mt-6 border border-gray-200 bg-white">
  <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:px-6">
    <div>
      <h2 className="font-semibold text-gray-950">
        Mağaza Abonelikleri
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Mağaza planlarını ve abonelik durumlarını takip edin.
      </p>
    </div>

    <span className="w-fit border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
      API bağlantısı aktif
    </span>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full min-w-180 text-left text-sm">
      <thead className="bg-green-50/70 text-xs font-semibold uppercase tracking-wide text-green-900">
        <tr>
          <th className="px-6 py-4">Mağaza</th>
          <th className="px-6 py-4">Abonelik Planı</th>
          <th className="px-6 py-4">Durum</th>
          <th className="px-6 py-4">Bitiş Tarihi</th>
          <th className="px-6 py-4">Başlangıç Tarihi</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-gray-100">
        {sellerPlansLoading ? (
          <tr>
            <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
              Abonelikler yükleniyor...
            </td>
          </tr>
        ) : sellerPlansError ? (
          <tr>
            <td colSpan={5} className="px-6 py-12 text-center text-sm text-red-600">
              Abonelik verileri yüklenemedi.
            </td>
          </tr>
        ) : sellerSubscriptions.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center bg-green-50 text-green-700">
                <Store size={22} />
              </div>

              <p className="mt-4 font-medium text-gray-900">
                Henüz mağaza aboneliği bulunmuyor
              </p>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                Yeni mağaza abonelikleri oluşturulduğunda mağaza,
                plan, durum ve tarih bilgileri burada gösterilecektir.
              </p>
            </td>
          </tr>
        ) : (
          sellerSubscriptions.map((subscription) => {
            const status = subscription.status.toLowerCase();

            const statusStyle =
              status === "active"
                ? "border-green-200 bg-green-50 text-green-700"
                : status === "pending"
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : status === "failed"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-gray-200 bg-gray-50 text-gray-600";

            return (
              <tr
                key={subscription.id}
                className="transition-colors hover:bg-gray-50/70"
              >
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">
                    {subscription.businessName}
                  </div>
                  <div className="mt-1 text-xs text-gray-400">
                    {subscription.businessId}
                  </div>
                </td>

                <td className="px-6 py-4">
                  <div className="font-medium text-gray-800">
                    {subscription.planName}
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    {formatSellerCurrency(
                      subscription.planPrice,
                      subscription.currency
                    )}
                  </div>
                </td>

                <td className="px-6 py-4">
                  <span
                    className={`inline-flex border px-2.5 py-1 text-xs font-semibold ${statusStyle}`}
                  >
                    {getSellerSubscriptionStatus(subscription.status)}
                  </span>
                </td>

                <td className="px-6 py-4 text-gray-600">
                  {formatSellerDate(subscription.expiresAt)}
                </td>

                <td className="px-6 py-4 text-gray-600">
                  {formatSellerDate(subscription.startedAt)}
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>

  <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/60 px-5 py-3 sm:px-6">
    <p className="text-xs text-gray-500">
      Toplam abonelik: {sellerSubscriptions.length}
    </p>

    <p className="text-xs text-gray-500">
      Gerçek zamanlı API verileri
    </p>
  </div>
</section>


    {/* Operations and inventory */}
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="min-w-0 border border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5 sm:px-6">
          <div>
            <h2 className="font-semibold text-gray-950">
              Operasyon özeti
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Sipariş ve teslimat durumu
            </p>
          </div>
          <ShoppingBag size={21} className="text-green-700" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          {[
            {
              label: "İşleme alınan siparişler",
              value: dashboard?.processingOrders ?? 0,
              icon: Clock3,
              color: "text-blue-700",
            },
            {
              label: "Teslim edilen siparişler",
              value: dashboard?.deliveredOrders ?? 0,
              icon: CheckCircle2,
              color: "text-green-700",
            },
            {
              label: "Kargoya verilen siparişler",
              value: dashboard?.shippedOrders ?? 0,
              icon: Truck,
              color: "text-gray-600",
            },
            {
              label: "Ödeme bekleyen siparişler",
              value: dashboard?.pendingPaymentOrders ?? 0,
              icon: CreditCard,
              color: "text-orange-700",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="border-b border-gray-100 p-5 last:border-b-0 sm:p-6 odd:sm:border-r nth-[n+3]:sm:border-b-0"
              >
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Icon size={16} className={item.color} />
                  {item.label}
                </div>
                <p className="mt-4 text-2xl font-semibold tabular-nums text-gray-950">
                  {loading ? "—" : item.value.toLocaleString("tr-TR")}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 border border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5 sm:px-6">
          <div>
            <h2 className="font-semibold text-gray-950">
              Stok durumu
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Ürün envanteri göstergeleri
            </p>
          </div>
          <Boxes size={21} className="text-green-700" />
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {[
            {
              label: "Aktif ürünler",
              value: dashboard?.activeProducts ?? 0,
              color: "bg-green-700",
              text: "text-gray-950",
            },
            {
              label: "Düşük stoklu ürünler",
              value: dashboard?.lowStockProducts ?? 0,
              color: "bg-orange-500",
              text: "text-orange-700",
            },
            {
              label: "Stokta olmayan ürünler",
              value: dashboard?.outOfStockProducts ?? 0,
              color: "bg-red-500",
              text: "text-red-700",
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-600">{item.label}</span>
                <span className={`font-semibold tabular-nums ${item.text}`}>
                  {loading ? "—" : item.value.toLocaleString("tr-TR")}
                </span>
              </div>
              <div className="mt-3 h-1.5 bg-gray-100">
                <div
                  className={`h-full ${item.color}`}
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

          <div className="border-t border-gray-100 pt-5">
            <div className="flex items-start gap-3">
              <Store size={19} className="mt-0.5 text-green-700" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Aktif mağazalar
                </p>
                <p className="mt-1 text-sm leading-5 text-gray-500">
                  {loading
                    ? "Mağaza verileri yükleniyor..."
                    : `${(dashboard?.activeBusinesses ?? 0).toLocaleString("tr-TR")} mağaza platformda hizmet veriyor.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Payment performance */}
    <section className="border border-gray-200 bg-white">
      <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h2 className="font-semibold text-gray-950">
            Ödeme performansı
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Mevcut sipariş ödeme göstergeleri
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-green-700">
          <CreditCard size={17} />
          Finansal görünüm
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 sm:divide-x sm:divide-gray-100">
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
            <div key={item.label} className="border-b border-gray-100 p-5 last:border-b-0 sm:border-b-0 sm:px-6 sm:py-6">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Icon size={16} className="text-green-700" />
                {item.label}
              </div>
              <p className="mt-4 text-2xl font-semibold tabular-nums text-gray-950">
                {loading ? "—" : item.value.toLocaleString("tr-TR")}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3 sm:px-6">
        <p className="text-xs leading-5 text-gray-500">
          Bu göstergeler mevcut yönetim API'sinden gelir. Pazora Pro
          abonelik gelirleri ve abonelik durumları ayrı bir API ile
          yönetilecektir.
        </p>
      </div>
    </section>
    
{/* Pazora Pro Payment History */}
<section className="mt-6 border border-gray-200 bg-white">
  <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:px-6">
    <div>
      <h2 className="font-semibold text-gray-950">
        Pazora Pro — Ödeme Geçmişi
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Mağaza aboneliklerine ait ödeme işlemlerini takip edin.
      </p>
    </div>

    <span className="w-fit border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
      Abonelik ödemeleri
    </span>
  </div>

  <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:px-6">
    <div className="border border-gray-200 p-4">
      <p className="text-sm text-gray-500">Toplam ödeme</p>
      <p className="mt-2 text-2xl font-semibold text-gray-950">
        {sellerPlansLoading ? "—" : sellerPayments.length}
      </p>
    </div>

    <div className="border border-gray-200 p-4">
      <p className="text-sm text-gray-500">Başarılı ödemeler</p>
      <p className="mt-2 text-2xl font-semibold text-green-700">
        {sellerPlansLoading
          ? "—"
          : sellerPayments.filter(
              (p) => p.status.toLowerCase() === "paid"
            ).length}
      </p>
    </div>

    <div className="border border-gray-200 p-4">
      <p className="text-sm text-gray-500">Bekleyen ödemeler</p>
      <p className="mt-2 text-2xl font-semibold text-amber-600">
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
      <thead className="bg-green-50/70 text-xs font-semibold uppercase tracking-wide text-green-900">
        <tr>
          <th className="px-6 py-4">Mağaza</th>
          <th className="px-6 py-4">Plan</th>
          <th className="px-6 py-4">Tutar</th>
          <th className="px-6 py-4">Durum</th>
          <th className="px-6 py-4">Ödeme Tarihi</th>
          <th className="px-6 py-4">Doğrulama Tarihi</th>
          <th className="px-6 py-4 text-right">İşlem</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-gray-100">
        {sellerPlansLoading ? (
          <tr>
            <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
              Ödeme kayıtları yükleniyor...
            </td>
          </tr>
        ) : sellerPlansError ? (
          <tr>
            <td colSpan={7} className="px-6 py-12 text-center text-red-600">
              Ödeme kayıtları yüklenemedi.
            </td>
          </tr>
        ) : sellerPayments.length === 0 ? (
          <tr>
            <td colSpan={7} className="px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center bg-green-50 text-green-700">
                <CreditCard size={22} />
              </div>
              <p className="mt-4 font-medium text-gray-900">
                Henüz ödeme kaydı bulunmuyor
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Mağaza abonelik ödemeleri burada listelenecektir.
              </p>
            </td>
          </tr>
        ) : (
          sellerPayments.map((payment) => {
            const status = payment.status.toLowerCase();

            const statusStyle =
              status === "paid"
                ? "border-green-200 bg-green-50 text-green-700"
                : status === "pending"
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : status === "failed"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-gray-200 bg-gray-50 text-gray-600";

            return (
              <tr key={payment.id} className="transition-colors hover:bg-gray-50/70">
                <td className="px-6 py-4">
                  <p className="font-medium text-gray-900">
                    {payment.businessName}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {payment.businessId}
                  </p>
                </td>

                <td className="px-6 py-4 text-gray-700">
                  {payment.planName}
                </td>

                <td className="px-6 py-4 font-semibold text-gray-900">
                  {formatSellerCurrency(payment.amount, payment.currency)}
                </td>

                <td className="px-6 py-4">
                  <span className={`inline-flex border px-2.5 py-1 text-xs font-semibold ${statusStyle}`}>
                    {getSellerPaymentStatus(payment.status)}
                  </span>
                </td>

                <td className="px-6 py-4 text-gray-600">
                  {formatSellerDate(payment.createdAt)}
                </td>

                <td className="px-6 py-4 text-gray-600">
                  {payment.verifiedAt
                    ? formatSellerDate(payment.verifiedAt)
                    : "—"}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    disabled={payment.status.toLowerCase() !== "paid" || sellerPlanRefundBusyId !== null}
                    onClick={() => void handleCreateSellerPlanRefund(payment)}
                    className="border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {sellerPlanRefundBusyId === payment.id ? "İşleniyor…" :
                      payment.status.toLowerCase() === "refunded" ? "İade edildi" : "Tam iade"}
                  </button>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>

  <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3 sm:px-6">
    <p className="text-xs text-gray-500">
      Toplam kayıt: {sellerPayments.length} · Pazora Pro abonelik ödemeleri
    </p>
  </div>
</section>

<section className="space-y-4 border border-gray-200 bg-white p-5 sm:p-6">
  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
    <div>
      <h2 className="text-lg font-semibold text-gray-950">Pazora Pro iade geçmişi</h2>
      <p className="mt-1 text-sm text-gray-500">
        Tamamı iyzico tarafından onaylanan Pro ödeme iadeleri ve erişim iptalleri.
      </p>
    </div>
    <span className="text-xs text-gray-500">{sellerPlanRefunds.length} iade kaydı</span>
  </div>
  {sellerPlanRefundNotice && (
    <div role="status" className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
      {sellerPlanRefundNotice}
    </div>
  )}
  {sellerPlanRefundError && (
    <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {sellerPlanRefundError}
    </div>
  )}
  {sellerPlanRefundLoading ? (
    <p className="py-5 text-sm text-gray-500">Pazora Pro iade kayıtları yükleniyor…</p>
  ) : sellerPlanRefunds.length === 0 ? (
    <p className="py-5 text-sm text-gray-500">Henüz Pazora Pro iadesi bulunmuyor.</p>
  ) : (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-3 py-3 font-semibold">Mağaza</th>
            <th className="px-3 py-3 text-right font-semibold">Tutar</th>
            <th className="px-3 py-3 font-semibold">Durum</th>
            <th className="px-3 py-3 font-semibold">iyzico referansı</th>
            <th className="px-3 py-3 font-semibold">Tarih</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sellerPlanRefunds.map((refund) => (
            <tr key={refund.id}>
              <td className="px-3 py-3">
                <p className="font-medium text-gray-900">{refund.businessName}</p>
                <p className="mt-1 text-xs text-gray-400">{refund.sellerPlanPaymentId}</p>
              </td>
              <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                {formatSellerCurrency(refund.amount, refund.currency)}
              </td>
              <td className="px-3 py-3 text-gray-700">{refund.status}</td>
              <td className="px-3 py-3 text-xs text-gray-500">{refund.providerReference ?? refund.errorCode ?? "—"}</td>
              <td className="px-3 py-3 text-gray-600">{formatSellerDate(refund.createdAtUtc)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>

  </div>
);


}