import PageHeader from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useAppData } from "../lib/AppContext";

const statuses = ["Pending", "Approved", "Completed"];

export default function AdminPage() {
  const { requests, saleListings, users, updateStatus, removeSaleItem } = useAppData();

  const onRemoveItem = async (item) => {
    const confirmed = window.confirm(`Remove \"${item.name}\" from listings?`);
    if (!confirmed) {
      return;
    }
    await removeSaleItem(item.id);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Panel" subtitle="Manage all recycling requests and users" />

      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2">User</th>
                <th className="py-2">Item</th>
                <th className="py-2">Type</th>
                <th className="py-2">Qty</th>
                <th className="py-2">Pickup Date</th>
                <th className="py-2">Points</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="py-2">{item.userName}</td>
                  <td className="py-2">{item.saleItemName || "-"}</td>
                  <td className="py-2">{item.wasteType}</td>
                  <td className="py-2">{item.quantity}</td>
                  <td className="py-2">{item.pickupDate}</td>
                  <td className="py-2">{item.points}</td>
                  <td className="py-2">
                    <select
                      value={item.status}
                      onChange={(event) => updateStatus(item.id, event.target.value)}
                      className="rounded-md border border-slate-200 px-2 py-1"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Listed Items</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2">Item</th>
                <th className="py-2">Seller</th>
                <th className="py-2">Category</th>
                <th className="py-2">Price</th>
                <th className="py-2">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {saleListings.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="py-2">{item.name}</td>
                  <td className="py-2">{item.userName}</td>
                  <td className="py-2">{item.category}</td>
                  <td className="py-2">{item.price === 0 ? "FREE" : `$${item.price}`}</td>
                  <td className="py-2">{item.status}</td>
                  <td className="py-2">
                    <Button
                      variant="outline"
                      className="h-8 border-red-500 px-3 text-xs text-red-600 hover:bg-red-50"
                      onClick={() => onRemoveItem(item)}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {saleListings.length === 0 ? <p className="py-4 text-sm text-slate-500">No listed items found.</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {users.map((user) => (
            <div key={user.id} className="rounded-lg border border-slate-200 p-3">
              <p className="font-semibold text-slate-900">{user.name}</p>
              <p className="text-sm text-slate-500">{user.email}</p>
              <p className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-medium capitalize text-slate-700">
                {user.role}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
