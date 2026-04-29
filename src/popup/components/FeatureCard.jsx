export default function FeatureCard({ icon, title, description, tone = "blue" }) {
  const toneMap = {
    blue: "bg-blue-50 border-blue-100 text-blue-700",
    green: "bg-green-50 border-green-100 text-green-700",
    amber: "bg-amber-50 border-amber-100 text-amber-700",
    red: "bg-red-50 border-red-100 text-red-700",
    violet: "bg-violet-50 border-violet-100 text-violet-700"
  };

  const accent = toneMap[tone] || toneMap.blue;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div
        className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${accent}`}
      >
        <span className="text-lg">{icon}</span>
      </div>

      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
    </div>
  );
}