
function DataTable({
  columns = [],
  data = [],
  rowKey = '_id',
  emptyMessage = 'No records found.',
}) {
  if (!data.length) {
    return (
      <div className="rounded-xl border border-[#365563] bg-[#233A44] px-5 py-12 text-center text-sm text-[#AAB8BC]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#365563] bg-[#233A44]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] border-collapse text-left">
          <thead className="bg-[#365563]/60">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className="whitespace-nowrap px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#AAB8BC]"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#365563]">
            {data.map((row, index) => (
              <tr
                key={row[rowKey] || index}
                className="transition hover:bg-[#365563]/20"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-5 py-4 text-sm text-[#E7EFF0]"
                  >
                    {column.render
                      ? column.render(row, index)
                      : row[column.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
