import { supabase } from "./supabase";

function getAccessToken(): string | null {
  return localStorage.getItem("ok_admin_token");
}

export async function uploadProductImage(file: File): Promise<string> {
  console.log("Starting upload to Supabase...", file.name);

  const token = getAccessToken();
  console.log("Has token:", !!token);

  if (!token) {
    throw new Error("You must be logged in to upload images");
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: token,
    refresh_token: token,
  });

  if (sessionError) {
    console.error("Session error:", sessionError);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: "",
      password: "",
    });
    if (signInError) {
      throw new Error("Failed to authenticate with storage");
    }
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  console.log("Is authenticated:", !!session);

  if (!session) {
    throw new Error("You must be logged in to upload images");
  }

  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `public/${fileName}`;

  console.log("Upload path:", filePath);

  const { error: uploadError } = await supabase.storage
    .from("products")
    .upload(filePath, file);

  if (uploadError) {
    console.error("Supabase upload error:", uploadError);
    throw new Error(`Failed to upload image: ${uploadError.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("products").getPublicUrl(filePath);

  console.log("Public URL:", publicUrl);
  return publicUrl;
}

export async function deleteProductImage(imageUrl: string): Promise<void> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error("You must be logged in to delete images");
    }

    await supabase.auth.setSession({
      access_token: token,
      refresh_token: token,
    });
    const urlParts = imageUrl.split("/");
    const publicIndex = urlParts.indexOf("public");

    if (publicIndex !== -1) {
      const filePath = urlParts.slice(publicIndex).join("/");
      console.log("Deleting file path:", filePath);

      const { error } = await supabase.storage
        .from("products")
        .remove([filePath]);

      if (error) {
        console.error("Failed to delete image:", error);
        throw new Error(`Failed to delete image: ${error.message}`);
      }

      console.log("Image deleted successfully");
    } else {
      console.warn("Could not extract file path from URL:", imageUrl);
    }
  } catch (err) {
    console.error("Error deleting image:", err);
    throw err;
  }
}
