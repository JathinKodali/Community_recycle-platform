import { Medal, ShoppingBag, Ticket, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { useAppData } from "../lib/AppContext";

const giftCards = [
  { id: 1, brand: "Coffee Hub", amount: "$5", points: 90 },
  { id: 2, brand: "BookNest", amount: "$10", points: 180 },
  { id: 3, brand: "Fresh Mart", amount: "$15", points: 260 },
  { id: 4, brand: "Cinema Spot", amount: "$20", points: 340 }
];

export default function RewardsPage() {
  const navigate = useNavigate();
  const { currentUser, requests, users } = useAppData();
  const [purchases, setPurchases] = useState([]);
  const isCommunityMember = currentUser.role === "user";
  const purchasesStorageKey = `communityPurchases:${currentUser.id}`;

  useEffect(() => {
    if (!isCommunityMember) {
      setPurchases([]);
      return;
    }

    const stored = localStorage.getItem(purchasesStorageKey);
    setPurchases(stored ? JSON.parse(stored) : []);
  }, [isCommunityMember]);

  const pointsByUser = users
    .map((user) => {
      const points = requests
        .filter((request) => request.userId === user.id)
        .reduce((acc, request) => acc + request.points, 0);
      return { ...user, points };
    })
    .sort((a, b) => b.points - a.points);

  const myPoints = pointsByUser.find((item) => item.id === currentUser.id)?.points || 0;
  const redeemedPoints = useMemo(() => purchases.reduce((sum, item) => sum + item.pointsSpent, 0), [purchases]);
  const availablePoints = Math.max(0, myPoints - redeemedPoints);

  const onRedeemGiftCard = (card) => {
    if (availablePoints < card.points) {
      alert("Not enough points to buy this gift card yet.");
      return;
    }

    const purchase = {
      id: Date.now(),
      title: `${card.brand} ${card.amount} Gift Card`,
      pointsSpent: card.points,
      claimedAt: new Date().toISOString(),
      code: `${card.brand.replace(/\s+/g, "").slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    };

    setPurchases((prev) => {
      const next = [purchase, ...prev];
      localStorage.setItem(purchasesStorageKey, JSON.stringify(next));
      return next;
    });
  };

  if (!isCommunityMember) {
    return (
      <div className="relative left-1/2 right-1/2 flex min-h-[calc(100vh-5.5rem)] w-screen -translate-x-1/2 items-center bg-gradient-to-b from-slate-50 to-white px-4 py-8">
        <Card className="mx-auto w-full max-w-xl shadow-lg">
          <CardHeader>
            <CardTitle>Access Restricted</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600">This page is available only for community members.</p>
            <Button onClick={() => navigate("/home")}>Back to Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Community Store" subtitle="Buy small gift cards using your recycling points" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Points Earned" value={myPoints} icon={Trophy} />
        <StatCard title="Available to Spend" value={availablePoints} icon={ShoppingBag} />
        <StatCard title="Gift Cards Redeemed" value={purchases.length} icon={Ticket} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gift Card Rewards</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {giftCards.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                <div>
                  <p className="font-semibold text-slate-900">
                    {item.brand} Gift Card ({item.amount})
                  </p>
                  <p className="text-sm text-slate-500">{item.points} points required</p>
                </div>
                <Button variant="outline" onClick={() => onRedeemGiftCard(item)} disabled={availablePoints < item.points}>
                  Buy
                </Button>
              </div>
            ))}

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              Gift card codes are generated instantly after purchase for demo use.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Purchases</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {purchases.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                You haven&apos;t bought any gift cards yet.
              </p>
            ) : (
              purchases.map((item) => (
                <div key={item.id} className="rounded-lg border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-500">Spent: {item.pointsSpent} points</p>
                  <p className="mt-1 text-xs text-slate-500">Claimed: {new Date(item.claimedAt).toLocaleString()}</p>
                  <p className="mt-2 text-sm font-semibold text-brand-700">Code: {item.code}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Community Leaderboard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {pointsByUser.map((item, index) => (
            <div
              key={item.id}
              className={`flex items-center justify-between rounded-lg border p-3 ${
                item.id === currentUser.id ? "border-brand-500 bg-brand-50" : "border-slate-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <Medal className={`h-4 w-4 ${index === 0 ? "text-amber-500" : "text-slate-400"}`} />
                <span className="font-medium">{item.name}</span>
              </div>
              <span className="font-semibold text-brand-600">{item.points} pts</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
