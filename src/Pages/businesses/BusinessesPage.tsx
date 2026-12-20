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
import {
  getMyBusinesses,
  createBusiness,
  type Business,
} from "../../api/businesses.api";

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "active":
      return "bg-[#E6F4F1] text-[#115E59]";

    case "pending":
      return "bg-yellow-50 text-yellow-700";

    case "suspended":
      return "bg-red-50 text-red-700";

    case "closed":
      return "bg-gray-100 text-gray-600";

    default:
      return "bg-gray-100 text-gray-600";
  }
}

const businessTypes = [
  { value: 1, label: "Market / Bakkal" },
  { value: 2, label: "Süpermarket" },
  { value: 3, label: "Fırın" },
  { value: 4, label: "Restoran" },
  { value: 5, label: "Eczane" },
  { value: 6, label: "Kozmetik" },
  { value: 7, label: "Elektronik" },
  { value: 8, label: "Giyim" },
  { value: 9, label: "Ev ve Mobilya" },
  { value: 10, label: "Kasap" },
  { value: 11, label: "Balıkçı" },
  { value: 12, label: "Manav" },
  { value: 13, label: "Kafe" },
  { value: 14, label: "Tatlı ve Pastane" },
  { value: 15, label: "Pet Shop" },
  { value: 16, label: "Kitapçı" },
  { value: 17, label: "Kuyumcu" },
  { value: 18, label: "Spor ve Fitness" },
  { value: 19, label: "Çiçek ve Hediye" },
  { value: 20, label: "Diğer" },
];

const merchantTypes = [
  { value: 1, label: "Şahıs İşletmesi" },
  { value: 2, label: "Özel Şirket" },
  { value: 3, label: "Limited veya Anonim Şirket" },
];

function getStatusLabel(status: string) {
  switch (status.toLowerCase()) {
    case "active":
      return "Aktif";

    case "pending":
      return "Beklemede";

    case "suspended":
      return "Askıya Alındı";

    case "closed":
      return "Kapalı";

    default:
      return status;
  }
}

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

const [form, setForm] = useState({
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
});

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
    setForm({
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
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
            Mağazalarım
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#718096]">
            Mağazalarınızı buradan yönetin.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isSellerApplication ? "Satıcı Başvurusu" : "Mağazalarım"}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {isSellerApplication
              ? "Pazora’da mağazanızı açmak için işletme bilgilerinizi doldurun."
              : "Mağazalarınızı buradan yönetin."}
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pazora-workspace pazora-businesses-page mx-auto max-w-[1440px] space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Mağazalarım
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Mağazalarınızı buradan yönetin.
          </p>
        </div>

        {businesses.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setCreateError("");
              setIsCreateModalOpen(true);
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#115E59] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F766E]/15"
          >
            <Plus size={18} />
            Yeni mağaza
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E4E9EF] bg-white p-5 shadow-[0_8px_28px_rgba(17,28,44,.05)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Toplam Mağaza
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                {businesses.length}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E9EF] bg-white p-5 shadow-[0_8px_28px_rgba(17,28,44,.05)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Aktif Mağaza
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                {activeBusinesses}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0F766E]">
              <CheckCircle2 size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E9EF] bg-white p-5 shadow-[0_8px_28px_rgba(17,28,44,.05)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Bekleyen Mağaza
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                {pendingBusinesses}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
              <Clock3 size={21} />
            </div>
          </div>
        </div>
      </div>

      {/* Businesses */}
      {businesses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E6F4F1] text-[#0F766E]">
            <Store size={32} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-gray-900">
            Henüz mağazanız yok
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            İlk mağazanızı oluşturarak ürünlerinizi yayınlamaya ve
            satış yapmaya başlayabilirsiniz.
          </p>

          <button
            type="button"
           onClick={() => {
  setCreateError("");
  setIsCreateModalOpen(true);
}}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
          >
            <Plus size={18} />
            İlk Mağazanı Oluştur
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {businesses.map((business) => (
            <div
              key={business.id}
              className="group rounded-2xl border border-[#E4E9EF] bg-white p-6 shadow-[0_8px_28px_rgba(17,28,44,.05)] transition duration-200 hover:-translate-y-1 hover:border-[#B9DCD5] hover:shadow-[0_18px_40px_rgba(17,28,44,.10)]"
            >
              {/* Icon + Status */}
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0F766E]">
                  <Store size={23} />
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                    business.status
                  )}`}
                >
                  {getStatusLabel(business.status)}
                </span>
              </div>

              {/* Business Info */}
              <div className="mt-6">
                <h2 className="truncate text-lg font-semibold text-gray-900">
                  {business.name}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {business.typeName}
                </p>
              </div>

              {/* Metadata */}
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">
                    Oluşturulma Tarihi
                  </span>

                  <span className="font-medium text-gray-600">
                    {new Date(
                      business.createdAt
                    ).toLocaleDateString("tr-TR")}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Konum</span>
                  <span className="font-medium text-gray-600">{business.id.slice(0, 8).toUpperCase()}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="text-xs text-gray-400">
                  Mağaza Yönetimi
                </span>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/businesses/${business.id}`)
                  }
                  className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-[#0F766E] transition hover:text-[#115E59]"
                >
                  Yönet
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
   
      )}

      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            if (!isCreating) setIsCreateModalOpen(false);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isSellerApplication ? "Satıcı ve İşletme Bilgileri" : "Yeni Mağaza Oluştur"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {isSellerApplication
                    ? "Bu form hesap bilgilerinden ayrıdır. Mağazanızın ve işletmenizin resmi bilgilerini girin."
                    : "İşletme bilgilerini eksiksiz doldurun."}
                </p>
              </div>

              <button
                type="button"
                disabled={isCreating}
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            {createError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateBusiness} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Mağaza Adı *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    İşletme Türü *
                  </label>
                  <select
                    required
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5"
                  >
                    {businessTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    İşletme Sahibi Türü *
                  </label>
                  <select
                    required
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
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5"
                  >
                    {merchantTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Resmî Şirket Adı *
                  </label>
                  <input
                    required
                    value={form.legalName}
                    onChange={(e) =>
                      setForm({ ...form, legalName: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    E-posta *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Telefon *
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) =>
                      setForm({ ...form, phoneNumber: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

               
{form.merchantType === 1 ? (
  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">
      Kimlik Numarası *
    </label>
    <input
      required
      value={form.identityNumber}
      onChange={(e) =>
        setForm({ ...form, identityNumber: e.target.value })
      }
      className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
      placeholder="T.C. Kimlik Numarası"
    />
  </div>
) : (
  <>
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        Vergi Numarası *
      </label>
      <input
        required
        value={form.taxNumber}
        onChange={(e) =>
          setForm({ ...form, taxNumber: e.target.value })
        }
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
        placeholder="Vergi numarası"
      />
    </div>

    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        Vergi Dairesi *
      </label>
      <input
        required
        value={form.taxOffice}
        onChange={(e) =>
          setForm({ ...form, taxOffice: e.target.value })
        }
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
        placeholder="Vergi dairesi"
      />
    </div>
  </>
)}


              
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Şehir *
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) =>
                      setForm({ ...form, city: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Ülke *
                  </label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) =>
                      setForm({ ...form, country: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    IBAN *
                  </label>
                  <input
                    required
                    value={form.iban}
                    onChange={(e) =>
                      setForm({ ...form, iban: e.target.value })
                    }
                    placeholder="TR..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Açık Adres *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={isCreating}
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Vazgeç
                </button>

                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreating ? "Gönderiliyor..." : isSellerApplication ? "Satıcı Başvurusunu Gönder" : "Mağaza Oluştur"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
