
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Trash2,
  ShieldCheck,
  Crown,
  X,
  AlertCircle,
  CheckCircle2,
  BriefcaseBusiness,
} from "lucide-react";
import {
  getMyBusinesses,
  getBusinessMembers,
  getAvailableBusinessMembers,
  addBusinessMember,
  changeBusinessMemberRole,
  removeBusinessMember,
  getSellerPlanFeatures,
  getBusinessActivityLogs,
type BusinessActivityLogItem,
  type BusinessMember,
  type AvailableBusinessMember,
  type SellerPlanFeatures,
} from "../../api/businesses.api";

const roleLabels: Record<string, string> = {
  Owner: "Sahip",
  Manager: "Yönetici",
  Cashier: "Kasiyer",
  InventoryManager: "Stok Sorumlusu",
  DeliveryManager: "Teslimat Sorumlusu",
  Accountant: "Muhasebeci",
  Employee: "Çalışan",
};

const roleOptions = [
  { value: 2, label: "Yönetici" },
  { value: 3, label: "Kasiyer" },
  { value: 4, label: "Stok Sorumlusu" },
  { value: 5, label: "Teslimat Sorumlusu" },
  { value: 6, label: "Muhasebeci" },
  { value: 7, label: "Çalışan" },
];

function getErrorMessage(error: unknown): string {
  const status = (error as { response?: { status?: number } })?.response
    ?.status;

  if (status === 403) {
    return "Bu işlem için mağaza yetkiniz bulunmuyor.";
  }

  const message = (
    error as { response?: { data?: { message?: string; title?: string } } }
  )?.response?.data;

  return (
    message?.message ||
    message?.title ||
    "Bir hata oluştu. Lütfen tekrar deneyin."
  );
}


