import type { ComponentType } from "react";

export interface DashboardStat {
  title: string;
  value: string;
  change: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  color?: string;
}

interface AdminPlatformMetricsProps {
  stats: DashboardStat[];
  loading: boolean;
}

const ICON_TONES = [
  "bg-pine-50 text-pine-700",
  "bg-info-soft text-info",
  "bg-sand-100 text-sand-600",
  "bg-mist-deep text-ink-soft",
];

export default function AdminPlatformMetrics({
  stats,
  loading,
}: AdminPlatformMetricsProps) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-bold tracking-tight text-ink">Platform performansı</h2>
        <p className="mt-1 text-sm text-ink-muted">Mağaza, kullanıcı ve işletme göstergeleri</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              className="min-w-0 rounded-2xl border border-line bg-paper p-5 shadow-soft transition-shadow hover:shadow-raised"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-ink-muted">{stat.title}</p>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${
                    stat.color ?? ICON_TONES[index % ICON_TONES.length]
                  }`}
                >
                  <Icon size={19} aria-hidden="true" />
                </div>
              </div>

              <p className="mt-4 break-words text-[26px] font-bold tracking-tight text-ink tabular-nums">
                {loading ? "—" : stat.value}
              </p>
              <p className="mt-3 border-t border-line pt-3 text-xs leading-5 text-ink-muted">
                {loading ? "Veriler yükleniyor..." : stat.change}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
