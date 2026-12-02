
import { supabase } from "./supabase";

// CampusConnect - Sprint 3 and Sprint 5
// Subtasks: Merchandise product detail views, categories and event merchandise
// Author: Omar
//
// Reusable functions for reading merchandise from Supabase.

// Merchandise categories (must match the check constraint on products.category).
export const PRODUCT_CATEGORIES = [
  { value: "apparel", label: "Apparel" },
  { value: "collectibles", label: "Collectibles" },
  { value: "accessories", label: "Accessories" },
];

// Display label for a category value.
export function categoryLabel(value) {
  return (
    PRODUCT_CATEGORIES.find((category) => category.value === value)?.label ||
    "Merchandise"
  );
}

// Product fields plus the linked event (if any).
// The event is null for campus merchandise, or when the event isn't visible.
const PRODUCT_FIELDS =
  "id, name, description, price, image_url, stock, is_active, category, event_id, event:events(id, title)";

// Get all active merchandise products.
export async function getProducts() {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_FIELDS)
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) throw error;

  return data ?? [];
}

// Get one active product by its unique ID.
export async function getProductById(id) {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_FIELDS)
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Get active merchandise linked to one event.
export async function getProductsByEvent(eventId) {
  const { data, error } = await supabase
    .from("products")
    .select("id, name, price, image_url, stock, category")
    .eq("event_id", eventId)
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) throw error;

  return data ?? [];
}
