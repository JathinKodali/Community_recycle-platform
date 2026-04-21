import express from "express";
import cors from "cors";
import {
  addMessage,
  addRequest,
  addSaleListing,
  messages,
  removeSaleListing,
  requests,
  saleListings,
  updateMessage,
  updateRequest,
  updateSaleListing,
  users
} from "./data/store.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const pointMultipliers = {
  Plastic: 10,
  Paper: 6,
  Glass: 8,
  Metal: 12,
  "E-Waste": 15,
  Organic: 5
};

function getNextReplyId() {
  return (
    messages.reduce((maxId, item) => {
      const localMax = (item.chat || []).reduce((innerMax, entry) => Math.max(innerMax, Number(entry.id) || 0), 0);
      return Math.max(maxId, localMax);
    }, 0) + 1
  );
}

function buildChatEntry({ senderId, senderName, fallbackName, messageText, createdAt }) {
  return {
    id: getNextReplyId(),
    senderId: Number(senderId),
    senderName: senderName || fallbackName,
    text: messageText.trim(),
    createdAt
  };
}

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

app.get("/users", (_, res) => {
  res.json(users);
});

app.get("/requests", (_, res) => {
  res.json(requests);
});

app.get("/messages", (req, res) => {
  const { userId, sellerId, buyerId, listingId } = req.query;
  let visible = messages;

  if (userId) {
    const id = Number(userId);
    visible = visible.filter((item) => item.sellerId === id || item.buyerId === id);
  }

  if (sellerId) {
    visible = visible.filter((item) => item.sellerId === Number(sellerId));
  }

  if (buyerId) {
    visible = visible.filter((item) => item.buyerId === Number(buyerId));
  }

  if (listingId) {
    visible = visible.filter((item) => item.listingId === Number(listingId));
  }

  return res.json(visible);
});

app.get("/sale-listings", (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.json(saleListings);
  }

  const visible = saleListings.filter((item) => item.userId === Number(userId));
  return res.json(visible);
});

app.post("/sale-listings", (req, res) => {
  const { userId, userName, name, category, recyclableType, condition, price, image } = req.body;

  if (!userId || !name || !category || !condition) {
    return res.status(400).json({ message: "Missing required listing fields" });
  }

  const id = saleListings.length ? Math.max(...saleListings.map((item) => item.id)) + 1 : 1;

  const payload = {
    id,
    userId: Number(userId),
    userName,
    name,
    category,
    recyclableType: recyclableType || "Plastic",
    condition,
    price: Number(price) || 0,
    image: image || "",
    status: "Available",
    listedAt: new Date().toISOString()
  };

  addSaleListing(payload);
  return res.status(201).json(payload);
});

app.patch("/sale-listings/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  if (!["Available", "Sold"].includes(status)) {
    return res.status(400).json({ message: "Invalid listing status" });
  }

  const updated = updateSaleListing(id, { status });

  if (!updated) {
    return res.status(404).json({ message: "Listing not found" });
  }

  return res.json(updated);
});

app.post("/messages", (req, res) => {
  const { listingId, sellerId, sellerName, buyerId, buyerName, messageText } = req.body;

  if (!listingId || !sellerId || !buyerId || !messageText?.trim()) {
    return res.status(400).json({ message: "Missing required message fields" });
  }

  if (Number(sellerId) === Number(buyerId)) {
    return res.status(400).json({ message: "You cannot message yourself" });
  }

  const listing = saleListings.find((item) => item.id === Number(listingId));

  if (!listing) {
    return res.status(404).json({ message: "Listing not found" });
  }

  if (listing.status !== "Available") {
    return res.status(400).json({ message: "You can only message sellers for available listings" });
  }

  const existingThread = [...messages]
    .filter(
      (item) =>
        item.listingId === Number(listingId) &&
        item.sellerId === Number(sellerId) &&
        item.buyerId === Number(buyerId) &&
        item.status !== "Rejected"
    )
    .sort((a, b) => b.id - a.id)[0];

  const createdAt = new Date().toISOString();

  if (existingThread) {
    const chatEntry = buildChatEntry({
      senderId: buyerId,
      senderName: buyerName,
      fallbackName: existingThread.buyerName,
      messageText,
      createdAt
    });

    const updated = updateMessage(existingThread.id, {
      chat: [...(existingThread.chat || []), chatEntry],
      messageText: chatEntry.text,
      lastMessageAt: chatEntry.createdAt,
      status: existingThread.saleConfirmed ? existingThread.status : "Sent"
    });

    return res.json(updated);
  }

  const id = messages.length ? Math.max(...messages.map((item) => item.id)) + 1 : 1;
  const chatEntry = buildChatEntry({
    senderId: buyerId,
    senderName: buyerName,
    fallbackName: `Buyer ${buyerId}`,
    messageText,
    createdAt
  });

  const payload = {
    id,
    listingId: Number(listingId),
    listingName: listing.name,
    listingPrice: Number(listing.price) || 0,
    sellerId: Number(sellerId),
    sellerName: sellerName || listing.userName || `Seller ${listing.userId}`,
    buyerId: Number(buyerId),
    buyerName: buyerName || `Buyer ${buyerId}`,
    messageText: chatEntry.text,
    chat: [chatEntry],
    status: "Sent",
    saleConfirmed: false,
    createdAt,
    lastMessageAt: createdAt,
    readAt: null,
    confirmedAt: null,
    rejectedAt: null,
    rating: null,
    review: "",
    ratedAt: null
  };

  addMessage(payload);
  return res.status(201).json(payload);
});

