import { useEffect, useState } from "react";
import {
  Store,
  Plus,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import Modal from "../../shared/ui/Modal";
import { Input, Select, Textarea } from "../../shared/ui/Input";
import { Banner, EmptyState, Skeleton } from "../../shared/ui/States";
import { getBusinessStatusView, statusToneClass } from "../../shared/lib/status";
import { formatDate, formatShortId } from "../../shared/lib/format";
import { BUSINESS_TYPES, MERCHANT_TYPES } from "../../shared/lib/business-types";
import {
  getMyBusinesses,
  createBusiness,
  type Business,
} from "../../api/businesses.api";

const emptyForm = {
  name: "",
  type: 1,
  merchantType: 1,
  legalName: "",
  identityNumber: "",
  taxNumber: "",
  taxOffice: "",
  email: "",
  phoneNumber: "",
  address: "",
  city: "",
  country: "Türkiye",
  iban: "",
};

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const isSellerApplication = location.pathname === "/seller/register";

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(location.pathname === "/seller/register");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [form, setForm] = useState(emptyForm);

  const handleCreateBusiness = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setCreateError("");
    setIsCreating(true);

    try {
      await createBusiness({
        ...form,
        identityNumber: form.identityNumber.trim() || null,
        taxNumber: form.taxNumber.trim() || null,
        taxOffice: form.taxOffice.trim() || null,
      });

      const updatedBusinesses = await getMyBusinesses();
      setBusinesses(updatedBusinesses);

      setIsCreateModalOpen(false);
      setForm(emptyForm);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "İşletme oluşturulamadı.";

      setCreateError(message);
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const data = await getMyBusinesses();
        setBusinesses(data);
      } catch {
        setError("Mağazalar yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    }

    loadBusinesses();
  }, []);

  const activeBusinesses = businesses.filter(
    (business) => business.status.toLowerCase() === "active"
  ).length;

  const pendingBusinesses = businesses.filter(
    (business) => business.status.toLowerCase() === "pending"
  ).length;

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <PageHeader
          title={isSellerApplication ? "Satıcı Başvurusu" : "Mağazalarım"}
          description={isSellerApplication
            ? "Pazora'da mağazanızı açmak için işletme bilgilerinizi doldurun."
            : "Mağazalarınızı buradan yönetin."}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-64 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <PageHeader
          title={isSellerApplication ? "Satıcı Başvurusu" : "Mağazalarım"}
          description={isSellerApplication
            ? "Pazora'da mağazanızı açmak için işletme bilgilerinizi doldurun."
            : "Mağazalarınızı buradan yönetin."}
        />
        <Banner tone="danger">{error}</Banner>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <PageHeader
        title="Mağazalarım"
        description="Mağazalarınızı buradan yönetin."
        actions={
          businesses.length > 0 ? (
            <Button
              icon={<Plus size={17} />}
              onClick={() => {
                setCreateError("");
                setIsCreateModalOpen(true);
              }}
            >
              Yeni mağaza
            </Button>
          ) : undefined
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Toplam Mağaza" value={String(businesses.length)} icon={Building2} tone="info" />
        <StatCard label="Aktif Mağaza" value={String(activeBusinesses)} icon={CheckCircle2} />
        <StatCard label="Bekleyen Mağaza" value={String(pendingBusinesses)} icon={Clock3} tone="warn" />
      </section>

      {businesses.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Store size={24} aria-hidden="true" />}
            title="Henüz mağazanız yok"
            description="İlk mağazanızı oluşturarak ürünlerinizi yayınlamaya ve satış yapmaya başlayabilirsiniz."
            action={
              <Button
                icon={<Plus size={17} />}
                onClick={() => {
                  setCreateError("");
                  setIsCreateModalOpen(true);
                }}
              >
                İlk Mağazanı Oluştur
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {businesses.map((business) => {
            const statusView = getBusinessStatusView(business.status);
            return (
              <div
                key={business.id}
                className="group flex flex-col rounded-2xl border border-line bg-paper p-6 shadow-soft transition-all duration-150 hover:-translate-y-0.5 hover:border-pine-300 hover:shadow-raised"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-pine-50 text-pine-700">
                    <Store size={23} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusToneClass(statusView.tone)}`}>
                    {statusView.label}
                  </span>
                </div>

                <div className="mt-6">
                  <h2 className="truncate text-lg font-semibold text-ink">
                    {business.name}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{business.typeName}</p>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-faint">Oluşturulma Tarihi</span>
                    <span className="font-medium text-ink-soft">{formatDate(business.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-faint">Mağaza Kodu</span>
                    <span className="font-medium text-ink-soft">{formatShortId(business.id)}</span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                  <span className="text-xs text-ink-faint">Mağaza Yönetimi</span>
                  <button
                    type="button"
                    onClick={() => navigate(`/businesses/${business.id}`)}
                    className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-pine-700 transition-colors hover:text-pine-800"
                  >
                    Yönet
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={isCreateModalOpen}
        onClose={() => {
          if (!isCreating) setIsCreateModalOpen(false);
        }}
        title={isSellerApplication ? "Satıcı ve İşletme Bilgileri" : "Yeni Mağaza Oluştur"}
        description={isSellerApplication
          ? "Bu form hesap bilgilerinden ayrıdır. Mağazanızın ve işletmenizin resmi bilgilerini girin."
          : "İşletme bilgilerini eksiksiz doldurun."}
        size="lg"
        footer={
          <>
            <Button variant="secondary" disabled={isCreating} onClick={() => setIsCreateModalOpen(false)}>
              Vazgeç
            </Button>
            <Button type="submit" form="create-business-form" loading={isCreating}>
              {isSellerApplication ? "Satıcı Başvurusunu Gönder" : "Mağaza Oluştur"}
            </Button>
          </>
        }
      >
        {createError && <Banner tone="danger" className="mb-4">{createError}</Banner>}

        <form onSubmit={handleCreateBusiness} id="create-business-form" className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              label="Mağaza Adı *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Select
              required
              label="İşletme Türü *"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: Number(e.target.value) })}
              options={BUSINESS_TYPES.map((type) => ({ value: type.value, label: type.label }))}
            />
            <Select
              required
              label="İşletme Sahibi Türü *"
              value={form.merchantType}
              onChange={(e) => {
                const merchantType = Number(e.target.value);
                setForm((prev) => ({
                  ...prev,
                  merchantType,
                  identityNumber: merchantType === 1 ? prev.identityNumber : "",
                  taxNumber: merchantType === 1 ? "" : prev.taxNumber,
                  taxOffice: merchantType === 1 ? "" : prev.taxOffice,
                }));
              }}
              options={MERCHANT_TYPES.map((type) => ({ value: type.value, label: type.label }))}
            />
            <Input
              required
              label="Resmî Şirket Adı *"
              value={form.legalName}
              onChange={(e) => setForm({ ...form, legalName: e.target.value })}
            />
            <Input
              required
              type="email"
              label="E-posta *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              required
              type="tel"
              label="Telefon *"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            />

            {form.merchantType === 1 ? (
              <Input
                required
                label="Kimlik Numarası *"
                value={form.identityNumber}
                onChange={(e) => setForm({ ...form, identityNumber: e.target.value })}
                placeholder="T.C. Kimlik Numarası"
              />
            ) : (
              <>
                <Input
                  required
                  label="Vergi Numarası *"
                  value={form.taxNumber}
                  onChange={(e) => setForm({ ...form, taxNumber: e.target.value })}
                  placeholder="Vergi numarası"
                />
                <Input
                  required
                  label="Vergi Dairesi *"
                  value={form.taxOffice}
                  onChange={(e) => setForm({ ...form, taxOffice: e.target.value })}
                  placeholder="Vergi dairesi"
                />
              </>
            )}

            <Input
              required
              label="Şehir *"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <Input
              required
              label="Ülke *"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
            <Input
              required
              label="IBAN *"
              value={form.iban}
              onChange={(e) => setForm({ ...form, iban: e.target.value })}
              placeholder="TR..."
              containerClassName="sm:col-span-2"
            />
          </div>

          <Textarea
            required
            rows={3}
            label="Açık Adres *"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
}
