/* Sign-in settings for prologicstrategies.com.
   The Supabase project is "W.I.N. Database": it holds sign-in, the players table and the
   W.I.N. Workforce Board (_tools/supabase-setup.sql and _tools/win-setup.sql).
   anonKey holds the project's publishable key (Project Settings > API Keys). Both are public by design. Never put a service_role key or any provider's client secret here:
   those go only in the Supabase dashboard.
   providers: the buttons people see, in this order.
   ready: the providers already switched on in Supabase (Authentication > Sign In / Providers).
   A provider in providers but not in ready shows as "coming soon" and can't be pressed.
   To make one live: switch it on in Supabase, then add its name to ready.
   email: true shows the "Email me a sign-in link" box, the way in while the buttons are coming soon. */
window.PrologicAuthConfig = {
  url: "https://bddktxzyrwjuvdpipktn.supabase.co",
  anonKey: "sb_publishable_JvdgwkBN47ZTG2zJeohdug_1VEAitXu",
  providers: ["google", "facebook", "apple", "discord", "twitch"],
  /* facebook waits for the Meta app to go Live (in development only testers can sign in);
     apple waits for an Apple Developer account (Services ID + key in Supabase). */
  ready: ["google", "discord", "twitch"],
  email: true
};
