# Connect the games leaderboard

1. Create a Supabase project. Run the SQL files in `migrations/` in filename order (`202612020001_puzzle_scores.sql`, `202612020002_game_accounts.sql`, `202612100001_games_v2.sql`, `202612100002_pixel_puzzles.sql`, `202612100003_submit_game_score.sql`) in its SQL Editor, or apply them with the Supabase CLI migration workflow.
2. Create a Google OAuth web client in Google Cloud. Add the Supabase callback shown in Authentication → Sign In / Providers → Google to Google's authorized redirect URIs. Configure the consent screen and test users as needed. Enter the Google client ID and secret in that Supabase provider and enable it.
3. In Supabase Authentication → URL Configuration, set the production site URL and allow the exact return addresses you use, including `https://calebfynewever.com/games/`, `http://localhost:3000/games/`, and `http://127.0.0.1:3000/games/`.
4. Copy the root `.env.example` to `.env.local`. Set the project URL and the **publishable** key from the Supabase dashboard. Restart the development server. For GitHub Pages, set repository Actions variables with those same two names and rebuild. The Google secret belongs only in Supabase.
5. Sign in with Google in the games header, choose a public username, finish a game, and wait for the leaderboard save confirmation. Open the same puzzle date in a private window to check that the posted score or time appears.

Each board ranks the top 25 players for one game, mode (`daily` or `endless`), and UTC puzzle date (plus `All time` personal bests across dates). Players appear under their chosen usernames, and replaying to beat a score updates their personal best on the board automatically via a database trigger that rejects worse attempts. In-progress runs and personal bests sync privately to player accounts. Timing and scores are reported by the browser—these are casual rankings, not server-verified competitive times.

[Supabase Google sign-in instructions](https://supabase.com/docs/guides/auth/social-login/auth-google)
