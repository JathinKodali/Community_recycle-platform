import { useMemo, useState } from "react";
import PageHeader from "../components/PageHeader";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useAppData } from "../lib/AppContext";
import { statusColors } from "../lib/utils";

const requestStatuses = ["Pending", "Approved", "Completed"];

const messageStatusColors = {
  Sent: "bg-amber-100 text-amber-700 border-amber-200",
  Read: "bg-blue-100 text-blue-700 border-blue-200",
  Rejected: "bg-rose-100 text-rose-700 border-rose-200",
  "Sale Confirmed": "bg-emerald-100 text-emerald-700 border-emerald-200",
  Rated: "bg-purple-100 text-purple-700 border-purple-200"
};

function formatDate(value) {
  if (!value) {
    return "-";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString();
}

export default function StatusPage() {
  const {
    requests,
    currentUser,
    updateStatus,
    messages,
    markMarketplaceMessageRead,
    confirmSaleFromMessage,
    rejectSaleFromMessage,
    submitSellerRating
  } = useAppData();
  const [ratingDrafts, setRatingDrafts] = useState({});
  const [ratingSubmitting, setRatingSubmitting] = useState({});

  const visible =
    currentUser.role === "admin" ? requests : requests.filter((item) => item.userId === currentUser.id);

  const receivedMessages = useMemo(
    () =>
      messages
        .filter((item) => item.sellerId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [messages, currentUser.id]
  );

  const sentMessages = useMemo(
    () =>
      messages
        .filter((item) => item.buyerId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [messages, currentUser.id]
  );

  const getDraft = (messageId) => ratingDrafts[messageId] || { rating: "5", review: "" };

  const onDraftChange = (messageId, patch) => {
    setRatingDrafts((prev) => ({
      ...prev,
      [messageId]: {
        ...getDraft(messageId),
        ...patch
      }
    }));
  };

  const onMarkRead = async (messageId) => {
    try {
      await markMarketplaceMessageRead(messageId, currentUser.id);
    } catch (error) {
      alert(error.message || "Failed to mark message as read");
    }
  };

  const onConfirmSale = async (messageId) => {
    try {
      await confirmSaleFromMessage(messageId, currentUser.id);
      alert("Sale confirmed. Buyer can now rate you.");
    } catch (error) {
      alert(error.message || "Failed to confirm sale");
    }
  };

  const onRejectSale = async (messageId) => {
    try {
      await rejectSaleFromMessage(messageId, currentUser.id);
      alert("Message rejected.");
    } catch (error) {
      alert(error.message || "Failed to reject message");
    }
  };

  const onSubmitRating = async (messageId) => {
    const draft = getDraft(messageId);
    setRatingSubmitting((prev) => ({ ...prev, [messageId]: true }));

    try {
      await submitSellerRating(messageId, {
        buyerId: currentUser.id,
        rating: Number(draft.rating),
        review: draft.review
      });

      setRatingDrafts((prev) => {
        const next = { ...prev };
        delete next[messageId];
        return next;
      });

      alert("Seller rated successfully");
    } catch (error) {
      alert(error.message || "Failed to submit rating");
    } finally {
      setRatingSubmitting((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pickup Status, Messages & Ratings"
        subtitle="Track requests, manage seller inbox conversations, confirm sales, and submit post-sale ratings"
      />

      {visible.map((item) => (
        <Card key={item.id}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              {item.saleItemName ? `${item.saleItemName} • ` : ""}
              {item.wasteType} • {item.quantity} kg
            </CardTitle>
            <Badge className={statusColors[item.status]}>{item.status}</Badge>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-slate-600 md:grid-cols-4 md:items-center">
            <p>Pickup: {item.pickupDate}</p>
            <p>Points: {item.points}</p>
            <p>User: {item.userName}</p>
            <select
              value={item.status}
              onChange={(event) => updateStatus(item.id, event.target.value)}
              className="rounded-md border border-slate-200 px-3 py-2"
            >
              {requestStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>
      ))}

      {visible.length === 0 ? (
        <Card>
          <CardContent className="p-5 text-center text-sm text-slate-500">No requests found yet.</CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Marketplace Messages And Rating Section</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Received (Seller Inbox)</h3>

            {receivedMessages.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-500">
                No received messages yet.
              </p>
            ) : (
              receivedMessages.map((item) => (
                <article key={item.id} className="space-y-3 rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.listingName}</p>
                      <p className="text-xs text-slate-500">
                        From {item.buyerName} • {formatDate(item.createdAt)}
                      </p>
                    </div>
                    <Badge className={messageStatusColors[item.status] || "bg-slate-100 text-slate-700 border-slate-200"}>
                      {item.status}
                    </Badge>
                  </div>

                  <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">{item.messageText}</p>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "Sent" ? (
                      <Button variant="outline" className="h-8 px-3 text-xs" onClick={() => onMarkRead(item.id)}>
                        Mark as Read
                      </Button>
                    ) : null}

                    {!item.saleConfirmed && item.status !== "Rejected" ? (
                      <>
                        <Button className="h-8 px-3 text-xs" onClick={() => onConfirmSale(item.id)}>
                          Confirm Sale
                        </Button>
                        <Button
                          variant="outline"
                          className="h-8 border-rose-500 px-3 text-xs text-rose-700 hover:bg-rose-50"
                          onClick={() => onRejectSale(item.id)}
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      <p className="text-xs text-emerald-700">
                        {item.status === "Rejected"
                          ? `Rejected on ${formatDate(item.rejectedAt)}`
                          : `Sale confirmed on ${formatDate(item.confirmedAt)}`}
                      </p>
                    )}
                  </div>

                  {item.rating !== null ? (
                    <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                      <p className="font-semibold">Buyer Rating: {item.rating}/5</p>
                      <p className="mt-1 text-emerald-700">{item.review || "No written review provided."}</p>
                    </div>
                  ) : null}
                </article>
              ))
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Sent (Buyer Messages)</h3>

            {sentMessages.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-500">
                You have not sent any messages yet.
              </p>
            ) : (
              sentMessages.map((item) => {
                const draft = getDraft(item.id);
                return (
                  <article key={item.id} className="space-y-3 rounded-lg border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.listingName}</p>
                        <p className="text-xs text-slate-500">
                          Seller: {item.sellerName} • {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <Badge className={messageStatusColors[item.status] || "bg-slate-100 text-slate-700 border-slate-200"}>
                        {item.status}
                      </Badge>
                    </div>

                    <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">{item.messageText}</p>

                    {!item.saleConfirmed && item.status !== "Rejected" ? (
                      <p className="text-xs text-slate-500">Waiting for seller confirmation before rating is enabled.</p>
                    ) : null}

                    {item.status === "Rejected" ? (
                      <p className="text-xs text-rose-700">Seller rejected this request on {formatDate(item.rejectedAt)}.</p>
                    ) : null}

                    {item.saleConfirmed && item.rating === null ? (
                      <div className="space-y-2 rounded-md border border-slate-200 bg-white p-3">
                        <p className="text-sm font-semibold text-slate-900">Rate this seller</p>
                        <div className="grid gap-2 md:grid-cols-[140px,1fr] md:items-start">
                          <select
                            value={draft.rating}
                            onChange={(event) => onDraftChange(item.id, { rating: event.target.value })}
                            className="rounded-md border border-slate-200 px-2 py-2 text-sm"
                          >
                            <option value="5">5 - Excellent</option>
                            <option value="4">4 - Good</option>
                            <option value="3">3 - Average</option>
                            <option value="2">2 - Poor</option>
                            <option value="1">1 - Very Poor</option>
                          </select>
                          <textarea
                            rows={3}
                            value={draft.review}
                            onChange={(event) => onDraftChange(item.id, { review: event.target.value })}
                            placeholder="Optional feedback"
                            className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <Button
                          className="h-8 px-3 text-xs"
                          disabled={Boolean(ratingSubmitting[item.id])}
                          onClick={() => onSubmitRating(item.id)}
                        >
                          {ratingSubmitting[item.id] ? "Submitting..." : "Submit Rating"}
                        </Button>
                      </div>
                    ) : null}

                    {item.rating !== null ? (
                      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                        <p className="font-semibold">Your Rating: {item.rating}/5</p>
                        <p className="mt-1 text-emerald-700">{item.review || "No written review provided."}</p>
                      </div>
                    ) : null}
                  </article>
                );
              })
            )}
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
