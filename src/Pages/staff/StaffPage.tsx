import { useCallback, useEffect, useState } from "react";
import StaffMembersTable from "../../components/staff/StaffMembersTable";
import StaffActivityHistory from "../../components/staff/StaffActivityHistory";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Crown,
  ShieldCheck,
  X,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import Modal from "../../shared/ui/Modal";
import { Input, Select } from "../../shared/ui/Input";
import { Banner, Skeleton } from "../../shared/ui/States";
import { getUserId } from "../../api/auth.storage";
import {
  getMyBusinesses,
  getBusinessMembers,
  getAvailableBusinessMembers,
  addBusinessMember,
  changeBusinessMemberRole,
  removeBusinessMember,
  getSellerPlanFeatures,
  getBusinessActivityLogs,
  getBusinessMemberPermissions,
  setBusinessMemberPermission,
  type BusinessMemberPermission,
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
  const status = (error as { response?: { status?: number } })?.response?.status;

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
  const [availableMembers, setAvailableMembers] = useState<AvailableBusinessMember[]>([]);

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
  const [permissionMember, setPermissionMember] = useState<BusinessMember | null>(null);
  const [permissionRows, setPermissionRows] = useState<BusinessMemberPermission[]>([]);
  const [permissionLoading, setPermissionLoading] = useState(false);
  const [permissionSaving, setPermissionSaving] = useState<string | null>(null);

  const [activityLogs, setActivityLogs] = useState<BusinessActivityLogItem[]>([]);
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
      const result = await getBusinessActivityLogs(id, page, activityPageSize);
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

  const openPermissions = async (member: BusinessMember) => {
    setPermissionMember(member);
    setPermissionRows([]);
    setPermissionLoading(true);
    setError("");

    try {
      const rows = await getBusinessMemberPermissions(businessId, member.userId);
      setPermissionRows(rows);
    } catch (err) {
      setError(getErrorMessage(err));
      setPermissionMember(null);
    } finally {
      setPermissionLoading(false);
    }
  };

  const handlePermissionChange = async (permission: string, value: string) => {
    if (!permissionMember) return;
    const isGranted = value === "inherit" ? null : value === "allow";
    setPermissionSaving(permission);
    setError("");

    try {
      await setBusinessMemberPermission(
        businessId,
        permissionMember.userId,
        permission,
        isGranted
      );
      setPermissionRows((current) =>
        current.map((row) =>
          row.permission === permission ? { ...row, isGranted } : row
        )
      );
      setNotice("Personel yetkisi güncellendi.");
      void loadActivityLogs(businessId, 1);
    } catch (err) {
      setError(getErrorMessage(err));
      try {
        const rows = await getBusinessMemberPermissions(businessId, permissionMember.userId);
        setPermissionRows(rows);
      } catch {
        // Keep the last known permission values if the refresh also fails.
      }
    } finally {
      setPermissionSaving(null);
    }
  };

  const permissionLabels: Record<string, string> = {
    "Products.View": "Ürünleri görüntüleme",
    "Products.Create": "Ürün oluşturma",
    "Products.Update": "Ürün düzenleme",
    "Products.Delete": "Ürün silme",
    "Products.Deactivate": "Ürünleri pasifleştirme",
    "Products.Activate": "Ürünleri etkinleştirme",
    "Products.ManageStock": "Stok yönetimi",
    "Categories.View": "Kategorileri görüntüleme",
    "Categories.Create": "Kategori oluşturma",
    "Categories.Update": "Kategori düzenleme",
    "Categories.Delete": "Kategori silme",
    "Categories.Activate": "Kategorileri etkinleştirme",
    "Categories.Deactivate": "Kategorileri pasifleştirme",
    "Orders.View": "Siparişleri görüntüleme",
    "Orders.Manage": "Siparişleri yönetme",
    "Orders.Cancel": "Sipariş iptal etme",
    "Orders.Deliver": "Teslimat işlemleri",
    "Cart.View": "Sepeti görüntüleme",
    "Cart.Manage": "Sepeti yönetme",
    "Payments.View": "Ödemeleri görüntüleme",
    "Payments.Manage": "Ödeme işlemlerini yönetme",
    "Subscriptions.View": "Abonelikleri görüntüleme",
    "Subscriptions.Create": "Abonelik oluşturma",
    "Subscriptions.Update": "Abonelik düzenleme",
    "Subscriptions.Skip": "Teslimatı erteleme",
    "Subscriptions.Cancel": "Abonelik iptali",
    "Subscriptions.GenerateOrder": "Abonelik siparişi oluşturma",
    "Branches.View": "Şubeleri görüntüleme",
    "Branches.Manage": "Şubeleri yönetme",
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
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        eyebrow="Mağaza Yönetimi"
        title="Personel Yönetimi"
        description="Mağazanızın ekibini, çalışanlarını ve görevlerini yönetin."
        actions={
          <Button
            icon={<UserPlus size={17} />}
            onClick={openAddModal}
            disabled={!businessId || loading}
          >
            Personel Ekle
          </Button>
        }
      />

      {businesses.length > 0 && (
        <Select
          label="Mağaza:"
          value={businessId}
          onChange={(event) => setBusinessId(event.target.value)}
          options={businesses.map((business) => ({ value: business.id, label: business.name }))}
          containerClassName="max-w-sm"
        />
      )}

      {error && (
        <Banner
          tone="danger"
          action={
            <button onClick={() => setError("")} aria-label="Kapat">
              <X size={17} aria-hidden="true" />
            </button>
          }
        >
          {error}
        </Banner>
      )}

      {notice && (
        <Banner
          tone="ok"
          action={
            <button onClick={() => setNotice("")} aria-label="Kapat">
              <X size={17} aria-hidden="true" />
            </button>
          }
        >
          {notice}
        </Banner>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Toplam Personel"
          value={loading ? "—" : String(members.length)}
          hint="Mağazanıza kayıtlı çalışanlar"
          icon={Users}
        />
        <StatCard
          label="Aktif Personel"
          value={loading ? "—" : String(activeCount)}
          hint="Aktif mağaza üyeleri"
          icon={CheckCircle2}
          tone="pine"
        />
        <StatCard
          label="Pasif Personel"
          value={loading ? "—" : String(inactiveCount)}
          hint="Pasif mağaza üyeleri"
          icon={ShieldCheck}
          tone="warn"
        />
      </section>

      {!loading && (
        advancedStaff ? (
          <div className="rounded-2xl border border-pine-200 bg-pine-50/70 p-5">
            <div className="flex items-start gap-3">
              <span className="rounded-[10px] bg-pine-100 p-2 text-pine-700">
                <Crown size={20} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-ink">Gelişmiş personel yönetimi aktif</h3>
                <p className="mt-1 text-sm text-ink-muted">
                  PRO planınızın gelişmiş personel yönetimi özelliği hesabınızda etkin.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-warn/25 bg-warn-soft/60 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="rounded-[10px] bg-warn-soft p-2 text-warn">
                <Crown size={20} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-ink">Gelişmiş personel yönetimini keşfedin</h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Daha kapsamlı ekip ve yetki yönetimi özellikleri için PRO planına geçin.
                </p>
              </div>
            </div>

            <Link to="/seller-plans" className="inline-flex shrink-0">
              <Button>PRO Planını İncele</Button>
            </Link>
          </div>
        )
      )}

      {advancedStaff && (
        <StaffActivityHistory
          logs={activityLogs}
          loading={activityLoading}
          totalCount={activityTotalCount}
          page={activityPage}
          pageSize={activityPageSize}
          onPageChange={(page) => void loadActivityLogs(businessId, page)}
        />
      )}

      <Card>
        <div className="flex flex-col justify-between gap-4 border-b border-line p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">Mağaza Ekibiniz</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Mağazanızda görev alan kişileri görüntüleyin.
            </p>
          </div>

          <div className="w-full sm:max-w-xs">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rol veya kullanıcı ID ara..."
              leadingIcon={<Search size={16} />}
              aria-label="Personel ara"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3 p-5">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-16 rounded-[12px]" />
            ))}
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-ink-faint">
              <Users size={25} aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-semibold text-ink">
              {members.length === 0
                ? "Henüz personel bulunmuyor"
                : "Aramanızla eşleşen personel bulunamadı"}
            </h3>
            <p className="mt-2 text-sm text-ink-muted">
              {members.length === 0
                ? "Ekibinizi oluşturmak için ilk personelinizi ekleyebilirsiniz."
                : "Farklı bir arama terimi deneyin."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <StaffMembersTable
              members={filteredMembers}
              roleLabels={roleLabels}
              roleOptions={roleOptions}
              saving={saving}
              onRoleChange={(userId, role) => void handleRoleChange(userId, role)}
              onRemove={(userId) => void handleRemoveMember(userId)}
              canManagePermissions={advancedStaff && members.some((item) => item.role === "Owner" && item.userId === getUserId())}
              onManagePermissions={(userId) => {
                const member = members.find((item) => item.userId === userId);
                if (member) void openPermissions(member);
              }}
            />
          </div>
        )}

        <div className="flex items-center justify-between border-t border-line px-5 py-4">
          <p className="text-xs text-ink-muted">
            {filteredMembers.length} personel gösteriliyor
          </p>

          <Button
            variant="ghost"
            size="sm"
            icon={<RefreshCw size={15} className={loading ? "animate-spin" : ""} />}
            onClick={() => loadMembers(businessId)}
            disabled={loading || !businessId}
          >
            Yenile
          </Button>
        </div>
      </Card>

      <Modal
        open={permissionMember !== null}
        onClose={() => {
          if (permissionSaving) return;
          setPermissionMember(null);
          setPermissionRows([]);
        }}
        title="Personel Yetkileri"
        description={permissionMember ? `${roleLabels[permissionMember.role] ?? permissionMember.role} · ${permissionMember.userId}` : ""}
        size="xl"
        footer={
          <Button
            variant="secondary"
            onClick={() => {
              setPermissionMember(null);
              setPermissionRows([]);
            }}
            disabled={permissionSaving !== null}
          >
            Kapat
          </Button>
        }
      >
        {permissionLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-12 rounded-xl" />)}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-pine-200 bg-pine-50/60 p-4 text-sm text-ink-soft">
              <strong>Varsayılan</strong> seçeneği rolün standart yetkisini kullanır. İzin ver veya reddet seçimi yalnızca bu personel için özel kural oluşturur.
            </div>
            {Object.entries(
              permissionRows.reduce<Record<string, BusinessMemberPermission[]>>((groups, row) => {
                const category = row.permission.split(".")[0];
                (groups[category] ??= []).push(row);
                return groups;
              }, {})
            ).map(([category, rows]) => (
              <section key={category}>
                <h3 className="mb-2 text-sm font-bold text-ink">{category === "Products" ? "Ürünler" : category === "Categories" ? "Kategoriler" : category === "Orders" ? "Siparişler" : category === "Payments" ? "Ödemeler" : category === "Subscriptions" ? "Abonelikler" : category === "Branches" ? "Şubeler" : category === "Cart" ? "Sepet" : category}</h3>
                <div className="divide-y divide-line rounded-xl border border-line">
                  {rows.map((row) => (
                    <div key={row.permission} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm font-medium text-ink-soft">{permissionLabels[row.permission] ?? row.permission}</span>
                      <select
                        value={row.isGranted === null ? "inherit" : row.isGranted ? "allow" : "deny"}
                        disabled={permissionSaving !== null}
                        onChange={(event) => void handlePermissionChange(row.permission, event.target.value)}
                        className="w-full rounded-[10px] border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-pine-500 disabled:opacity-50 sm:w-44"
                        aria-label={permissionLabels[row.permission] ?? row.permission}
                      >
                        <option value="inherit">Varsayılan rol</option>
                        <option value="allow">İzin ver</option>
                        <option value="deny">Reddet</option>
                      </select>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Yeni Personel Ekle"
        description="Mağazanıza bir ekip üyesi ekleyin."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              İptal
            </Button>
            <Button
              icon={<UserPlus size={16} />}
              onClick={handleAddMember}
              disabled={
                saving ||
                availableLoading ||
                !selectedUserId ||
                availableMembers.length === 0
              }
              loading={saving}
            >
              {saving ? "Ekleniyor..." : "Personeli Ekle"}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <div>
            {availableLoading ? (
              <Skeleton className="h-10.5 rounded-[10px]" />
            ) : (
              <Select
                label="Kullanıcı"
                value={selectedUserId}
                onChange={(event) => setSelectedUserId(event.target.value)}
                options={[
                  { value: "", label: "Personel seçin" },
                  ...availableMembers.map((member) => ({
                    value: member.id,
                    label: `${member.fullName} — ${member.email}`,
                  })),
                ]}
              />
            )}

            {!availableLoading && availableMembers.length === 0 && (
              <p className="mt-2 text-xs font-medium text-warn">
                Eklenebilecek kullanıcı bulunamadı.
              </p>
            )}
          </div>

          <Select
            label="Görev / Rol"
            value={selectedRole}
            onChange={(event) => setSelectedRole(Number(event.target.value))}
            options={roleOptions}
          />
        </div>
      </Modal>
    </div>
  );
}
