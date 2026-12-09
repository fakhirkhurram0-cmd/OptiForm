
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function saveTemplate(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Please sign in.");

  const template_name = String(formData.get("template_name") || "").trim();

  if (!template_name) throw new Error("Template name is required.");

  const template_data = {
    shop_name: String(formData.get("shop_name") || ""),
    phone: String(formData.get("phone") || ""),
    address: String(formData.get("address") || ""),
    paper_size: String(formData.get("paper_size") || "A4"),
    header_text: String(formData.get("header_text") || ""),
    instructions: String(formData.get("instructions") || ""),
    footer_text: String(formData.get("footer_text") || "")
  };

  const { error } = await supabase
    .from("lab_templates")
    .insert({
      owner_id: user.id,
      template_name,
      template_data
    });

  if (error) throw new Error(error.message);

  revalidatePath("/workspace/lab-templates");
}

export async function deleteTemplate(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Please sign in.");

  const id = String(formData.get("template_id") || "");

  const { error } = await supabase
    .from("lab_templates")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/workspace/lab-templates");
}