export default function StaffPage() {
  const [businesses, setBusinesses] = useState<
    Awaited<ReturnType<typeof getMyBusinesses>>
  >([]);
  const [businessId, setBusinessId] = useState("");

  const [members, setMembers] = useState<BusinessMember[]>([]);
  const [availableMembers, setAvailableMembers] = useState<
    AvailableBusinessMember[]
  >([]);

  const [features, setFeatures] = useState<SellerPlanFeatures | null>(null);

  const [loading, setLoading] = useState(true);
  const [availableLoading, setAvailableLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRole, setSelectedRole] = useState(7);

  const [activityLogs, setActivityLogs] = useState<
    BusinessActivityLogItem[]
  >([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityPage, setActivityPage] = useState(1);
  const [activityTotalCount, setActivityTotalCount] = useState(0);

  const activityPageSize = 10;

  // Declare this before any effect that uses it.
  const advancedStaff = features?.staff.advancedManagement === true;

  const loadActivityLogs = useCallback(async (id: string, page = 1) => {
    if (!id) return;

    setActivityLoading(true);

    try {
      const result = await getBusinessActivityLogs(
        id,
        page,
        activityPageSize
      );

      setActivityLogs(result.items);
      setActivityPage(result.page);
      setActivityTotalCount(result.totalCount);
    } catch (err) {
      setActivityLogs([]);
      setActivityTotalCount(0);
      setError(getErrorMessage(err));
    } finally {
      setActivityLoading(false);
    }
  }, []);

  const loadMembers = useCallback(async (id: string) => {
    if (!id) return;

    setLoading(true);
    setError("");

    try {
      const [memberData, planFeatures] = await Promise.all([
        getBusinessMembers(id),
        getSellerPlanFeatures(id),
      ]);

      setMembers(memberData);
      setFeatures(planFeatures);
    } catch (err) {
      setError(getErrorMessage(err));
      setMembers([]);
      setFeatures(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadBusinesses() {
      try {
        const result = await getMyBusinesses();

        if (!mounted) return;

        setBusinesses(result);

        if (result.length > 0) {
          setBusinessId(result[0].id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        if (mounted) {
          setError(getErrorMessage(err));
          setLoading(false);
        }
      }
    }

    loadBusinesses();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (businessId) {
      loadMembers(businessId);
    }
  }, [businessId, loadMembers]);

  useEffect(() => {
    setActivityLogs([]);
    setActivityPage(1);
    setActivityTotalCount(0);

    if (businessId && advancedStaff) {
      loadActivityLogs(businessId, 1);
    }
  }, [businessId, advancedStaff, loadActivityLogs]);


  useEffect(() => {
    if (businessId) {
      loadMembers(businessId);
    }
  }, [businessId, loadMembers]);

  const openAddModal = async () => {
    setShowAddModal(true);
    setSelectedUserId("");
    setSelectedRole(7);
    setAvailableLoading(true);

    try {
      const result = await getAvailableBusinessMembers(businessId);
      setAvailableMembers(result);
    } catch (err) {
      setError(getErrorMessage(err));
      setAvailableMembers([]);
    } finally {
      setAvailableLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!businessId || !selectedUserId) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await addBusinessMember({
        businessId,
        userId: selectedUserId,
        role: selectedRole,
      });

      setShowAddModal(false);
      setNotice("Çalışan mağazanıza başarıyla eklendi.");
      await loadMembers(businessId);
      await loadActivityLogs(businessId, 1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (userId: string, role: number) => {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await changeBusinessMemberRole(businessId, userId, role);
      setNotice("Çalışan rolü güncellendi.");
      await loadMembers(businessId);
    } catch (err) {
      setError(getErrorMessage(err));
      await loadMembers(businessId);
      await loadActivityLogs(businessId, 1);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    const confirmed = window.confirm(
      "Bu çalışanı mağazadan kaldırmak istediğinize emin misiniz?"
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await removeBusinessMember(businessId, userId);
      setNotice("Çalışan mağazadan kaldırıldı.");
      await loadMembers(businessId);
      await loadActivityLogs(businessId, 1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const filteredMembers = members.filter((member) => {
    const role = roleLabels[member.role] || member.role;

    return (
      role.toLowerCase().includes(search.toLowerCase()) ||
      member.userId.toLowerCase().includes(search.toLowerCase())
    );
  });

  const activeCount = members.filter((member) => member.isActive).length;
  const inactiveCount = members.length - activeCount;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-700">
              <BriefcaseBusiness size={16} />
              Mağaza Yönetimi
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Personel Yönetimi
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Mağazanızın ekibini, çalışanlarını ve görevlerini yönetin.
            </p>
          </div>

          <button
            onClick={openAddModal}
            disabled={!businessId || loading}
            className="inline-flex items-center justify-center gap-2 bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserPlus size={18} />
            Personel Ekle
          </button>
        </div>

        {/* Store selector */}
        {businesses.length > 0 && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="text-sm font-semibold text-slate-700">
              Mağaza:
            </label>

            <select
              value={businessId}
              onChange={(event) => setBusinessId(event.target.value)}
              className="w-full max-w-sm border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-600"
            >
              {businesses.map((business) => (
                <option key={business.id} value={business.id}>
                  {business.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-auto"
              aria-label="Kapat"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {notice && (
          <div className="flex items-center gap-3 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={18} />
            {notice}
            <button
              onClick={() => setNotice("")}
              className="ml-auto"
              aria-label="Kapat"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Toplam Personel
              </span>
              <Users className="text-emerald-700" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? "—" : members.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Mağazanıza kayıtlı çalışanlar
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Aktif Personel
              </span>
              <CheckCircle2 className="text-emerald-700" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? "—" : activeCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Aktif mağaza üyeleri
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Pasif Personel
              </span>
              <ShieldCheck className="text-amber-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? "—" : inactiveCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Pasif mağaza üyeleri
            </p>
          </div>
        </div>

        {/* PRO feature */}
        {!loading && (
          advancedStaff ? (
            <div className="border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="flex items-start gap-3">
                <div className="bg-emerald-100 p-2 text-emerald-800">
                  <Crown size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Gelişmiş personel yönetimi aktif
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    PRO planınızın gelişmiş personel yönetimi özelliği
                    hesabınızda etkin.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 border border-amber-200 bg-amber-50/70 p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="bg-amber-100 p-2 text-amber-700">
                  <Crown size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Gelişmiş personel yönetimini keşfedin
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Daha kapsamlı ekip ve yetki yönetimi özellikleri için PRO
                    planına geçin.
                  </p>
                </div>
              </div>

              <a
                href="/seller-plans"
                className="shrink-0 bg-green-800 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                PRO Planını İncele
              </a>
            </div>
          )
        )}

{advancedStaff && (
  <section className="mt-6 border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Personel İşlem Geçmişi
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Mağazanızdaki personel işlemlerini takip edin.
        </p>
      </div>

      <span className="text-sm text-slate-500">
        Toplam {activityTotalCount} işlem
      </span>
    </div>

    {activityLoading ? (
      <div className="py-8 text-center text-sm text-slate-500">
        İşlem geçmişi yükleniyor...
      </div>
    ) : activityLogs.length === 0 ? (
      <div className="border border-dashed border-slate-200 py-8 text-center">
        <p className="text-sm text-slate-500">
          Henüz kaydedilmiş bir personel işlemi bulunmuyor.
        </p>
      </div>
    ) : (
      <>
        <div className="divide-y divide-slate-100">
          {activityLogs.map((log) => {
            const actionLabels: Record<string, string> = {
              MemberAdded: "Personel eklendi",
              MemberRemoved: "Personel kaldırıldı",
              MemberRoleChanged: "Personel rolü değiştirildi",
              MemberPermissionChanged: "Personel izni güncellendi",
            };

            return (
              <div
                key={log.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {actionLabels[log.action] || log.action}
                  </p>

                  <p className="mt-1 text-sm text-slate-600">
                    {log.description}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    İşlemi yapan: {log.actorUserId.slice(0, 8)}
                    {log.targetUserId && (
                      <> · İlgili personel: {log.targetUserId.slice(0, 8)}</>
                    )}
                  </p>
                </div>

                <time className="shrink-0 text-xs text-slate-400">
                  {new Date(log.createdAt).toLocaleString("tr-TR")}
                </time>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">
            Sayfa {activityPage} / {Math.max(1, Math.ceil(activityTotalCount / activityPageSize))}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={activityPage <= 1 || activityLoading}
              onClick={() => loadActivityLogs(businessId, activityPage - 1)}
              className="border border-slate-200 px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Önceki
            </button>

            <button
              type="button"
              disabled={
                activityPage * activityPageSize >= activityTotalCount ||
                activityLoading
              }
              onClick={() => loadActivityLogs(businessId, activityPage + 1)}
              className="border border-slate-200 px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sonraki
            </button>
          </div>
        </div>
      </>
    )}
  </section>
)}


        {/* Members */}
        <div className="border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Mağaza Ekibiniz
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Mağazanızda görev alan kişileri görüntüleyin.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rol veya kullanıcı ID ara..."
                className="w-full border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse bg-slate-100"
                />
              ))}
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center bg-slate-100 text-slate-400">
                <Users size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                {members.length === 0
                  ? "Henüz personel bulunmuyor"
                  : "Aramanızla eşleşen personel bulunamadı"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {members.length === 0
                  ? "Ekibinizi oluşturmak için ilk personelinizi ekleyebilirsiniz."
                  : "Farklı bir arama terimi deneyin."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-175 text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Personel</th>
                    <th className="px-5 py-4 font-semibold">Rol</th>
                    <th className="px-5 py-4 font-semibold">Durum</th>
                    <th className="px-5 py-4 font-semibold">Katılma Tarihi</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      İşlemler
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map((member) => (
                    <tr
                      key={member.userId}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-emerald-50 font-bold text-emerald-800">
                            {member.role === "Owner" ? (
                              <Crown size={18} />
                            ) : (
                              <Users size={18} />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {member.role === "Owner"
                                ? "Mağaza Sahibi"
                                : "Personel"}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {member.userId}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-slate-700">
                          {roleLabels[member.role] || member.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold ${
                            member.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 ${
                              member.isActive
                                ? "bg-emerald-600"
                                : "bg-slate-400"
                            }`}
                          />
                          {member.isActive ? "Aktif" : "Pasif"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {new Date(member.joinedAt).toLocaleDateString("tr-TR")}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {member.role !== "Owner" && (
                            <>
                              <select
                                value={
                                  roleOptions.find(
                                    (option) =>
                                      option.label === roleLabels[member.role]
                                  )?.value ?? 7
                                }
                                disabled={saving}
                                onChange={(event) =>
                                  handleRoleChange(
                                    member.userId,
                                    Number(event.target.value)
                                  )
                                }
                                className="max-w-40 border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-emerald-600 disabled:opacity-50"
                                aria-label="Personel rolü"
                              >
                                {roleOptions.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>

                              <button
                                onClick={() =>
                                  handleRemoveMember(member.userId)
                                }
                                disabled={saving}
                                title="Personeli kaldır"
                                className="p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              >
                                <Trash2 size={17} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">
              {filteredMembers.length} personel gösteriliyor
            </p>

            <button
              onClick={() => loadMembers(businessId)}
              disabled={loading || !businessId}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-emerald-700 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Yenile
            </button>
          </div>
        </div>
      </div>

      {/* Add member modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-lg border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Yeni Personel Ekle
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Mağazanıza bir ekip üyesi ekleyin.
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Kapat"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Kullanıcı
                </label>

                {availableLoading ? (
                  <div className="h-11 animate-pulse bg-slate-100" />
                ) : (
                  <select
                    value={selectedUserId}
                    onChange={(event) =>
                      setSelectedUserId(event.target.value)
                    }
                    className="w-full border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-600"
                  >
                    <option value="">Personel seçin</option>
                    {availableMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.fullName} — {member.email}
                      </option>
                    ))}
                  </select>
                )}

                {!availableLoading && availableMembers.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    Eklenebilecek kullanıcı bulunamadı.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Görev / Rol
                </label>

                <select
                  value={selectedRole}
                  onChange={(event) =>
                    setSelectedRole(Number(event.target.value))
                  }
                  className="w-full border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-600"
                >
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 p-5">
              <button
                onClick={() => setShowAddModal(false)}
                className="border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                İptal
              </button>

              <button
                onClick={handleAddMember}
                disabled={
                  saving ||
                  availableLoading ||
                  !selectedUserId ||
                  availableMembers.length === 0
                }
                className="inline-flex items-center gap-2 bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <UserPlus size={16} />
                {saving ? "Ekleniyor..." : "Personeli Ekle"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
