import type { ComponentType } from "react";

export interface DashboardStat {
  title: string;
  value: string;
  change: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  color: string;
}

interface AdminPlatformMetricsProps {
  stats: DashboardStat[];
  loading: boolean;
}

export default function AdminPlatformMetrics({
  stats,
  loading,
}: AdminPlatformMetricsProps) {
  const iconStyles = [
    "bg-green-50 text-green-700",
    "bg-blue-50 text-blue-700",
    "bg-orange-50 text-orange-700",
    "bg-violet-50 text-violet-700",
  ];

  return (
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

          return (
            <article
              key={stat.title}
              className="group min-w-0 rounded-2xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-green-300 hover:shadow-lg hover:shadow-green-950/5"
            >
              <div className="flex items-start justify-between gap-3 p-5 pb-0">
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyles[index % iconStyles.length]}`}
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

              <div className="h-0.5 origin-left scale-x-0 rounded-full bg-green-700 transition-transform duration-300 group-hover:scale-x-100" />
            </article>
          );
        })}
      </div>
    </section>
  );
}
