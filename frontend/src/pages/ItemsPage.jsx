import { ArrowLeft, MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../lib/AppContext";

export default function ItemsPage() {
  const navigate = useNavigate();
  const { saleListings, currentUser } = useAppData();
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Items");

  const categories = useMemo(() => {
    const dynamicCategories = Array.from(new Set(saleListings.map((item) => item.category).filter(Boolean)));
    return ["All Items", ...dynamicCategories];
  }, [saleListings]);

  const filteredListings = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return saleListings
      .filter((item) => item.status === "Available")
      .filter((item) => selectedCategory === "All Items" || item.category === selectedCategory)
      .filter((item) => {
        if (!query) return true;
        const searchableText = [item.name, item.category, item.recyclableType, item.condition, item.userName]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return searchableText.includes(query);
      });
  }, [saleListings, searchText, selectedCategory]);

  return (
    <div className="space-y-4">
      <div className="mb-1 flex items-center gap-2 text-2xl font-semibold text-slate-900">
        <button onClick={() => navigate("/home")} className="rounded-md p-1 hover:bg-slate-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span>Browse Items</span>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
        <input
          placeholder="Search for items..."
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          className="w-full rounded-md border border-slate-200 bg-white py-3 pl-9 pr-3 text-sm"
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800">Categories</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full border px-3 py-1.5 text-xs ${
                selectedCategory === category
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <p className="text-lg font-semibold text-slate-900">{filteredListings.length} Items Available</p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredListings.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
            <div className="relative h-40">
              {item.image ? (
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 via-white to-lime-100">
                  <p className="px-4 text-center text-lg font-semibold text-slate-700">{item.name}</p>
                </div>
              )}
              {item.price === 0 ? (
                <span className="absolute right-2 top-2 rounded bg-brand-500 px-2 py-0.5 text-xs font-semibold text-white">
                  FREE
                </span>
              ) : null}
            </div>

            <div className="p-3">
              <h3 className="text-base font-semibold text-slate-900">{item.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
                Listed by {item.userName || "Community member"}
              </p>
              <p className="mt-2 text-xs text-slate-500">Category: {item.category || "Other"}</p>
              <p className="text-xs text-slate-500">Recyclable Type: {item.recyclableType || "Other"}</p>
              <p className="text-xs text-slate-500">Condition: {item.condition}</p>

              <div className="mt-2 flex items-center justify-between">
                <p className="text-2xl font-bold text-brand-600">{item.price === 0 ? "FREE" : `$${item.price}`}</p>
              </div>

              <button
                onClick={() =>
                  item.userId === currentUser.id ? navigate(`/items/${item.id}/messages`) : navigate(`/items/${item.id}/contact`)
                }
                className="mt-3 w-full rounded-md bg-brand-500 px-3 py-2 text-sm font-medium text-white hover:bg-brand-600"
              >
                {item.userId === currentUser.id ? "Manage Messages" : "Contact Seller"}
              </button>
            </div>
          </article>
        ))}

        {filteredListings.length === 0 ? (
          <article className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 md:col-span-2 xl:col-span-3">
            No items found for your filters. Try a different category or search term.
          </article>
        ) : null}
      </div>
    </div>
  );
}
