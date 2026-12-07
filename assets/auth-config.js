/* Sign-in settings for prologicstrategies.com.
   Fill in url and anonKey from the Supabase project (Project Settings > API) to switch sign-in on.
   Both are public by design. Never put a service_role key or any provider's client secret here:
   those go only in the Supabase dashboard.
   providers: the buttons people see, in this order. Each one must also be switched on in
   Supabase (Authentication > Sign In / Providers), or its button will show an error. */
window.PrologicAuthConfig = {
  url: "",
  anonKey: "",
  providers: ["google", "facebook", "discord", "twitch", "twitter"]
};
