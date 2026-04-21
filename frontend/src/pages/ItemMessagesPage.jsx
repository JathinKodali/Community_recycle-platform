import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useAppData } from "../lib/AppContext";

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

function getChatEntries(thread) {
  if (!thread) {
    return [];
  }

  if (Array.isArray(thread.chat) && thread.chat.length > 0) {
    return thread.chat;
  }

  if (thread.messageText) {
    return [
      {
        id: `fallback-${thread.id}`,
        senderId: thread.buyerId,
        senderName: thread.buyerName,
        text: thread.messageText,
        createdAt: thread.createdAt
      }
    ];
  }

  return [];
}

export default function ItemMessagesPage() {
  const navigate = useNavigate();
  const { itemId } = useParams();
  const {
    currentUser,
    saleListings,
    messages,
    markMarketplaceMessageRead,
    confirmSaleFromMessage,
    rejectSaleFromMessage,
    replyToMessageThread,
    refreshMessages
  } = useAppData();
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replySending, setReplySending] = useState({});

  const listing = useMemo(() => saleListings.find((item) => item.id === Number(itemId)), [saleListings, itemId]);

  const isOwner = listing && listing.userId === currentUser.id;

  const itemMessages = useMemo(
    () =>
      messages
        .filter((item) => item.listingId === Number(itemId))
        .sort((a, b) => b.id - a.id),
    [messages, itemId]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      refreshMessages().catch(() => {
        // Ignore transient polling errors and continue polling.
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const onMarkRead = async (messageId) => {
    try {
      await markMarketplaceMessageRead(messageId, currentUser.id);
    } catch (error) {
      alert(error.message || "Failed to mark message as read");
    }
  };

  const onApprove = async (messageId) => {
    try {
      await confirmSaleFromMessage(messageId, currentUser.id);
      alert("Message approved and sale confirmed.");
    } catch (error) {
      alert(error.message || "Failed to approve message");
    }
  };

  const onReject = async (messageId) => {
    try {
      await rejectSaleFromMessage(messageId, currentUser.id);
      alert("Message rejected.");
    } catch (error) {
      alert(error.message || "Failed to reject message");
    }
  };

  const onReplyDraftChange = (messageId, value) => {
    setReplyDrafts((prev) => ({ ...prev, [messageId]: value }));
  };

  const onSendReply = async (messageId) => {
    const draft = (replyDrafts[messageId] || "").trim();

    if (!draft) {
      alert("Please enter a reply message");
      return;
    }

    setReplySending((prev) => ({ ...prev, [messageId]: true }));

    try {
      await replyToMessageThread(messageId, {
        senderId: currentUser.id,
        senderName: currentUser.name,
        messageText: draft
      });

      setReplyDrafts((prev) => ({ ...prev, [messageId]: "" }));
    } catch (error) {
      alert(error.message || "Failed to send reply");
    } finally {
      setReplySending((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  if (!listing) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-slate-600">Listing not found.</p>
          <Button className="mt-4" onClick={() => navigate("/items")}>
            Back to Items
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!isOwner) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-slate-600">Only the seller who uploaded this item can manage these messages.</p>
          <Button className="mt-4" onClick={() => navigate("/items")}>
            Back to Items
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-2xl font-semibold text-slate-900">
        <button onClick={() => navigate("/items")} className="rounded-md p-1 hover:bg-slate-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span>Item Messages</span>
      </div>

      <PageHeader
        title={listing.name}
        subtitle="Reply, approve, or reject buyers directly from this uploaded item"
        right={
          <Badge className={listing.status === "Sold" ? "bg-slate-100 text-slate-700" : "bg-emerald-100 text-emerald-700"}>
            {listing.status}
          </Badge>
        }
      />

      {itemMessages.length === 0 ? (
        <Card>
          <CardContent className="p-5 text-center text-sm text-slate-500">No messages received for this item yet.</CardContent>
        </Card>
      ) : (
        itemMessages.map((item) => (
          <Card key={item.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="text-base">{item.buyerName}</CardTitle>
              <Badge className={messageStatusColors[item.status] || "bg-slate-100 text-slate-700 border-slate-200"}>
                {item.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <p className="text-xs text-slate-500">Started: {formatDate(item.createdAt)}</p>

              <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Conversation</p>
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {getChatEntries(item).map((entry) => {
                    const mine = Number(entry.senderId) === currentUser.id;

                    return (
                      <div key={entry.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[88%] rounded-lg px-3 py-2 ${
                            mine ? "bg-brand-500 text-white" : "border border-slate-200 bg-white text-slate-800"
                          }`}
                        >
                          <p className={`text-xs ${mine ? "text-white/80" : "text-slate-500"}`}>{entry.senderName}</p>
                          <p className="mt-1 whitespace-pre-wrap text-sm">{entry.text}</p>
                          <p className={`mt-1 text-[11px] ${mine ? "text-white/75" : "text-slate-400"}`}>
                            {formatDate(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {item.status === "Sent" ? (
                  <Button variant="outline" className="h-8 px-3 text-xs" onClick={() => onMarkRead(item.id)}>
                    Mark as Read
                  </Button>
                ) : null}

                {!item.saleConfirmed && item.status !== "Rejected" ? (
                  <>
                    <Button className="h-8 px-3 text-xs" onClick={() => onApprove(item.id)}>
                      Approve Sale
                    </Button>
                    <Button
                      variant="outline"
                      className="h-8 border-rose-500 px-3 text-xs text-rose-700 hover:bg-rose-50"
                      onClick={() => onReject(item.id)}
                    >
                      Reject
                    </Button>
                  </>
                ) : null}
              </div>

              {item.status !== "Rejected" ? (
                <div className="space-y-2 rounded-md border border-slate-200 bg-white p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Reply as Seller</p>
                  <textarea
                    rows={3}
                    value={replyDrafts[item.id] || ""}
                    onChange={(event) => onReplyDraftChange(item.id, event.target.value)}
                    placeholder="Write your reply to the buyer"
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  />
                  <Button className="h-8 px-3 text-xs" disabled={Boolean(replySending[item.id])} onClick={() => onSendReply(item.id)}>
                    {replySending[item.id] ? "Sending..." : "Send Reply"}
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-rose-700">Rejected on {formatDate(item.rejectedAt)}</p>
              )}

              {item.saleConfirmed ? (
                <p className="text-xs text-emerald-700">Approved on {formatDate(item.confirmedAt)}</p>
              ) : null}

              {item.rating !== null ? (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  <p className="font-semibold">Buyer Rating: {item.rating}/5</p>
                  <p className="mt-1 text-emerald-700">{item.review || "No written review provided."}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
