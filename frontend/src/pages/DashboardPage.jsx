import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Download,
  Leaf,
  ListChecks,
  Package,
  Sparkles,
  Trophy,
  Users
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useAppData } from "../lib/AppContext";

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#10b981"];
const RANGE_OPTIONS = [
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" }
];

function monthKey(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}`;
}

function getStartOfWeek(date) {
  const copy = new Date(date);
  const day = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - day);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function buildMonthBuckets(count) {
  const now = new Date();
  const buckets = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: monthKey(date),
      month: date.toLocaleDateString("en-US", { month: "short" }),
      quantity: 0
    });
  }
  return buckets;
}

function escapeCsvValue(value) {
  const stringValue = String(value ?? "");
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

function downloadCsv(fileName, rows) {
  const csvContent = rows.map((row) => row.map((cell) => escapeCsvValue(cell)).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function DashboardPage() {
  const [range, setRange] = useState("all");
  const { requests, saleListings, currentUser } = useAppData();
  const roleTabs =
    currentUser.role === "admin"
      ? [
          { id: "operations", label: "Operations" },
          { id: "insights", label: "Member Insights" }
        ]
      : [
          { id: "progress", label: "My Progress" },
          { id: "listings", label: "My Listings" }
        ];
  const [activeTab, setActiveTab] = useState(roleTabs[0].id);

  useEffect(() => {
    setActiveTab(roleTabs[0].id);
  }, [currentUser.role]);

  const analytics = useMemo(() => {
    const visibleRequests =
      currentUser.role === "admin" ? requests : requests.filter((item) => item.userId === currentUser.id);

    const visibleListings =
      currentUser.role === "admin" ? saleListings : saleListings.filter((item) => item.userId === currentUser.id);

    const now = new Date();
    const weekStart = getStartOfWeek(now);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const filteredRequests = visibleRequests.filter((item) => {
      const createdAt = new Date(item.createdAt);
      if (range === "week") return createdAt >= weekStart;
      if (range === "month") return createdAt >= monthStart;
      return true;
    });

    const totalItems = filteredRequests.reduce((acc, item) => acc + item.quantity, 0);
    const totalPoints = filteredRequests.reduce((acc, item) => acc + item.points, 0);

    const statusCounts = filteredRequests.reduce(
      (acc, item) => {
        acc[item.status] = (acc[item.status] || 0) + 1;
        return acc;
      },
      { Pending: 0, Approved: 0, Completed: 0 }
    );

    const listingCounts = visibleListings.reduce(
      (acc, item) => {
        acc[item.status] = (acc[item.status] || 0) + 1;
        return acc;
      },
      { Available: 0, Sold: 0 }
    );

    const completionRate =
      filteredRequests.length > 0 ? Math.round((statusCounts.Completed / filteredRequests.length) * 100) : 0;

    const monthBuckets = buildMonthBuckets(6);
    const monthLookup = new Map(monthBuckets.map((item) => [item.key, item]));

    filteredRequests.forEach((item) => {
      const date = new Date(item.createdAt);
      const bucket = monthLookup.get(monthKey(date));
      if (bucket) {
        bucket.quantity += item.quantity;
      }
    });

    const recentRequests = [...filteredRequests]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);

    const topContributors = Object.values(
      filteredRequests.reduce((acc, item) => {
        const key = `${item.userId}-${item.userName}`;
        if (!acc[key]) {
          acc[key] = {
            userName: item.userName,
            requests: 0,
            quantity: 0,
            points: 0
          };
        }
        acc[key].requests += 1;
        acc[key].quantity += item.quantity;
        acc[key].points += item.points;
        return acc;
      }, {})
    ).sort((a, b) => b.points - a.points);

    const nextPickup = [...visibleRequests]
      .filter((item) => item.status !== "Completed")
      .sort((a, b) => new Date(a.pickupDate).getTime() - new Date(b.pickupDate).getTime())[0];

    return {
      visibleRequests: filteredRequests,
      visibleListings,
      totalItems,
      totalPoints,
      co2Saved: (totalItems * 1.8).toFixed(1),
      statusCounts,
      listingCounts,
      completionRate,
      monthlyData: monthBuckets,
      statusData: [
        { name: "Pending", value: statusCounts.Pending },
        { name: "Approved", value: statusCounts.Approved },
        { name: "Completed", value: statusCounts.Completed }
      ],
      recentRequests,
      topContributors,
      nextPickup
    };
  }, [currentUser.id, currentUser.role, range, requests, saleListings]);

  const isOperationsTab = currentUser.role === "admin" ? activeTab === "operations" : activeTab === "progress";

  const onExportCsv = () => {
    if (analytics.recentRequests.length === 0) {
      alert("No pickup history to export for the selected time range.");
      return;
    }

    const headers = [
      "Request ID",
      "User",
      "Item Name",
      "Waste Type",
      "Quantity (kg)",
      "Pickup Date",
      "Status",
      "Points",
      "Created At"
    ];

    const rows = analytics.recentRequests.map((item) => [
      item.id,
      item.userName,
      item.saleItemName || "",
      item.wasteType,
      item.quantity,
      item.pickupDate,
      item.status,
      item.points,
      item.createdAt
    ]);

    downloadCsv(`pickup-history-${range}.csv`, [headers, ...rows]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={
          currentUser.role === "admin"
            ? "Live operations view across all members"
            : "Your personal recycling performance and next actions"
        }
        right={
          <div className="flex flex-wrap items-center gap-2">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option.id}
                onClick={() => setRange(option.id)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                  range === option.id
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
        {roleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === tab.id ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Recycled Items"
          value={analytics.totalItems}
          hint={`${analytics.visibleRequests.length} pickup requests`}
          icon={Package}
        />
        <StatCard title="Points Earned" value={analytics.totalPoints} hint="Redeem on rewards page" icon={Trophy} />
        <StatCard title="Environmental Impact" value={`${analytics.co2Saved} kg CO₂`} hint="Estimated savings" icon={Leaf} />
        <StatCard
          title={currentUser.role === "admin" ? "Active Members" : "Completion Rate"}
          value={currentUser.role === "admin" ? analytics.topContributors.length : `${analytics.completionRate}%`}
          hint={currentUser.role === "admin" ? "Contributing in selected range" : "Completed pickups"}
          icon={currentUser.role === "admin" ? Users : CheckCircle2}
        />
      </div>

      {isOperationsTab ? (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Action Center</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Pending Pickups</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{analytics.statusCounts.Pending}</p>
                  <Link to="/status" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                    Review status <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Available Listings</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{analytics.listingCounts.Available}</p>
                  <Link to="/request" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                    Manage sell/pickup flow <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-brand-600" />
                  Next Pickup
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analytics.nextPickup ? (
                  <div className="space-y-2 text-sm text-slate-700">
                    <p className="font-semibold text-slate-900">{analytics.nextPickup.saleItemName || analytics.nextPickup.wasteType}</p>
                    <p>Date: {analytics.nextPickup.pickupDate}</p>
                    <p>Status: {analytics.nextPickup.status}</p>
                    <p>Qty: {analytics.nextPickup.quantity} kg</p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No active upcoming pickups.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recycling by Month</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="quantity" fill="#09a63e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pickup Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={analytics.statusData} dataKey="value" nameKey="name" outerRadius={96} label>
                      {analytics.statusData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-brand-600" />
                Recent Pickup Activity
              </CardTitle>
              <button
                onClick={onExportCsv}
                className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {analytics.recentRequests.length > 0 ? (
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                      {currentUser.role === "admin" ? <th className="py-2 pr-4">User</th> : null}
                      <th className="py-2 pr-4">Item</th>
                      <th className="py-2 pr-4">Type</th>
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.recentRequests.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100">
                        {currentUser.role === "admin" ? <td className="py-2 pr-4">{item.userName}</td> : null}
                        <td className="py-2 pr-4 font-medium text-slate-900">{item.saleItemName || "-"}</td>
                        <td className="py-2 pr-4">{item.wasteType}</td>
                        <td className="py-2 pr-4">{item.pickupDate}</td>
                        <td className="py-2 pr-4">{item.status}</td>
                        <td className="py-2">{item.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
                  No pickup activity in this time range.
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {currentUser.role === "admin" ? (
            <Card>
              <CardHeader>
                <CardTitle>Top Contributing Members</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                {analytics.topContributors.length > 0 ? (
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-slate-500">
                        <th className="py-2 pr-4">Member</th>
                        <th className="py-2 pr-4">Requests</th>
                        <th className="py-2 pr-4">Quantity (kg)</th>
                        <th className="py-2">Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.topContributors.map((member) => (
                        <tr key={member.userName} className="border-b border-slate-100">
                          <td className="py-2 pr-4 font-semibold text-slate-900">{member.userName}</td>
                          <td className="py-2 pr-4">{member.requests}</td>
                          <td className="py-2 pr-4">{member.quantity}</td>
                          <td className="py-2">{member.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm text-slate-500">No member activity in this range.</p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>My Listings Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {analytics.visibleListings.length > 0 ? (
                  analytics.visibleListings.map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                      <div>
                        <p className="font-semibold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.category} • {item.condition} • ${item.price}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          item.status === "Sold" ? "bg-slate-100 text-slate-700" : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No listings found. Add your first listing from Request page.</p>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      <Card className="border-brand-100 bg-gradient-to-r from-brand-50 to-emerald-50">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Efficiency Tip</p>
            <p className="mt-1 text-sm text-slate-700">
              Keep pickup queues low by marking sold items in Request page and scheduling pickup only for unsold stock.
            </p>
          </div>
          <Link to="/request" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
            <Sparkles className="h-4 w-4" />
            Optimize now
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
