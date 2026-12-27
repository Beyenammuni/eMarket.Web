import { Compass } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../shared/ui/Button";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-mist px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-pine-50 text-pine-600">
        <Compass size={30} strokeWidth={1.7} />
      </span>
      <p className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.2em] text-pine-600">404</p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Sayfa bulunamadı
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-ink-muted">
        Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Alışverişe kaldığınız yerden devam edebilirsiniz.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
        <Button size="lg" onClick={() => navigate("/customer")}>
          Alışverişe dön
        </Button>
        <Button variant="secondary" size="lg" onClick={() => navigate("/dashboard")}>
          Çalışma alanım
        </Button>
      </div>
    </div>
  );
}
