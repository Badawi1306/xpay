import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const supabase = url && anonKey ? createClient(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null;

export const isSupabaseConfigured = Boolean(supabase);

export async function getProfile(userId) {
  if (!supabase) return null;
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getTransactions(userId) {
  if (!supabase) return [];
  const { data, error } = await supabase.from('transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function saveTransaction(userId, transaction) {
  if (!supabase) return null;
  // userId is kept in the signature for call-site clarity. The RPC derives the
  // actual user from auth.uid() so the browser cannot impersonate another user.
  if (!userId) throw new Error('You must be signed in to save a transaction.');
  const { data, error } = await supabase.rpc('create_xpay_transaction', {
    p_transaction_code: transaction.id,
    p_product_name: transaction.productName,
    p_product_category: transaction.category || 'Game',
    p_amount: transaction.total,
    p_installment_count: transaction.tenor,
    p_installment_amount: transaction.monthly,
    p_metadata: transaction,
  });
  if (error) throw error;
  return data;
}