app.post("/messages/:id/replies", (req, res) => {
  const id = Number(req.params.id);
  const { senderId, senderName, messageText } = req.body;
  const existing = messages.find((item) => item.id === id);

  if (!existing) {
    return res.status(404).json({ message: "Message thread not found" });
  }

  if (!senderId || !messageText?.trim()) {
    return res.status(400).json({ message: "Missing required reply fields" });
  }

  const numericSenderId = Number(senderId);

  if (numericSenderId !== existing.sellerId && numericSenderId !== existing.buyerId) {
    return res.status(403).json({ message: "You are not part of this message thread" });
  }

  if (existing.status === "Rejected") {
    return res.status(400).json({ message: "Cannot reply to a rejected conversation" });
  }

  const createdAt = new Date().toISOString();
  const fallbackName = numericSenderId === existing.sellerId ? existing.sellerName : existing.buyerName;
  const chatEntry = buildChatEntry({
    senderId: numericSenderId,
    senderName,
    fallbackName,
    messageText,
    createdAt
  });

  const updated = updateMessage(id, {
    chat: [...(existing.chat || []), chatEntry],
    messageText: chatEntry.text,
    lastMessageAt: createdAt,
    status: existing.saleConfirmed ? existing.status : numericSenderId === existing.sellerId ? "Read" : "Sent"
  });

  return res.json(updated);
});

app.patch("/messages/:id/read", (req, res) => {
  const id = Number(req.params.id);
  const { readerId } = req.body;
  const existing = messages.find((item) => item.id === id);

  if (!existing) {
    return res.status(404).json({ message: "Message not found" });
  }

  if (readerId && existing.sellerId !== Number(readerId) && existing.buyerId !== Number(readerId)) {
    return res.status(403).json({ message: "You are not allowed to read this message" });
  }

  const nextStatus = existing.status === "Sent" ? "Read" : existing.status;
  const updated = updateMessage(id, {
    status: nextStatus,
    readAt: existing.readAt || new Date().toISOString()
  });

  return res.json(updated);
});

app.patch("/messages/:id/confirm-sale", (req, res) => {
  const id = Number(req.params.id);
  const { sellerId } = req.body;
  const existing = messages.find((item) => item.id === id);

  if (!existing) {
    return res.status(404).json({ message: "Message not found" });
  }

  if (existing.sellerId !== Number(sellerId)) {
    return res.status(403).json({ message: "Only the seller can confirm this sale" });
  }

  if (existing.saleConfirmed) {
    return res.json({ message: existing });
  }

  if (existing.status === "Rejected") {
    return res.status(400).json({ message: "Cannot approve a rejected message" });
  }

  const listing = saleListings.find((item) => item.id === existing.listingId);

  if (!listing) {
    return res.status(404).json({ message: "Associated listing not found" });
  }

  if (listing.status === "Sold" && Number(listing.soldToUserId) !== existing.buyerId) {
    return res.status(400).json({ message: "Listing is already sold to another buyer" });
  }

  const soldAt = new Date().toISOString();
  const updatedListing = updateSaleListing(existing.listingId, {
    status: "Sold",
    soldToUserId: existing.buyerId,
    soldAt
  });

  const updatedMessage = updateMessage(id, {
    saleConfirmed: true,
    status: "Sale Confirmed",
    confirmedAt: soldAt,
    readAt: existing.readAt || soldAt
  });

  const relatedMessages = messages
    .filter((item) => item.listingId === existing.listingId && item.id !== id && !item.saleConfirmed && item.status !== "Rejected")
    .map((item) =>
      updateMessage(item.id, {
        status: "Rejected",
        rejectedAt: soldAt,
        readAt: item.readAt || soldAt
      })
    )
    .filter(Boolean);

  return res.json({ message: updatedMessage, listing: updatedListing, relatedMessages });
});

