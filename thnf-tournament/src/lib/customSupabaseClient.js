import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pmuqhdmebubjchhbqpvt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtdXFoZG1lYnViamNoaGJxcHZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNjY5MjQsImV4cCI6MjA3MDg0MjkyNH0.jLkawTUQPi5cjdxHcjfT7fWn-t340o1bgEFFw1UVCu4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);