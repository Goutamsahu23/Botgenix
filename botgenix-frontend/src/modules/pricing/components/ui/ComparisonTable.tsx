import { CheckIcon } from "@/lib/icons";
import {
  comparisonContent,
  type ComparisonColumn,
} from "../../constants/comparisonContent";

function ComparisonCellValue({ value }: { value: string | boolean }) {
  if (typeof value === "boolean") {
    if (!value) {
      return <span className="text-neutral-300">—</span>;
    }

    return (
      <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary-500">
        <CheckIcon className="size-3 text-white" />
      </span>
    );
  }

  return <span className="text-body-md text-neutral-700">{value}</span>;
}

export function ComparisonTable() {
  const { columns, rows } = comparisonContent;

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th className="px-6 py-4 text-left text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
                Features
              </th>
              {columns.map((column: ComparisonColumn) => (
                <th
                  key={column.id}
                  className="px-6 py-4 text-center text-title-sm font-semibold"
                >
                  <span
                    className={
                      column.highlighted
                        ? "text-primary-500"
                        : "text-neutral-900"
                    }
                  >
                    {column.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.feature}
                className="border-b border-neutral-100 last:border-b-0"
              >
                <td className="px-6 py-4 text-body-md text-neutral-700">
                  {row.feature}
                </td>
                {columns.map((column) => (
                  <td key={column.id} className="px-6 py-4 text-center">
                    <ComparisonCellValue value={row.values[column.id]} />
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
