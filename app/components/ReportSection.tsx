interface ReportItem {
  headline: string;
  summary: string;
  source: string;
}

interface ReportCategory {
  name: string;
  icon: string;
  items: ReportItem[];
}

interface Props {
  category: ReportCategory;
}

export default function ReportSection({ category }: Props) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-4 hover:border-gray-700 transition-colors duration-200">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{category.icon}</span>
        <h3 className="text-base font-semibold text-white">{category.name}</h3>
      </div>
      <ul className="flex flex-col gap-4">
        {category.items.map((item, idx) => (
          <li key={idx} className="flex flex-col gap-1">
            <p className="text-sm font-medium text-gray-100 leading-snug">
              {item.headline}
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              {item.summary}
            </p>
            <span className="text-xs text-indigo-400 font-medium">
              {item.source}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
