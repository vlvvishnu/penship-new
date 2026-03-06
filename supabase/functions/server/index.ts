/**
 * PENSHIP API SERVER v2.1 (WITH PASSWORD RESET)
 * - Reset password endpoint added
 */

 import { Hono } from "npm:hono@4.0.0";
 import { cors } from "npm:hono/cors";
 import { logger } from "npm:hono/logger";
 import { createClient } from "jsr:@supabase/supabase-js@2";
 import * as kv from "./kv_store.tsx";
 
 const app = new Hono();
 
 /* =======================================================
    SUPABASE CLIENTS
 ======================================================= */
 
 const getSupabaseAdmin = () =>
   createClient(
     Deno.env.get("SUPABASE_URL")!,
     Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
   );
 
 /* =======================================================
    CORS FIX (CRITICAL)
 ======================================================= */
 
 app.use(
   "*",
   cors({
     origin: "https://penship.in",
     allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
     allowHeaders: ["Content-Type", "Authorization"],
     credentials: true,
   })
 );
 
 app.options("*", (c) => c.text("", 200));
 app.use("*", logger());
 
 app.get("/server/debug-profile", async (c) => {
  const authHeader = c.req.header("Authorization");
  
  if (!authHeader) {
    return c.json({ step: "FAIL", reason: "No auth header" });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } }
  );

  const { data: { user }, error } = await supabase.auth.getUser();

  return c.json({
    step: error ? "AUTH_FAIL" : "AUTH_OK",
    userId: user?.id ?? null,
    error: error?.message ?? null,
    hasSupaUrl: !!Deno.env.get("SUPABASE_URL"),
    hasAnonKey: !!Deno.env.get("SUPABASE_ANON_KEY"),
    hasServiceKey: !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
  });
});

 /* =======================================================
    AUTH VALIDATION
 ======================================================= */
 
 async function extractUserId(c: any): Promise<string | null> {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.error("Missing or malformed Authorization header");
    return null;
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    }
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    console.error("JWT validation failed:", error);
    return null;
  }

  return user.id;
}

 
 /* =======================================================
    SIGNUP (CREATES PROFILE ROW)
 ======================================================= */
 
 app.post("/server/signup", async (c) => {
   try {
     const { email, password, fullName } = await c.req.json();
 
     if (!email || !password) {
       return c.json({ error: "Email and password required" }, 400);
     }
 
     const supabase = getSupabaseAdmin();
 
     const { data, error } = await supabase.auth.admin.createUser({
       email,
       password,
       email_confirm: true,
       user_metadata: { full_name: fullName || "" },
     });
 
     if (error) return c.json({ error: error.message }, 400);
 
     await supabase.from("profiles").insert({
       id: data.user.id,
       email,
       full_name: fullName || "",
       avatar_url: null,
       created_at: new Date().toISOString(),
       updated_at: new Date().toISOString(),
     });
 
     return c.json({ success: true });
   } catch (err: any) {
     return c.json({ error: err.message }, 500);
   }
 });
 
 /* =======================================================
    PROFILE (TABLE BASED)
 ======================================================= */
 
 app.get("/server/profile", async (c) => {
   const userId = await extractUserId(c);
   if (!userId) return c.json({ error: "Unauthorized" }, 401);
 
   const supabase = getSupabaseAdmin();
 
   const { data, error } = await supabase
     .from("profiles")
     .select("*")
     .eq("id", userId)
     .single();
 
   if (error) return c.json({ error: "Profile not found" }, 404);
 
   return c.json(data);
 });
 
 app.put("/server/profile", async (c) => {
   const userId = await extractUserId(c);
   if (!userId) return c.json({ error: "Unauthorized" }, 401);
 
   const { name, bio } = await c.req.json();
 
   const supabase = getSupabaseAdmin();
 
   const { data, error } = await supabase
     .from("profiles")
     .update({
       full_name: name,
       bio: bio,
       updated_at: new Date().toISOString(),
     })
     .eq("id", userId)
     .select()
     .single();
 
   if (error) return c.json({ error: "Update failed" }, 500);
 
   return c.json(data);
 });
 
 /* =======================================================
    AVATAR UPLOAD
 ======================================================= */
 
 app.post("/server/profile/avatar", async (c) => {
   const userId = await extractUserId(c);
   if (!userId) return c.json({ error: "Unauthorized" }, 401);
 
   const formData = await c.req.formData();
   const file = formData.get("avatar") as File;
   if (!file) return c.json({ error: "No file" }, 400);
 
   const supabase = getSupabaseAdmin();
   const bucket = "make-a195e4fb-avatars";
 
   const filePath = `${userId}/${Date.now()}.${file.name.split(".").pop()}`;
   const buffer = await file.arrayBuffer();
 
   const { error } = await supabase.storage
     .from(bucket)
     .upload(filePath, buffer, { upsert: true });
 
   if (error) return c.json({ error: "Upload failed" }, 500);
 
   const { data } = await supabase.storage
     .from(bucket)
     .createSignedUrl(filePath, 31536000);
 
   await supabase
     .from("profiles")
     .update({
       avatar_url: data?.signedUrl,
       updated_at: new Date().toISOString(),
     })
     .eq("id", userId);
 
   return c.json({ avatar_url: data?.signedUrl });
 });
 
 /* =======================================================
    PASSWORD CHANGE
 ======================================================= */
 
 app.post("/server/profile/password", async (c) => {
   const userId = await extractUserId(c);
   if (!userId) return c.json({ error: "Unauthorized" }, 401);
 
   const { currentPassword, newPassword } = await c.req.json();
 
   const supabaseAdmin = getSupabaseAdmin();
   const { data: userData } =
     await supabaseAdmin.auth.admin.getUserById(userId);
 
   const supabaseClient = createClient(
     Deno.env.get("SUPABASE_URL")!,
     Deno.env.get("SUPABASE_ANON_KEY")!
   );
 
   const { error: verifyError } =
     await supabaseClient.auth.signInWithPassword({
       email: userData.user?.email!,
       password: currentPassword,
     });
 
   if (verifyError)
     return c.json({ error: "Current password incorrect" }, 401);
 
   await supabaseAdmin.auth.admin.updateUserById(userId, {
     password: newPassword,
   });
 
   return c.json({ success: true });
 });

 /* =======================================================
    PASSWORD RESET (TEMP PASSWORD) - NEW!
 ======================================================= */
 
 app.post("/server/reset-password", async (c) => {
   try {
     const { email } = await c.req.json();
     
     if (!email) {
       return c.json({ error: "Email required" }, 400);
     }

     const supabaseAdmin = getSupabaseAdmin();

     // Check if user exists
     const { data: users, error: searchError } = await supabaseAdmin.auth.admin.listUsers();
     
     if (searchError) {
       console.error("Error searching users:", searchError);
       return c.json({ success: true }); // Don't reveal if email exists
     }

     const user = users.users.find(u => u.email === email);

     if (!user) {
       // Don't reveal that email doesn't exist (security)
       return c.json({ success: true });
     }

     // Generate temporary password
     const tempPassword = `Temp${Math.random().toString(36).slice(2, 10)}!${Date.now().toString().slice(-4)}`;

     // Update user password
     const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
       password: tempPassword,
       user_metadata: { temp_password_set: true }
     });

     if (updateError) {
       console.error("Error updating password:", updateError);
       return c.json({ error: "Failed to reset password" }, 500);
     }

     // TODO: Send email with temp password via Brevo
     // For now, just log it (REMOVE IN PRODUCTION!)
     console.log(`🔐 Temporary password for ${email}: ${tempPassword}`);
     
     // You should integrate with Brevo here to send the email
     // Example:
     // await sendBrevoEmail({
     //   to: email,
     //   subject: "Password Reset - Penship",
     //   html: `Your temporary password is: ${tempPassword}`
     // });

     return c.json({ success: true });
   } catch (err: any) {
     console.error("Password reset error:", err);
     return c.json({ error: err.message }, 500);
   }
 });
 
 /* =======================================================
    START SERVER
 ======================================================= */
 
 Deno.serve(app.fetch);