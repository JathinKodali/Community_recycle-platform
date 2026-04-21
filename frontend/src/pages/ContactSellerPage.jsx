import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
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

export default function ContactSellerPage() {
  const navigate = useNavigate();
  const { itemId } = useParams();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { currentUser, saleListings, users, messages, sendSellerMessage, replyToMessageThread, refreshMessages } = useAppData();

  const item = useMemo(() => saleListings.find((entry) => entry.id === Number(itemId)), [itemId, saleListings]);
  const seller = useMemo(() => users.find((entry) => entry.id === item?.userId), [item?.userId, users]);
  const thread = useMemo(
    () =>
      [...messages]
        .filter((entry) => entry.listingId === Number(itemId) && entry.sellerId === item?.userId && entry.buyerId === currentUser.id)
        .sort((a, b) => b.id - a.id)[0],
    [messages, itemId, item?.userId, currentUser.id]
  );
  const chatEntries = useMemo(() => getChatEntries(thread), [thread]);

  useEffect(() => {
    const timer = setInterval(() => {
      refreshMessages().catch(() => {
        // Ignore transient polling errors and continue polling.
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!item) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-slate-600">Item not found.</p>
          <Button className="mt-4" onClick={() => navigate("/items")}>
            Back to Items
          </Button>
        </CardContent>
      </Card>
    );
  }

  const sellerName = seller?.name || item.userName || `Seller ${item.id}`;
  const sellerEmail = seller?.email || `seller${item.id}@recycle.demo`;
  const sellerPhone = `+1 (555) 10${String(item.userId || item.id).padStart(2, "0")}`;

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!message.trim()) {
      alert("Please enter a message");
      return;
    }

    if (currentUser.id === item.userId) {
      alert("You cannot message your own listing.");
      return;
    }

    setSending(true);

    try {
      if (thread) {
        await replyToMessageThread(thread.id, {
          senderId: currentUser.id,
          senderName: currentUser.name,
          messageText: message.trim()
        });
      } else {
        await sendSellerMessage({
          listingId: item.id,
          sellerId: item.userId,
          sellerName,
          buyerId: currentUser.id,
          buyerName: currentUser.name,
          messageText: message.trim()
        });
      }
      setMessage("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex items-center gap-2 text-2xl font-semibold text-slate-900">
        <button onClick={() => navigate("/items")} className="rounded-md p-1 hover:bg-slate-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span>Contact Seller</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            {item.image ? (
              <img src={item.image} alt={item.name} className="h-52 w-full rounded-lg object-cover" />
            ) : (
              <div className="flex h-52 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-100 via-white to-lime-100 px-6">
                <p className="text-center text-xl font-semibold text-slate-800">{item.name}</p>
              </div>
            )}
            <h2 className="mt-3 text-xl font-semibold text-slate-900">{item.name}</h2>
            <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
              <MapPin className="h-4 w-4" />
              Listed by {item.userName || "Community member"}
            </p>
            <p className="mt-2 text-sm text-slate-600">Category: {item.category || "Other"}</p>
            <p className="text-sm text-slate-600">Recyclable Type: {item.recyclableType || "Other"}</p>
            <p className="mt-2 text-sm text-slate-600">Condition: {item.condition}</p>
            <p className="mt-2 text-2xl font-bold text-brand-600">{item.price === 0 ? "FREE" : `$${item.price}`}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-900">{sellerName}</h3>
              {thread ? (
                <Badge className={messageStatusColors[thread.status] || "bg-slate-100 text-slate-700 border-slate-200"}>
                  {thread.status}
                </Badge>
              ) : null}
            </div>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-600" />
                {sellerEmail}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-600" />
                {sellerPhone}
              </p>
            </div>

            <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Chat</p>

              {chatEntries.length === 0 ? (
                <p className="text-sm text-slate-500">Start the conversation with this seller.</p>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {chatEntries.map((entry) => {
                    const mine = Number(entry.senderId) === currentUser.id;
                    return (
                      <div key={entry.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                            mine ? "bg-brand-500 text-white" : "bg-white text-slate-800 border border-slate-200"
                          }`}
                        >
                          <p className={`text-xs ${mine ? "text-white/80" : "text-slate-500"}`}>{entry.senderName}</p>
                          <p className="mt-1 whitespace-pre-wrap">{entry.text}</p>
                          <p className={`mt-1 text-[11px] ${mine ? "text-white/75" : "text-slate-400"}`}>
                            {formatDate(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <form className="mt-4 space-y-3" onSubmit={onSubmit}>
              <label className="block text-sm font-medium text-slate-700">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your message..."
                className="w-full rounded-md border border-slate-200 px-3 py-2"
              />
              <Button type="submit" className="w-full" disabled={sending}>
                {sending ? "Sending..." : thread ? "Send Reply" : "Send Message"}
              </Button>
            </form>

            <p className="mt-3 text-xs text-slate-500">
              Once the seller confirms your purchase, you can rate them from the History page.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
