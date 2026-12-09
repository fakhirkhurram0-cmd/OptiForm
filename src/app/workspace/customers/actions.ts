
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function addCustomer(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Please sign in first.");

  const full_name = String(formData.get("full_name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();

  if (!full_name || !phone) {
    throw new Error("Name and phone are required.");
  }

  const { error } = await supabase.from("customers").insert({
    owner_id: user.id,
    full_name,
    phone,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/workspace/customers");
}

export async function deleteCustomer(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Please sign in first.");

  const id = String(formData.get("customer_id") || "");

  const { error } = await supabase
    .from("customers")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/workspace/customers");
}
