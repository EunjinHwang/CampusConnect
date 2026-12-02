import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getProducts,
  PRODUCT_CATEGORIES,
  categoryLabel,
} from "../lib/products";

// CampusConnect - Sprint 3 and Sprint 5
// Subtasks: Merchandise catalog, category browsing and product filters
// Author: Omar
//
// Displays active merchandise products from Supabase.
// Filtering and sorting happen in the browser.

const SORT_OPTIONS = [
  { value: "name", label: "Name (A–Z)" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const DEFAULT_FILTERS = {
  search: "",
  category: "all",
  source: "all", // "all" | "campus" | "event" | an event id
  sort: "name",
  inStockOnly: false,
};

function productEmoji(product) {
  if (product.name === "CampusConnect Hoodie") return "🧥";
  if (product.name === "CampusConnect T-Shirt") return "👕";
  if (product.name === "CampusConnect Water Bottle") return "🥤";
  return "🛍️";
}

export default function Store() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Step 1: Load products from Supabase.
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const data = await getProducts();
        if (active) {
          setProducts(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load merchandise.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // Events that currently have merchandise, for the event filter.
  const eventsWithMerch = useMemo(() => {
    const byId = new Map();
    for (const product of products) {
      if (product.event) byId.set(product.event.id, product.event.title);
    }
    return [...byId].map(([id, title]) => ({ id, title }));
  }, [products]);

  // Step 2: Apply search, category, event and stock filters, then sort.
  const visibleProducts = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (
        query &&
        !product.name.toLowerCase().includes(query) &&
        !(product.description || "").toLowerCase().includes(query)
      ) {
        return false;
      }
      if (filters.category !== "all" && product.category !== filters.category) {
        return false;
      }
      if (filters.source === "campus" && product.event) return false;
      if (filters.source === "event" && !product.event) return false;
      if (
        !["all", "campus", "event"].includes(filters.source) &&
        product.event?.id !== filters.source
      ) {
        return false;
      }
      if (filters.inStockOnly && product.stock === 0) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      if (filters.sort === "price-asc") return Number(a.price) - Number(b.price);
      if (filters.sort === "price-desc") return Number(b.price) - Number(a.price);
      return a.name.localeCompare(b.name);
    });
  }, [products, filters]);

  const filtersActive =
    JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  function updateFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value }));
  }

  // Step 3: Display loading and error messages.
  if (loading) {
    return <p className="text-slate-600">Loading merchandise...</p>;
  }

  if (error) {
    return (
      <section>
        <h1 className="text-2xl font-bold text-emerald-950">
          Campus Merchandise
        </h1>
        <p role="alert" className="mt-4 text-red-600">
          Could not load merchandise: {error}
        </p>
      </section>
    );
  }

  const chipClass = (selected) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
      selected
        ? "bg-emerald-900 text-white"
        : "border border-slate-300 bg-white text-slate-700 hover:bg-emerald-50"
    }`;

  const fieldClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100";

  return (
    <section>
      {/* Step 4: Store heading */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-emerald-950">
          Campus Merchandise
        </h1>
        <p className="mt-2 text-slate-600">
          Explore merchandise for the CampusConnect community and its events.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-slate-600">
          No merchandise products are available yet.
        </p>
      ) : (
        <>
          {/* Step 5: Category browsing */}
          <div
            role="group"
            aria-label="Browse by category"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={filters.category === "all"}
              onClick={() => updateFilter("category", "all")}
              className={chipClass(filters.category === "all")}
            >
              All
            </button>
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                aria-pressed={filters.category === category.value}
                onClick={() => updateFilter("category", category.value)}
                className={chipClass(filters.category === category.value)}
              >
                {category.label}
              </button>
            ))}
          </div>

          {/* Step 6: Product filters */}
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <input
              type="search"
              aria-label="Search merchandise"
              placeholder="Search merchandise..."
              value={filters.search}
              onChange={(event) => updateFilter("search", event.target.value)}
              className={`${fieldClass} min-w-0 flex-1`}
            />

            <select
              aria-label="Filter by campus or event merchandise"
              value={filters.source}
              onChange={(event) => updateFilter("source", event.target.value)}
              className={fieldClass}
            >
              <option value="all">All merchandise</option>
              <option value="campus">Campus merchandise</option>
              <option value="event">Event merchandise</option>
              {eventsWithMerch.length > 0 && (
                <optgroup label="By event">
                  {eventsWithMerch.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.title}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <select
              aria-label="Sort products"
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className={fieldClass}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={filters.inStockOnly}
                onChange={(event) =>
                  updateFilter("inStockOnly", event.target.checked)
                }
                className="h-4 w-4 accent-emerald-800"
              />
              In stock only
            </label>
          </div>

          {/* Result count and reset */}
          <div className="mt-4 mb-4 flex items-center justify-between text-sm text-slate-600">
            <p role="status">
              {visibleProducts.length} of {products.length} product
              {products.length === 1 ? "" : "s"}
            </p>
            {filtersActive && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="font-semibold text-emerald-800 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Step 7: Display products or a no-match message */}
          {visibleProducts.length === 0 ? (
            <div className="rounded-lg border bg-white p-6 text-center text-slate-600">
              <p>No products match these filters.</p>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="mt-3 font-semibold text-emerald-800 hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  {/* Product image */}
                  <div className="flex h-44 items-center justify-center bg-emerald-50">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-5xl" aria-hidden="true">
                        {productEmoji(product)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    {/* Category and event badges */}
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
                        {categoryLabel(product.category)}
                      </span>
                      {product.event && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">
                          🎟️ {product.event.title}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 text-lg font-bold text-slate-900">
                      {product.name}
                    </h2>

                    <p className="mt-2 text-sm text-slate-600">
                      {product.description || "Campus merchandise product."}
                    </p>

                    <p className="mt-3 text-xl font-bold text-emerald-900">
                      ${Number(product.price).toFixed(2)}
                    </p>

                    <p
                      className={`mt-1 text-sm ${
                        product.stock === 0
                          ? "font-semibold text-red-600"
                          : "text-slate-500"
                      }`}
                    >
                      {product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} available`}
                    </p>

                    {/* Open the selected product details */}
                    <div className="mt-auto pt-4">
                      <Link
                        to={`/store/${product.id}`}
                        className="block rounded-lg bg-emerald-900 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-800"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
