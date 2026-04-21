import { useMemo, useState } from "react";
import { CalendarDays, PackagePlus, RefreshCw, Upload } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useAppData } from "../lib/AppContext";

const recyclableTypes = ["Plastic", "Paper", "Glass", "Metal", "E-Waste", "Organic", "Wood"];
const saleCategories = ["Furniture", "Clothing", "Electronics", "Books", "Kitchen", "Tools", "Other"];
const conditions = ["Used - Like New", "Used - Good", "Used - Fair", "Used - Poor"];

export default function RequestPage() {
  const { currentUser, requests, saleListings, addNewRequest, addSaleItem, updateSaleItemStatus } = useAppData();
  const [listingSubmitting, setListingSubmitting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [listingForm, setListingForm] = useState({
    name: "",
    category: saleCategories[0],
    recyclableType: recyclableTypes[0],
    condition: conditions[0],
    price: "",
    image: ""
  });
  const [pickupForm, setPickupForm] = useState({
    saleListingId: "",
    quantity: 1,
    pickupDate: "",
    image: ""
  });

  const myListings = useMemo(
    () => saleListings.filter((item) => item.userId === currentUser.id),
    [saleListings, currentUser.id]
  );

  const activePickupListingIds = useMemo(
    () =>
      new Set(
        requests
          .filter((request) => request.userId === currentUser.id && request.saleListingId && request.status !== "Completed")
          .map((request) => request.saleListingId)
      ),
    [requests, currentUser.id]
  );

  const eligibleListings = useMemo(
    () => myListings.filter((item) => item.status === "Available" && !activePickupListingIds.has(item.id)),
    [myListings, activePickupListingIds]
  );

  const onListingChange = (event) => {
    const { name, value } = event.target;
    setListingForm((prev) => ({ ...prev, [name]: value }));
  };

  const onPickupChange = (event) => {
    const { name, value } = event.target;
    setPickupForm((prev) => ({ ...prev, [name]: value }));
  };

  const onImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPickupForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const onListingImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setListingForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const onListingSubmit = async (event) => {
    event.preventDefault();
    setListingSubmitting(true);
    try {
      await addSaleItem({
        userId: currentUser.id,
        userName: currentUser.name,
        name: listingForm.name.trim(),
        category: listingForm.category,
        recyclableType: listingForm.recyclableType,
        condition: listingForm.condition,
        price: Number(listingForm.price) || 0,
        image: listingForm.image
      });
      setListingForm({
        name: "",
        category: saleCategories[0],
        recyclableType: recyclableTypes[0],
        condition: conditions[0],
        price: "",
        image: ""
      });
      alert("Item listed for sale successfully");
    } finally {
      setListingSubmitting(false);
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    const selectedListing = eligibleListings.find((item) => item.id === Number(pickupForm.saleListingId));
    if (!selectedListing) {
      alert("Please select an unsold listed item for pickup.");
      return;
    }

    setSubmitting(true);
    try {
      await addNewRequest({
        userId: currentUser.id,
        userName: currentUser.name,
        wasteType: selectedListing.recyclableType || recyclableTypes[0],
        quantity: Number(pickupForm.quantity),
        pickupDate: pickupForm.pickupDate,
        image: pickupForm.image,
        saleListingId: selectedListing.id,
        saleItemName: selectedListing.name
      });
      alert("Pickup request submitted successfully");
      setPickupForm({ saleListingId: "", quantity: 1, pickupDate: "", image: "" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sell First, Request Pickup If Unsold"
        subtitle="List your item for sale and request pickup only when it remains unsold"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackagePlus className="h-5 w-5 text-brand-600" />
              List Item for Sale
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="space-y-4" onSubmit={onListingSubmit}>
              <div>
                <label className="mb-1 block text-sm font-medium">Item Name</label>
                <input
                  className="w-full rounded-md border border-slate-200 px-3 py-2"
                  name="name"
                  value={listingForm.name}
                  onChange={onListingChange}
                  placeholder="Example: Wooden chair"
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Category</label>
                  <select
                    className="w-full rounded-md border border-slate-200 px-3 py-2"
                    name="category"
                    value={listingForm.category}
                    onChange={onListingChange}
                  >
                    {saleCategories.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Condition</label>
                  <select
                    className="w-full rounded-md border border-slate-200 px-3 py-2"
                    name="condition"
                    value={listingForm.condition}
                    onChange={onListingChange}
                  >
                    {conditions.map((condition) => (
                      <option key={condition} value={condition}>
                        {condition}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Recyclable Type</label>
                  <select
                    className="w-full rounded-md border border-slate-200 px-3 py-2"
                    name="recyclableType"
                    value={listingForm.recyclableType}
                    onChange={onListingChange}
                  >
                    {recyclableTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-md border border-slate-200 px-3 py-2"
                    name="price"
                    value={listingForm.price}
                    onChange={onListingChange}
                    placeholder="0 for free"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Item Image (Optional)</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                  <Upload className="h-4 w-4" />
                  Upload listing image
                  <input type="file" accept="image/*" className="hidden" onChange={onListingImage} />
                </label>
                {listingForm.image ? (
                  <img src={listingForm.image} alt="listing preview" className="mt-3 h-28 w-28 rounded-lg object-cover" />
                ) : null}
              </div>

              <Button type="submit" disabled={listingSubmitting}>
                {listingSubmitting ? "Listing..." : "List Item"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Request Pickup for Unsold Item</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="space-y-4" onSubmit={onSubmit}>
              <div>
                <label className="mb-1 block text-sm font-medium">Select Unsold Listed Item</label>
                <select
                  className="w-full rounded-md border border-slate-200 px-3 py-2"
                  name="saleListingId"
                  value={pickupForm.saleListingId}
                  onChange={onPickupChange}
                  required
                >
                  <option value="">Choose an item</option>
                  {eligibleListings.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.recyclableType || "Other"})
                    </option>
                  ))}
                </select>
                {eligibleListings.length === 0 ? (
                  <p className="mt-2 text-xs text-amber-700">
                    No eligible unsold items available. List an item or complete existing pickup requests first.
                  </p>
                ) : null}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Quantity (kg)</label>
                <input
                  type="number"
                  min="1"
                  className="w-full rounded-md border border-slate-200 px-3 py-2"
                  name="quantity"
                  value={pickupForm.quantity}
                  onChange={onPickupChange}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Pickup Date</label>
                <div className="relative">
                  <CalendarDays className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="date"
                    className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3"
                    name="pickupDate"
                    value={pickupForm.pickupDate}
                    onChange={onPickupChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Image Upload</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                  <Upload className="h-4 w-4" />
                  Upload item image
                  <input type="file" accept="image/*" className="hidden" onChange={onImage} />
                </label>
                {pickupForm.image ? (
                  <img src={pickupForm.image} alt="preview" className="mt-3 h-28 w-28 rounded-lg object-cover" />
                ) : null}
              </div>

              <Button type="submit" disabled={submitting || eligibleListings.length === 0}>
                {submitting ? "Submitting..." : "Submit Pickup Request"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Sale Listings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {myListings.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-sm text-slate-500">
                  {item.category} • {item.condition} • ${item.price}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={item.status === "Sold" ? "bg-slate-100 text-slate-700" : "bg-emerald-100 text-emerald-700"}>
                  {item.status}
                </Badge>
                {item.status === "Available" ? (
                  <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => updateSaleItemStatus(item.id, "Sold")}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Mark as Sold
                  </Button>
                ) : null}
              </div>
            </div>
          ))}

          {myListings.length === 0 ? (
            <p className="text-sm text-slate-500">No items listed yet. Add your first sale item above.</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
