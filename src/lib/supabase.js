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


export async function getInstallments(userId) {
  if (!supabase) return [];
  if (!userId) throw new Error('You must be signed in to load installments.');
  const { data, error } = await supabase
    .from('installments')
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getInstallmentPayments(userId) {
  if (!supabase) return [];
  if (!userId) throw new Error('You must be signed in to load payment history.');
  const { data, error } = await supabase
    .from('installment_payments')
    .select('*')
    .eq('user_id', userId)
    .order('paid_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function payInstallment(installmentId, paymentMethod) {
  if (!supabase) throw new Error('Payment ledger requires a connected account.');
  if (!installmentId || !paymentMethod) throw new Error('Choose an installment and payment method.');
  const { data, error } = await supabase.rpc('pay_xpay_installment', {
    p_installment_id: installmentId,
    p_payment_method: paymentMethod,
  });
  if (error) throw error;
  return data;
}
