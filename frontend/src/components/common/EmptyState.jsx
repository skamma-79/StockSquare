
import { Inbox } from 'lucide-react';

function EmptyState({
  title = 'No data found',
  description = 'There is nothing to display here yet.',
  action,
}) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#365563] bg-[#233A44]/40 px-5 py-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#365563]/60 text-[#00DF72]">
        <Inbox size={26} />
      </div>

      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-[#AAB8BC]">
        {description}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
