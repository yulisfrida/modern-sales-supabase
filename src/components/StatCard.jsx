export function StatCard({
  title,
  value,
  icon: Icon,
  tone = 'brand',
}) {
  const tones = {
    brand:
      'bg-blue-100 text-blue-600',
    green:
      'bg-emerald-100 text-emerald-600',
    amber:
      'bg-amber-100 text-amber-600',
    rose:
      'bg-rose-100 text-rose-600',
  };

  return (
    <div className="
      rounded-3xl
      bg-white
      p-6
      shadow-lg
      transition-all
      duration-300
      hover:-translate-y-1
      hover:shadow-2xl
      border
      border-slate-100
    ">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold text-slate-800">
            {value}
          </p>
        </div>

        {Icon ? (
          <div
            className={`
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-2xl
              ${tones[tone]}
            `}
          >
            <Icon className="h-6 w-6" />
          </div>
        ) : null}
      </div>
    </div>
  );
}