import { createClient } from "./client";

export async function getConversations() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Error fetching conversations:", error);
    return [];
  }

  return data;
}

export async function createConversation(title: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, title })
    .select()
    .single();

  if (error) {
    console.error("Error creating conversation:", error);
    return null;
  }

  return data;
}

export async function updateConversationTitle(id: string, title: string) {
  const supabase = createClient();

  const { error } = await supabase
    .from("conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) console.error("Error updating conversation:", error);
}

export async function deleteConversation(id: string) {
  const supabase = createClient();

  const { error } = await supabase.from("conversations").delete().eq("id", id);

  if (error) console.error("Error deleting conversation:", error);
}
