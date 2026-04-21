import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  confirmSaleMessage,
  createMessage,
  createRequest,
  createSaleListing,
  deleteSaleListing,
  getMessages,
  getRequests,
  getSaleListings,
  getUsers,
  markMessageRead,
  patchRequestStatus,
  patchSaleListingStatus,
  rejectSaleMessage,
  rateSellerMessage,
  sendMessageReply
} from "./api";
import { getCurrentUser, setCurrentUser as persistUser } from "./auth";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [requests, setRequests] = useState([]);
  const [saleListings, setSaleListings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [requestData, listingData, userData, messageData] = await Promise.all([
        getRequests(),
        getSaleListings(),
        getUsers(),
        getMessages()
      ]);
      setRequests(requestData);
      setSaleListings(listingData);
      setUsers(userData);
      setMessages(messageData);
    } finally {
      setLoading(false);
    }
  };

  const refreshMessages = async () => {
    const latest = await getMessages();
    setMessages(latest);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const login = (user) => {
    persistUser(user);
    setCurrentUser(user);
  };

  const addNewRequest = async (payload) => {
    const created = await createRequest(payload);
    setRequests((prev) => [created, ...prev]);
  };

  const updateStatus = async (id, status) => {
    const updated = await patchRequestStatus(id, status);
    setRequests((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };

  const addSaleItem = async (payload) => {
    const created = await createSaleListing(payload);
    setSaleListings((prev) => [created, ...prev]);
  };

  const updateSaleItemStatus = async (id, status) => {
    const updated = await patchSaleListingStatus(id, status);
    setSaleListings((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };

  const removeSaleItem = async (id) => {
    await deleteSaleListing(id);
    setSaleListings((prev) => prev.filter((item) => item.id !== id));
  };

  const sendSellerMessage = async (payload) => {
    const created = await createMessage(payload);
    setMessages((prev) => {
      const exists = prev.some((item) => item.id === created.id);
      if (exists) {
        return prev.map((item) => (item.id === created.id ? created : item));
      }
      return [created, ...prev];
    });
    return created;
  };

  const replyToMessageThread = async (messageId, payload) => {
    const updated = await sendMessageReply(messageId, payload);
    setMessages((prev) => prev.map((item) => (item.id === messageId ? updated : item)));
    return updated;
  };

  const markMarketplaceMessageRead = async (messageId, readerId) => {
    const updated = await markMessageRead(messageId, readerId);
    setMessages((prev) => prev.map((item) => (item.id === messageId ? updated : item)));
    return updated;
  };

  const confirmSaleFromMessage = async (messageId, sellerId) => {
    const result = await confirmSaleMessage(messageId, sellerId);
    const updatedMessage = result.message || result;

    setMessages((prev) => {
      const relatedById = new Map((result.relatedMessages || []).map((item) => [item.id, item]));

      return prev.map((item) => {
        if (item.id === messageId) {
          return updatedMessage;
        }

        if (relatedById.has(item.id)) {
          return relatedById.get(item.id);
        }

        return item;
      });
    });

    if (result.listing) {
      setSaleListings((prev) => prev.map((item) => (item.id === result.listing.id ? result.listing : item)));
    }

    return updatedMessage;
  };

  const rejectSaleFromMessage = async (messageId, sellerId) => {
    const updated = await rejectSaleMessage(messageId, sellerId);
    setMessages((prev) => prev.map((item) => (item.id === messageId ? updated : item)));
    return updated;
  };

  const submitSellerRating = async (messageId, payload) => {
    const updated = await rateSellerMessage(messageId, payload);
    setMessages((prev) => prev.map((item) => (item.id === messageId ? updated : item)));
    return updated;
  };

  const value = useMemo(
    () => ({
      currentUser,
      setCurrentUser,
      login,
      requests,
      saleListings,
      messages,
      users,
      loading,
      addNewRequest,
      updateStatus,
      addSaleItem,
      updateSaleItemStatus,
      removeSaleItem,
      sendSellerMessage,
      replyToMessageThread,
      markMarketplaceMessageRead,
      confirmSaleFromMessage,
      rejectSaleFromMessage,
      submitSellerRating,
      refreshMessages,
      reload: loadInitialData
    }),
    [currentUser, requests, saleListings, messages, users, loading]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppData must be used within AppProvider");
  }
  return context;
}
