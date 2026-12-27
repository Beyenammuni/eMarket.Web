import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Store } from "lucide-react";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import {
  activateBusinessBranch,
  createBusinessBranch,
  deactivateBusinessBranch,
  getBusinessBranches,
  type BusinessBranch,
} from "../../api/backend-extended.api";

type Props = { businessId: string };
const empty = { name: "", address: "", city: "", district: "", phoneNumber: "", latitude: "", longitude: "" };

export default function BusinessBranchesPanel({ businessId }: Props) {
  const [branches, setBranches] = useState<BusinessBranch[]>([]);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setBranches(await getBusinessBranches(businessId)); }
    catch { setError("Şubeler yüklenemedi. Şube görüntüleme yetkinizi kontrol edin."); }
    finally { setLoading(false); }
  }, [businessId]);
  useEffect(() => { void load(); }, [load]);

  const create = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      await createBusinessBranch(businessId, {
        name: form.name.trim(), address: form.address.trim(), city: form.city.trim(),
        district: form.district.trim(), phoneNumber: form.phoneNumber.trim(),
        latitude: form.latitude.trim() ? Number(form.latitude) : null,
        longitude: form.longitude.trim() ? Number(form.longitude) : null,
      });
      setForm(empty); setNotice("Şube oluşturuldu."); await load();
    } catch { setError("Şube oluşturulamadı. Plan özelliklerini ve Branch Manage yetkisini kontrol edin."); }
    finally { setSaving(false); }
  };

  const toggle = async (branch: BusinessBranch) => {
    setSaving(true); setError(""); setNotice("");
    try {
      if (branch.isActive) await deactivateBusinessBranch(businessId, branch.id);
      else await activateBusinessBranch(businessId, branch.id);
      setNotice("Şube durumu güncellendi."); await load();
    } catch { setError("Şube durumu değiştirilemedi."); }
    finally { setSaving(false); }
  };

  return (
    <Card
      title="Şube Yönetimi"
      description="Mağazanıza bağlı şubeleri görüntüleyin ve yönetin."
      actions={
        <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => void load()}>
          Yenile
        </Button>
      }
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        {error && <Banner tone="danger">{error}</Banner>}
        {notice && <Banner tone="ok">{notice}</Banner>}

        {loading ? (
          <LoadingState label="Şubeler yükleniyor..." />
        ) : branches.length === 0 ? (
          <EmptyState
            icon={<Store size={24} aria-hidden="true" />}
            title="Henüz şube kaydı yok"
            description="Aşağıdaki formdan ilk şubenizi oluşturabilirsiniz."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {branches.map(branch => (
              <article key={branch.id} className="rounded-[12px] border border-line p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Store size={18} className="text-pine-700" aria-hidden="true" />
                    <h3 className="font-semibold text-ink">{branch.name}</h3>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    branch.isActive ? "bg-ok-soft text-ok" : "bg-mist-deep text-ink-muted"
                  }`}>
                    {branch.isActive ? "Aktif" : "Pasif"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-ink-soft">{branch.address}, {branch.district}, {branch.city}</p>
                <p className="mt-1 text-xs text-ink-muted">{branch.phoneNumber}</p>
                {branch.isMain && (
                  <p className="mt-2 text-xs font-semibold text-pine-700">Ana şube</p>
                )}
                {!branch.isMain && (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={saving}
                    onClick={() => void toggle(branch)}
                    className="mt-3"
                  >
                    {branch.isActive ? "Şubeyi pasifleştir" : "Şubeyi etkinleştir"}
                  </Button>
                )}
              </article>
            ))}
          </div>
        )}

        <form onSubmit={create} className="flex flex-col gap-3 border-t border-line pt-5">
          <h3 className="text-[15px] font-bold tracking-tight text-ink">Yeni şube ekle</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {([["name","Şube adı"],["address","Adres"],["city","Şehir"],["district","İlçe"],["phoneNumber","Telefon"],["latitude","Enlem (isteğe bağlı)"],["longitude","Boylam (isteğe bağlı)"]] as const).map(([key,label]) => (
              <Input
                key={key}
                label={label}
                required={!["latitude","longitude"].includes(key)}
                type={key==="latitude"||key==="longitude"?"number":"text"}
                step="any"
                value={form[key]}
                onChange={e=>setForm(s=>({...s,[key]:e.target.value}))}
              />
            ))}
          </div>
          <Button type="submit" disabled={saving} loading={saving} icon={<Plus size={15} />} className="self-start">
            Şube oluştur
          </Button>
        </form>
      </div>
    </Card>
  );
}
