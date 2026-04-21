import { Card, CardContent } from "./ui/card";

export default function StatCard({ title, value, hint, icon: Icon }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {Icon ? <Icon className="h-5 w-5 text-brand-500" /> : null}
      </CardContent>
    </Card>
  );
}
