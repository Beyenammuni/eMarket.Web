import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Plus, RefreshCw, Store } from "lucide-react";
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

  return <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-gray-900">Şube Yönetimi</h2><p className="mt-1 text-sm text-gray-500">Mağazanıza bağlı şubeleri görüntüleyin ve yönetin.</p></div><button type="button" onClick={() => void load()} className="inline-flex items-center gap-2 border px-3 py-2 text-xs font-medium"><RefreshCw size={14}/> Yenile</button></div>
    {error && <p role="alert" className="bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
    {loading ? <div className="flex items-center gap-2 py-5 text-sm text-gray-500"><LoaderCircle className="animate-spin"/> Şubeler yükleniyor...</div> : <div className="grid gap-3 md:grid-cols-2">
      {branches.map(branch => <article key={branch.id} className="border border-gray-200 p-4">
        <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2"><Store size={18} className="text-green-700"/><h3 className="font-semibold text-gray-900">{branch.name}</h3></div><span className={branch.isActive ? "bg-green-50 px-2 py-1 text-xs text-green-700" : "bg-gray-100 px-2 py-1 text-xs text-gray-600"}>{branch.isActive ? "Aktif" : "Pasif"}</span></div>
        <p className="mt-2 text-sm text-gray-600">{branch.address}, {branch.district}, {branch.city}</p>
        <p className="mt-1 text-xs text-gray-500">{branch.phoneNumber}</p>
        {branch.isMain && <p className="mt-2 text-xs font-semibold text-green-700">Ana şube</p>}
        {!branch.isMain && <button disabled={saving} type="button" onClick={() => void toggle(branch)} className="mt-3 border px-3 py-2 text-xs font-semibold disabled:opacity-50">{branch.isActive ? "Şubeyi pasifleştir" : "Şubeyi etkinleştir"}</button>}
      </article>)}
      {branches.length === 0 && <p className="text-sm text-gray-500">Henüz şube kaydı yok.</p>}
    </div>}
    <form onSubmit={create} className="space-y-3 border-t border-gray-100 pt-5">
      <h3 className="font-semibold text-gray-900">Yeni şube ekle</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {([["name","Şube adı"],["address","Adres"],["city","Şehir"],["district","İlçe"],["phoneNumber","Telefon"],["latitude","Enlem (isteğe bağlı)"],["longitude","Boylam (isteğe bağlı)"]] as const).map(([key,label]) => <label key={key} className="space-y-1 text-xs font-medium text-gray-600">{label}<input required={!["latitude","longitude"].includes(key)} type={key==="latitude"||key==="longitude"?"number":"text"} step="any" value={form[key]} onChange={e=>setForm(s=>({...s,[key]:e.target.value}))} className="w-full border border-gray-200 px-3 py-2 text-sm"/></label>)}
      </div>
      <button type="submit" disabled={saving} className="inline-flex items-center gap-2 bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving?<LoaderCircle size={15} className="animate-spin"/>:<Plus size={15}/>} Şube oluştur</button>
    </form>
  </section>;
}
