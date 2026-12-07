
import {
  TrendingUp,
  TrendingDown,
  Package,
  ShoppingCart,
  IndianRupee,
  Users,
} from 'lucide-react';

const iconMap = {
  package: Package,
  orders: ShoppingCart,
  revenue: IndianRupee,
  users: Users,
};

function StatCard({
  title,
  value,
  change,
  trend,
  icon = 'package',
  helper,
}) {
  const Icon = iconMap[icon] || Package;
  const isPositive = trend === 'up';

  return (
    <article className="rounded-2xl border border-[#365563] bg-[#233A44] p-5 transition hover:border-[#00DF72]/50">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#AAB8BC]">{title}</p>
          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {value ?? '—'}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00DF72]/10 text-[#00DF72]">
          <Icon size={21} />
        </div>
      </div>

      {(change || helper) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {change && (
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                isPositive ? 'text-[#00DF72]' : 'text-red-400'
              }`}
            >
              {isPositive ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {change}
            </span>
          )}

          {helper && <span className="text-[#82949A]">{helper}</span>}
        </div>
      )}
    </article>
  );
}

export default StatCard;