app.patch("/messages/:id/reject", (req, res) => {
  const id = Number(req.params.id);
  const { sellerId } = req.body;
  const existing = messages.find((item) => item.id === id);

  if (!existing) {
    return res.status(404).json({ message: "Message not found" });
  }

  if (existing.sellerId !== Number(sellerId)) {
    return res.status(403).json({ message: "Only the seller can reject this message" });
  }

  if (existing.saleConfirmed) {
    return res.status(400).json({ message: "Cannot reject a confirmed sale" });
  }

  if (existing.status === "Rejected") {
    return res.json(existing);
  }

  const rejectedAt = new Date().toISOString();
  const updated = updateMessage(id, {
    status: "Rejected",
    rejectedAt,
    readAt: existing.readAt || rejectedAt
  });

  return res.json(updated);
});

app.patch("/messages/:id/rate", (req, res) => {
  const id = Number(req.params.id);
  const { buyerId, rating, review } = req.body;
  const existing = messages.find((item) => item.id === id);

  if (!existing) {
    return res.status(404).json({ message: "Message not found" });
  }

  if (!existing.saleConfirmed) {
    return res.status(400).json({ message: "Rating is available only after sale confirmation" });
  }

  if (existing.buyerId !== Number(buyerId)) {
    return res.status(403).json({ message: "Only the confirmed buyer can rate this seller" });
  }

  if (existing.rating !== null) {
    return res.status(400).json({ message: "Seller already rated for this sale" });
  }

  const numericRating = Number(rating);

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: "Rating must be an integer between 1 and 5" });
  }

  const ratedAt = new Date().toISOString();
  const updated = updateMessage(id, {
    rating: numericRating,
    review: String(review || "").trim(),
    ratedAt,
    status: "Rated"
  });

  return res.json(updated);
});

app.delete("/sale-listings/:id", (req, res) => {
  const id = Number(req.params.id);
  const removed = removeSaleListing(id);

  if (!removed) {
    return res.status(404).json({ message: "Listing not found" });
  }

  return res.json({ message: "Listing removed", listing: removed });
});

app.post("/requests", (req, res) => {
  const { userId, userName, wasteType, quantity, image, pickupDate, saleListingId, saleItemName } = req.body;

  if (!userId || !wasteType || !quantity || !pickupDate) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  let linkedListing = null;

  if (saleListingId) {
    linkedListing = saleListings.find((item) => item.id === Number(saleListingId));

    if (!linkedListing) {
      return res.status(400).json({ message: "Selected sale listing does not exist" });
    }

    if (linkedListing.userId !== Number(userId)) {
      return res.status(403).json({ message: "You can only request pickup for your own listing" });
    }

    if (linkedListing.status !== "Available") {
      return res.status(400).json({ message: "Only unsold listed items can be picked up" });
    }
  }

  const id = requests.length ? Math.max(...requests.map((r) => r.id)) + 1 : 1;
  const points = Number(quantity) * (pointMultipliers[wasteType] || 5);

  const payload = {
    id,
    userId,
    userName,
    wasteType,
    quantity: Number(quantity),
    image: image || "",
    pickupDate,
    status: "Pending",
    points,
    saleListingId: saleListingId ? Number(saleListingId) : null,
    saleItemName: saleItemName || linkedListing?.name || "",
    createdAt: new Date().toISOString()
  };

  addRequest(payload);
  return res.status(201).json(payload);
});

app.patch("/requests/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const validStatuses = ["Pending", "Approved", "Completed"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const updated = updateRequest(id, { status });

  if (!updated) {
    return res.status(404).json({ message: "Request not found" });
  }

  return res.json(updated);
});

app.listen(PORT, () => {
  console.log(`Mock API running on http://localhost:${PORT}`);
});
