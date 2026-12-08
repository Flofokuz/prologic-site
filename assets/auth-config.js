/* Sign-in settings for prologicstrategies.com.
   The Supabase project is "W.I.N. Database": it holds sign-in, the players table and the
   W.I.N. Workforce Board (_tools/supabase-setup.sql and _tools/win-setup.sql).
   anonKey holds the project's publishable key (Project Settings > API Keys). Both are public by design. Never put a service_role key or any provider's client secret here:
   those go only in the Supabase dashboard.
   providers: the buttons people see, in this order. Each one must also be switched on in
   Supabase (Authentication > Sign In / Providers), or its button will show an error. */
window.PrologicAuthConfig = {
  url: "https://bddktxzyrwjuvdpipktn.supabase.co",
  anonKey: "sb_publishable_JvdgwkBN47ZTG2zJeohdug_1VEAitXu",
  providers: ["google", "facebook", "discord", "twitch", "x"]
};
