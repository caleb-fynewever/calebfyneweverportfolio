# Connect the games leaderboard

1. Create a Supabase project. Run the SQL files in `migrations/` in filename order in its SQL Editor, or apply it with the Supabase CLI migration workflow.
2. Create a Google OAuth web client in Google Cloud. Add the Supabase callback shown in Authentication → Sign In / Providers → Google to Google's authorized redirect URIs. Configure the consent screen and test users as needed. Enter the Google client ID and secret in that Supabase provider and enable it.
3. In Supabase Authentication → URL Configuration, set the production site URL and allow the exact return addresses you use, including `https://calebfynewever.com/games/`, `http://localhost:3000/games/`, and `http://127.0.0.1:3000/games/`.
4. Copy the root `.env.example` to `.env.local`. Set the project URL and the **publishable** key from the Supabase dashboard. Restart the development server. For GitHub Pages, set repository Actions variables with those same two names and rebuild. The Google secret belongs only in Supabase.
5. Sign in with Google in the games header, choose a public username, finish a game, and wait for the leaderboard save confirmation. Open the same puzzle date in a private window to check that the posted time appears.

Each board ranks the fastest 25 players for one game and UTC puzzle date. The All time view ranks each player’s best time for that game across dates. Players appear under their chosen usernames. In-progress runs sync privately to their accounts. The clock starts when you open a game and continues while you are away. Hints add 30 seconds and become available again after 20 seconds. The database accepts one score per authenticated player and puzzle, computes the 30-second hint penalty, and prevents editing submitted scores. Timing and completion are reported by the browser. These are casual rankings, not server-verified competitive times. A new puzzle edition uses separate browser storage from the previous game rules.

[Supabase Google sign-in instructions](https://supabase.com/docs/guides/auth/social-login/auth-google)
