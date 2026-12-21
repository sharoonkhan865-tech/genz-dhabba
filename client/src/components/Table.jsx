function Table({ columns, rows, className = '' }) {
  return (
    <div className={`overflow-x-auto rounded-2xl border border-border ${className}`}>
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
          <tr>
            {columns.map((column) => (
              <th className="px-5 py-3.5 font-semibold" key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-white">
          {rows.map((row, index) => (
            <tr key={row.id ?? index}>
              {columns.map((column) => (
                <td className="px-5 py-4 text-dark" key={column.key}>
                  {column.render ? column.render(row[column.key], row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td className="px-5 py-8 text-center text-muted" colSpan={columns.length}>
                No data to display.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default Table
