import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://mnxsdacuyxnxswefzixw.supabase.co'

const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ueHNkYWN1eXhueHN3ZWZ6aXh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNjE5NDYsImV4cCI6MjA5MzczNzk0Nn0.D7TR9v0ykU_2l-lT4PKapcCwRX5FX5zwIKSfjXOPY9c'

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)