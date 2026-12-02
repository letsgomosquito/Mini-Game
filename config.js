// Supabase settings for the shared leaderboard.
// Find both in Supabase: Project Settings → API (or the "Connect" button).
// The anon/publishable key is meant to be public; the table's security rules
// (supabase-setup.sql) only let it read scores and add new ones.
// Leave these empty to play without the online leaderboard.
window.SUDOKU_CONFIG = {
  SUPABASE_URL: '',      // e.g. 'https://abcdefghijkl.supabase.co'
  SUPABASE_ANON_KEY: ''  // the long 'anon' public key, or a 'sb_publishable_...' key
};
