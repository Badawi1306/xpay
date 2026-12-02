import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase, getProfile, getTransactions, saveTransaction } from './lib/supabase';

const W = 402;
const IMG = {
  login: { file: 'Login.png', w: 402, h: 874 },
  register: { file: 'Register.png', w: 402, h: 874 },
  terms: { file: 'T&C.png', w: 402, h: 3479 },
  'otp-method': { file: 'OTP.png', w: 402, h: 874 },
  'otp-verify': { file: 'OTP-1.png', w: 402, h: 874 },
  home: { file: 'home.png', w: 402, h: 1443, nav: 'home' },
  deals: { file: 'deals.png', w: 402, h: 1397, nav: 'deals' },
  product: { file: 'product.png', w: 402, h: 1237, cta: 'product' },
  'installment-2': { file: 'installment-2.png', w: 402, h: 1274, cta: 'installment-2' },
  'installment-3': { file: 'installment-3.png', w: 402, h: 1274, cta: 'installment-3' },
  'installment-4': { file: 'installment-4.png', w: 402, h: 1274, cta: 'installment-4' },
  'installment-6': { file: 'installment-6.png', w: 402, h: 1274, cta: 'installment-6' },
  pin: { file: 'PIN Confirmation.png', w: 402, h: 877 },
  success: { file: 'Payment Confirmation.png', w: 402, h: 877 },
  failed: { file: 'Payment Failed.png', w: 402, h: 877 },
  pending: { file: 'Payment Pending.png', w: 402, h: 877 },
  profile: { file: 'profile.png', w: 402, h: 803, nav: 'profile' },
  security: { file: 'security.png', w: 402, h: 803, nav: 'security' },
  spending: { file: 'Spending Limit & Financial Overview.png', w: 402, h: 1417 },
  notification: { file: 'Notification.png', w: 402, h: 877 },
  calendar: { file: 'Calender.png', w: 402, h: 877 },
  transactions: { file: 'transactions.png', w: 402, h: 1251, nav: 'transactions' },
  'apply-identity': { file: 'apply-identity.png', w: 402, h: 803, nav: 'apply-identity' },
  'apply-finance': { file: 'apply-finance.png', w: 402, h: 803, nav: 'apply-finance' },
  'apply-review': { file: 'apply-review.png', w: 402, h: 803, nav: 'apply-review' },
};

const PRODUCTS = [
  { id: 'elden-ring', name: 'Elden Ring: Shadow of the Erdtree', category: 'DLC · Steam', price: 198000, original: 330000, monthly4: 49500 },
  { id: 'mlbb', name: 'Mobile Legends 1,000 Diamonds', category: 'Game', price: 208000, original: 260000 },
  { id: 'valorant', name: 'Valorant 2,050 VP', category: 'Top-up', price: 204000, original: 240000 },
  { id: 'hades', name: 'Hades II', category: 'Game', price: 210000, original: 300000 },
  { id: 'cyberpunk', name: 'Cyberpunk 2077: Phantom Liberty', category: 'DLC', price: 182000, original: 280000 },
  { id: 'xbox', name: 'Xbox Game Pass Ultimate 3M', category: 'Subscription', price: 540000, original: 600000 },
  { id: 'genshin', name: 'Genshin Impact Welkin Moon', category: 'Top-up', price: 63200, original: 79000 },
];
const TENORS = [2, 3, 4, 6];
const money = (n) => `Rp${Number(n || 0).toLocaleString('id-ID')}`;
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const writeStore = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const localTransactionsKey = (userId) => `xpay_transactions_${userId}`;
const mapY = (_screen, y) => y;

async function hashPassword(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function Hotspot({ x, y, w, h, screen, onClick, label, className = '' }) {
  const top = mapY(screen, y);
  return <button className={`hotspot ${className}`} aria-label={label} title={label} style={{ left: `${x / W * 100}%`, top: `${top / IMG[screen].h * 100}%`, width: `${w / W * 100}%`, height: `${h / IMG[screen].h * 100}%` }} onClick={onClick} />;
}

function InputOverlay({ x, y, w, h, screen, value, onChange, placeholder, type = 'text', autoComplete, maxLength, inputMode, surface = '#f2f3f5' }) {
  const top = mapY(screen, y);
  return <input className="screen-input" style={{ left: `${x / W * 100}%`, top: `${top / IMG[screen].h * 100}%`, width: `${w / W * 100}%`, height: `${h / IMG[screen].h * 100}%`, background: value ? surface : 'transparent' }} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} type={type} autoComplete={autoComplete} maxLength={maxLength} inputMode={inputMode} />;
}

function ImageScreen({ screen, hotspots = [], inputs = [], nav = false, cta = false, extra = null, footerHotspots = [] }) {
  const config = IMG[screen];
  const imageUrl = `/screens/${encodeURIComponent(config.file)}`;
  return <div className="screen-viewport">
    <div className="screen-scroll">
      <div className="screen-canvas" style={{ aspectRatio: `${config.w}/${config.h}` }}>
        <img className="screen-image" src={imageUrl} alt={`${screen} XPay screen`} draggable="false" />
        {hotspots.map((h, i) => <Hotspot key={`${screen}-h-${i}`} {...h} screen={screen} />)}
        {inputs.map((p, i) => <InputOverlay key={`${screen}-i-${i}`} {...p} screen={screen} />)}
        {extra}
      </div>
    </div>
    {nav && config.nav && <div className="screen-chrome nav-chrome">
      <img src={`/chrome/nav-${config.nav}.png`} alt="XPay navigation" />
      {footerHotspots.map((h, i) => <button key={i} className="footer-hotspot" aria-label={h.label} style={{ left: `${h.x / W * 100}%`, width: `${h.w / W * 100}%` }} onClick={h.onClick} />)}
    </div>}
    {cta && config.cta && <div className={`screen-chrome cta-chrome ${config.cta === 'product' ? 'product-cta' : ''}`}>
      <img src={`/chrome/cta-${config.cta}.png`} alt="XPay action" />
      {footerHotspots.map((h, i) => <button key={i} className="cta-hotspot" aria-label={h.label} style={{ left: `${h.x / W * 100}%`, top: `${h.y}%`, width: `${h.w / W * 100}%`, height: `${h.h}%` }} onClick={h.onClick} />)}
    </div>}
  </div>;
}


function TransactionDataOverlay({ transactions }) {
  const ordered = [...transactions].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return <div className="transaction-data-overlay" aria-label="Your saved XPay transactions">
    {ordered.map((tx) => {
      const stamp = tx.createdAt ? new Date(tx.createdAt) : new Date();
      const date = stamp.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const state = tx.status === 'failed' ? 'Failed' : tx.status === 'pending' ? 'Pending' : 'Active';
      return <article className="transaction-live-card" key={tx.id}>
        <div className="transaction-live-top">
          <div className="transaction-live-icon" aria-hidden="true">✧</div>
          <div className="transaction-live-title">
            <strong>{tx.productName}</strong>
            <span>{tx.category || 'Game'} · {date}</span>
            <span>{tx.tenor} × {money(tx.monthly)} · XPay PayLater</span>
          </div>
          <div className="transaction-live-amount">
            <strong>{money(tx.total)}</strong>
            <span className={`transaction-live-status ${state.toLowerCase()}`}>{state}</span>
          </div>
        </div>
        <div className="transaction-live-meta"><span>Order ID</span><strong>{tx.id}</strong></div>
        <div className="transaction-live-meta"><span>Payment plan</span><strong>{tx.tenor} months</strong></div>
      </article>;
    })}
  </div>;
}

function App() {
  const [screen, setScreen] = useState(() => location.hash.replace('#', '') || (!supabase && readStore('xpay_session', null) ? 'home' : 'login'));
  const [user, setUser] = useState(() => (supabase ? null : readStore('xpay_session', null)));
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState(() => {
    const savedUser = readStore('xpay_session', null);
    return savedUser?.mode === 'local' ? readStore(localTransactionsKey(savedUser.id), []) : [];
  });
  const [fields, setFields] = useState({ email: '', password: '', fullName: '', phone: '', confirmPassword: '', otp: '', pin: '' });
  const [otpMethod, setOtpMethod] = useState('WhatsApp');
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [tenor, setTenor] = useState(4);
  const [currentTransaction, setCurrentTransaction] = useState(null);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState('All');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''), 2600);
  }, []);
  const go = useCallback((next) => {
    setScreen(next);
    location.hash = next;
    document.querySelector('.screen-scroll')?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const applySession = async (session) => {
      if (!active) return;
      const sessionUser = session?.user;
      if (!sessionUser) {
        setUser(null); setProfile(null); setTransactions([]); writeStore('xpay_session', null);
        return;
      }
      const nextUser = { id: sessionUser.id, email: sessionUser.email, name: sessionUser.user_metadata?.full_name || sessionUser.email?.split('@')[0], mode: 'supabase' };
      setUser(nextUser); writeStore('xpay_session', nextUser);
      if (!location.hash) setScreen('home');
      try {
        const [p, tx] = await Promise.all([getProfile(sessionUser.id), getTransactions(sessionUser.id)]);
        if (!active) return;
        setProfile(p);
        setTransactions(tx.map((row) => ({ id: row.transaction_code, productName: row.product_name, category: row.product_category, total: row.amount, tenor: row.installment_count, monthly: row.installment_amount, status: row.status, createdAt: row.created_at })));
      } catch (error) { if (active) notify(`Could not load account data: ${error.message}`); }
    };
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) notify(error.message);
      applySession(data?.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Avoid heavy Supabase queries inside the auth callback itself.
      queueMicrotask(() => applySession(session));
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [notify]);

  useEffect(() => {
    const onHash = () => setScreen(location.hash.replace('#', '') || (user ? 'home' : 'login'));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [user]);

  const update = (key, value) => setFields((old) => ({ ...old, [key]: value }));
  const userName = user?.name || profile?.full_name || 'Gamer';
  const isGuest = user?.mode === 'guest';
  const productPrice = selectedProduct.price;
  const monthly = Math.round(productPrice / tenor);

  async function login() {
    if (!fields.email || !fields.password) return notify('Enter your email and password.');
    setBusy(true);
    try {
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: fields.email.trim().toLowerCase(), password: fields.password });
        if (error) throw error;
        const nextUser = { id: data.user.id, email: data.user.email, name: data.user.user_metadata?.full_name || data.user.email.split('@')[0], mode: 'supabase' };
        setUser(nextUser); writeStore('xpay_session', nextUser);
        try {
          const [nextProfile, nextTransactions] = await Promise.all([getProfile(data.user.id), getTransactions(data.user.id)]);
          setProfile(nextProfile);
          setTransactions(nextTransactions.map((row) => ({ id: row.transaction_code, productName: row.product_name, category: row.product_category, total: row.amount, tenor: row.installment_count, monthly: row.installment_amount, status: row.status, createdAt: row.created_at })));
        } catch (loadError) { notify(`Signed in, but account data could not be loaded: ${loadError.message}`); }
        go('home');
      } else {
        const accounts = readStore('xpay_accounts', []);
        const pwd = await hashPassword(fields.password);
        const account = accounts.find((a) => a.email.toLowerCase() === fields.email.toLowerCase() && a.passwordHash === pwd);
        if (!account) throw new Error('Account not found or password is incorrect. Create an account first, or use your registered demo account.');
        const nextUser = { id: account.id, email: account.email, name: account.fullName, mode: 'local' };
        setUser(nextUser); setTransactions(readStore(localTransactionsKey(account.id), [])); writeStore('xpay_session', nextUser); go('home');
      }
    } catch (error) {
      const message = error.message || 'Login failed.';
      if (/email not confirmed/i.test(message)) {
        notify('Your email is not confirmed yet. Open the confirmation link sent to your inbox, then sign in again.');
      } else {
        notify(message);
      }
    }
    finally { setBusy(false); }
  }

  async function register() {
    if (!fields.fullName.trim() || !fields.email.trim() || !fields.phone.trim() || !fields.password) return notify('Complete all registration fields.');
    if (!acceptedTerms) return notify('Please agree to the Terms & Conditions and Privacy Policy.');
    if (fields.password.length < 8) return notify('Password must contain at least 8 characters.');
    if (fields.password !== fields.confirmPassword) return notify('Passwords do not match.');
    setBusy(true);
    try {
      if (supabase) {
        const normalizedEmail = fields.email.trim().toLowerCase();
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: fields.password,
          options: {
            data: { full_name: fields.fullName.trim(), phone: fields.phone.trim() },
            // Send confirmation links back to the site the user actually opened,
            // instead of falling back to Supabase's default localhost Site URL.
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        update('email', fields.email);
        if (data.session?.user) {
          const nextUser = { id: data.user.id, email: data.user.email, name: fields.fullName, mode: 'supabase' };
          setUser(nextUser); writeStore('xpay_session', nextUser);
          go('home'); notify('Account created successfully.');
        } else {
          // Email confirmation is enabled on the Supabase project. The confirmation
          // email is a link unless an OTP email template/provider has been configured.
          update('email', normalizedEmail);
          go('login');
          notify('Account created. Check your email for the confirmation link, open it, then sign in here. Check Spam too.');
        }
      } else {
        const accounts = readStore('xpay_accounts', []);
        if (accounts.some((a) => a.email.toLowerCase() === fields.email.toLowerCase())) throw new Error('An account with this email already exists.');
        const account = { id: crypto.randomUUID(), fullName: fields.fullName, email: fields.email, phone: fields.phone, passwordHash: await hashPassword(fields.password) };
        writeStore('xpay_accounts', [...accounts, account]);
        update('email', fields.email); notify('Demo OTP: 1234'); go('otp-method');
      }
    } catch (error) { notify(error.message || 'Registration failed.'); }
    finally { setBusy(false); }
  }

  async function verifyOtp() {
    if (fields.otp.length !== 4) return notify('Enter the 4-digit OTP.');
    setBusy(true);
    try {
      if (supabase && !user) {
        const { data, error } = await supabase.auth.verifyOtp({ email: fields.email, token: fields.otp, type: 'email' });
        if (error) throw error;
        if (data.user) {
          const nextUser = { id: data.user.id, email: data.user.email, name: data.user.user_metadata?.full_name || data.user.email.split('@')[0], mode: 'supabase' };
          setUser(nextUser); writeStore('xpay_session', nextUser);
        }
      } else if (!supabase && fields.otp !== '1234') throw new Error('Incorrect demo OTP. Use 1234.');
      if (!user && !supabase) {
        const account = readStore('xpay_accounts', []).find((a) => a.email.toLowerCase() === fields.email.toLowerCase());
        if (!account) throw new Error('Registration session not found. Please register again.');
        const nextUser = { id: account.id, email: account.email, name: account.fullName, mode: 'local' };
        setUser(nextUser); setTransactions(readStore(localTransactionsKey(account.id), [])); writeStore('xpay_session', nextUser);
      }
      go('home'); notify('Welcome to XPay!');
    } catch (error) { notify(error.message || 'OTP verification failed.'); }
    finally { setBusy(false); }
  }

  async function logout() {
    if (supabase && user?.mode === 'supabase') await supabase.auth.signOut();
    setUser(null); setProfile(null); setTransactions([]); writeStore('xpay_session', null); go('login');
  }

  function startCheckout() {
    if (!user || isGuest) { notify('Please log in to purchase with XPay.'); go('login'); return; }
    if (user.mode === 'supabase' && !profile) {
      // The profile trigger may still be completing; the checkout remains a prototype transaction.
    }
    go(`installment-${tenor}`);
  }

  async function confirmPurchase() {
    if (isGuest || !user) { notify('Please log in to continue.'); go('login'); return; }
    const tx = {
      id: `XPY-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      productName: selectedProduct.name,
      category: selectedProduct.category,
      total: productPrice,
      tenor,
      monthly: Math.round(productPrice / tenor),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    setCurrentTransaction(tx);
    update('pin', '');
    go('pin');
  }

  async function completePinPayment() {
    if (!currentTransaction || !user || user.mode === 'guest') return;
    setBusy(true);
    try {
      if (supabase && user.mode === 'supabase') await saveTransaction(user.id, currentTransaction);
      const previous = user.mode === 'supabase' ? transactions : readStore(localTransactionsKey(user.id), []);
      const next = [currentTransaction, ...previous];
      if (user.mode !== 'supabase') writeStore(localTransactionsKey(user.id), next);
      setTransactions(next);
      go('success');
      notify('Demo payment confirmed.');
    } catch (error) { notify(`Unable to save transaction: ${error.message}`); }
    finally { setBusy(false); }
  }

  function addPinDigit(digit) {
    const next = `${fields.pin}${digit}`.slice(0, 6);
    update('pin', next);
    if (next.length === 6) window.setTimeout(() => completePinPayment(), 220);
  }
  function clearPin() { update('pin', fields.pin.slice(0, -1)); }

  function selectProduct(product) {
    if (product.id !== 'elden-ring') {
      notify('The exported prototype includes a full product-detail screen for the featured Elden Ring deal.');
      return;
    }
    setSelectedProduct(product); setTenor(4); go('product');
  }

  function footer(navKey) {
    const links = [
      { label: 'Home', x: 20, w: 75, target: 'home' },
      { label: 'Explore', x: 105, w: 85, target: 'deals' },
      { label: 'Activity', x: 208, w: 85, target: 'transactions' },
      { label: 'Profile', x: 312, w: 78, target: 'profile' },
    ];
    return links.map((l) => ({ ...l, onClick: () => go(l.target) }));
  }

  const screenUI = (() => {
    const goProduct = () => selectProduct(PRODUCTS[0]);
    switch (screen) {
      case 'login': return <ImageScreen screen="login" inputs={[
        { x: 63, y: 392, w: 315, h: 50, value: fields.email, onChange: (v) => update('email', v), placeholder: 'Enter your email address', surface: '#ffffff', type: 'email', autoComplete: 'email' },
        { x: 63, y: 484, w: 270, h: 50, value: fields.password, onChange: (v) => update('password', v), placeholder: 'Enter your password', surface: '#f2f3f5', type: 'password', autoComplete: 'current-password' },
      ]} hotspots={[
        { x: 20, y: 580, w: 296, h: 54, label: 'Log in', onClick: login },
        { x: 275, y: 544, w: 108, h: 28, label: 'Forgot password', onClick: async () => { if (supabase && fields.email) { const { error } = await supabase.auth.resetPasswordForEmail(fields.email, { redirectTo: window.location.origin }); notify(error ? error.message : 'Password reset email sent.'); } else notify('Enter your email first. Password reset requires Supabase to be configured.'); } },
        { x: 328, y: 580, w: 54, h: 54, label: 'Biometric login', onClick: () => notify('Biometric authentication is not configured in this web prototype.') },
        { x: 116, y: 785, w: 168, h: 28, label: 'Browse as guest', onClick: () => { const guest = { id: 'guest', name: 'Guest', email: '', mode: 'guest' }; setUser(guest); setTransactions([]); go('home'); } },
        { x: 242, y: 828, w: 100, h: 30, label: 'Sign up', onClick: () => go('register') },
        { x: 20, y: 674, w: 362, h: 55, label: 'Continue with Google', onClick: async () => { if (!supabase) return notify('Google sign-in needs Supabase to be configured.'); const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } }); if (error) notify(error.message); } },
      ]} />;
      case 'register': return <ImageScreen screen="register" inputs={[
        { x: 63, y: 236, w: 315, h: 50, value: fields.fullName, onChange: (v) => update('fullName', v), placeholder: 'Enter your full name', surface: '#f1f2f4', autoComplete: 'name' },
        { x: 63, y: 324, w: 315, h: 50, value: fields.email, onChange: (v) => update('email', v), placeholder: 'Enter your email address', surface: '#f1f2f4', type: 'email', autoComplete: 'email' },
        { x: 63, y: 412, w: 315, h: 50, value: fields.phone, onChange: (v) => update('phone', v), placeholder: 'Enter your phone number', surface: '#f1f2f4', type: 'tel', autoComplete: 'tel' },
        { x: 63, y: 500, w: 270, h: 50, value: fields.password, onChange: (v) => update('password', v), placeholder: 'Create a password', surface: '#fff6f6', type: 'password', autoComplete: 'new-password' },
        { x: 63, y: 589, w: 270, h: 50, value: fields.confirmPassword, onChange: (v) => update('confirmPassword', v), placeholder: 'Confirm your password', surface: '#fff6f6', type: 'password', autoComplete: 'new-password' },
      ]} hotspots={[
        { x: 20, y: 671, w: 28, h: 28, label: 'Accept terms', onClick: () => setAcceptedTerms((value) => !value) },
        { x: 20, y: 705, w: 362, h: 54, label: 'Create account', onClick: register },
        { x: 180, y: 674, w: 170, h: 24, label: 'Terms and conditions', onClick: () => go('terms') },
        { x: 275, y: 771, w: 85, h: 35, label: 'Log in', onClick: () => go('login') },
      ]} extra={acceptedTerms ? <div className="terms-check">✓</div> : null} />;
      case 'terms': return <ImageScreen screen="terms" hotspots={[{ x: 20, y: 3400, w: 362, h: 60, label: 'Agree to terms', onClick: () => { setAcceptedTerms(true); go('register'); } }]} />;
      case 'otp-method': return <ImageScreen screen="otp-method" hotspots={[
        { x: 20, y: 207, w: 362, h: 54, label: 'WhatsApp', onClick: () => setOtpMethod('WhatsApp') },
        { x: 20, y: 273, w: 362, h: 54, label: 'SMS', onClick: () => setOtpMethod('SMS') },
        { x: 20, y: 770, w: 362, h: 54, label: 'I agree', onClick: () => { notify(supabase ? `Use the Supabase email confirmation code sent to ${fields.email}. WhatsApp/SMS delivery is not connected.` : 'Demo OTP: 1234'); go('otp-verify'); } },
      ]} />;
      case 'otp-verify': return <ImageScreen screen="otp-verify" inputs={[{ x: 50, y: 249, w: 302, h: 64, value: fields.otp, onChange: (v) => update('otp', v.replace(/\D/g, '').slice(0, 4)), placeholder: '• • • •', inputMode: 'numeric', maxLength: 4 }]} hotspots={[
        { x: 20, y: 768, w: 362, h: 54, label: 'Verify OTP', onClick: verifyOtp },
        { x: 152, y: 350, w: 100, h: 35, label: 'Resend OTP', onClick: () => notify(supabase ? 'Resend the confirmation email from Supabase Auth. WhatsApp/SMS delivery is not connected.' : 'Demo OTP: 1234') },
      ]} />;
      case 'home': return <ImageScreen screen="home" nav footerHotspots={footer('home')} hotspots={[
        { x: 262, y: 94, w: 33, h: 48, label: 'Calendar', onClick: () => go('calendar') },
        { x: 306, y: 94, w: 35, h: 48, label: 'Notifications', onClick: () => go('notification') },
        { x: 347, y: 94, w: 40, h: 48, label: 'Profile', onClick: () => go('profile') },
        { x: 20, y: 258, w: 362, h: 180, label: 'Spending limit details', onClick: () => go('spending') },
        { x: 20, y: 454, w: 362, h: 125, label: 'Upcoming payment details', onClick: () => go('transactions') },
        { x: 20, y: 593, w: 362, h: 80, label: 'Browse games and top-ups', onClick: () => go('deals') },
        { x: 20, y: 812, w: 362, h: 155, label: 'View upcoming payments', onClick: () => go('transactions') },
      ]} extra={<div className="dynamic-greeting">Hey, {userName}!</div>} />;
      case 'deals': return <ImageScreen screen="deals" nav footerHotspots={footer('deals')} hotspots={[
        { x: 20, y: 65, w: 50, h: 50, label: 'Back to home', onClick: () => go('home') },
        { x: 333, y: 65, w: 50, h: 50, label: 'Search games', onClick: () => { const term = window.prompt('Search XPay deals'); if (term) { const found = PRODUCTS.find((p) => p.name.toLowerCase().includes(term.toLowerCase())); if (found) selectProduct(found); else notify('No matching product in the exported prototype.'); } } },
        { x: 20, y: 255, w: 362, h: 48, label: 'Filter deals', onClick: () => setCategory(category === 'All' ? 'Games' : 'All') },
        { x: 20, y: 350, w: 362, h: 350, label: 'Featured Elden Ring deal', onClick: goProduct },
        { x: 20, y: 718, w: 362, h: 680, label: 'More XPay deals', onClick: () => notify('Only the featured Elden Ring product has a complete exported detail screen.') },
      ]} />;
      case 'product': return <ImageScreen screen="product" cta footerHotspots={[{ x: 210, y: 10, w: 174, h: 72, label: 'Buy with XPay', onClick: startCheckout }]} hotspots={[
        { x: 15, y: 40, w: 55, h: 60, label: 'Back to deals', onClick: () => go('deals') },
        { x: 20, y: 576, w: 362, h: 85, label: 'Choose installment plan', onClick: () => go(`installment-${tenor}`) },
      ]} />;
      case 'installment-2': case 'installment-3': case 'installment-4': case 'installment-6': {
        const selected = Number(screen.split('-')[1]);
        const planZones = TENORS.map((n, i) => ({ x: 20 + i * 93, y: 282, w: 84, h: 83, label: `${n} monthly installments`, onClick: () => { setTenor(n); go(`installment-${n}`); } }));
        return <ImageScreen screen={screen} cta footerHotspots={[{ x: 170, y: 15, w: 212, h: 65, label: 'Confirm and pay', onClick: confirmPurchase }]} hotspots={[
          { x: 18, y: 42, w: 48, h: 52, label: 'Back to product', onClick: () => go('product') },
          ...planZones,
        ]} extra={selected !== tenor ? <span /> : null} />;
      }
      case 'pin': return <ImageScreen screen="pin" hotspots={[
        { x: 49, y: 405, w: 87, h: 52, label: 'PIN 1', onClick: () => addPinDigit('1') },
        { x: 158, y: 405, w: 87, h: 52, label: 'PIN 2', onClick: () => addPinDigit('2') },
        { x: 267, y: 405, w: 87, h: 52, label: 'PIN 3', onClick: () => addPinDigit('3') },
        { x: 49, y: 478, w: 87, h: 52, label: 'PIN 4', onClick: () => addPinDigit('4') },
        { x: 158, y: 478, w: 87, h: 52, label: 'PIN 5', onClick: () => addPinDigit('5') },
        { x: 267, y: 478, w: 87, h: 52, label: 'PIN 6', onClick: () => addPinDigit('6') },
        { x: 49, y: 553, w: 87, h: 52, label: 'PIN 7', onClick: () => addPinDigit('7') },
        { x: 158, y: 553, w: 87, h: 52, label: 'PIN 8', onClick: () => addPinDigit('8') },
        { x: 267, y: 553, w: 87, h: 52, label: 'PIN 9', onClick: () => addPinDigit('9') },
        { x: 158, y: 628, w: 87, h: 52, label: 'PIN 0', onClick: () => addPinDigit('0') },
        { x: 267, y: 628, w: 87, h: 52, label: 'Delete PIN digit', onClick: clearPin },
        { x: 150, y: 716, w: 105, h: 28, label: 'Forgot PIN', onClick: () => notify('PIN reset requires account recovery. This prototype does not store a payment PIN.') },
      ]} extra={fields.pin.length > 0 ? <div className="pin-dots" aria-label={`${fields.pin.length} of 6 digits entered`}>{Array.from({ length: 6 }, (_, i) => <span key={i} className={i < fields.pin.length ? 'filled' : ''} />)}</div> : null} />;
      case 'success': return <ImageScreen screen="success" hotspots={[
        { x: 20, y: 774, w: 362, h: 54, label: 'View transaction history', onClick: () => go('transactions') },
        { x: 120, y: 840, w: 162, h: 30, label: 'Back to home', onClick: () => go('home') },
      ]} />;
      case 'failed': return <ImageScreen screen="failed" hotspots={[
        { x: 20, y: 778, w: 362, h: 48, label: 'Choose another method', onClick: () => go(`installment-${tenor}`) },
        { x: 120, y: 835, w: 162, h: 30, label: 'Back to home', onClick: () => go('home') },
      ]} />;
      case 'pending': return <ImageScreen screen="pending" hotspots={[
        { x: 20, y: 778, w: 362, h: 48, label: 'Check status', onClick: () => { notify('Payment status: Pending (prototype).'); go('transactions'); } },
        { x: 120, y: 835, w: 162, h: 30, label: 'Back to home', onClick: () => go('home') },
      ]} />;
      case 'profile': return <ImageScreen screen="profile" nav footerHotspots={footer('profile')} hotspots={[
        { x: 20, y: 300, w: 362, h: 86, label: 'Security and PIN', onClick: () => go('security') },
        { x: 20, y: 563, w: 362, h: 82, label: 'Spending limits', onClick: () => go('spending') },
        { x: 20, y: 738, w: 362, h: 58, label: 'Log out', onClick: logout },
        { x: 20, y: 395, w: 362, h: 81, label: 'Payment methods', onClick: () => notify('Payment methods are not connected in this prototype.') },
      ]} extra={<div className="dynamic-profile-name">{userName}</div>} />;
      case 'security': return <ImageScreen screen="security" nav footerHotspots={footer('security')} hotspots={[
        { x: 20, y: 155, w: 362, h: 72, label: 'Change PIN', onClick: () => notify('PIN management will be connected to the account security service.') },
        { x: 20, y: 236, w: 362, h: 72, label: 'Biometric login', onClick: () => notify('Biometric login is unavailable in this browser demo.') },
        { x: 20, y: 317, w: 362, h: 72, label: 'Devices', onClick: () => notify('Device management is not part of the current prototype export.') },
      ]} />;
      case 'spending': return <ImageScreen screen="spending" hotspots={[
        { x: 300, y: 307, w: 82, h: 35, label: 'Set spending cap', onClick: () => { const cap = window.prompt('Set monthly spending cap (IDR)', '1000000'); if (cap && Number.isFinite(Number(cap))) { writeStore('xpay_monthly_cap', Number(cap)); notify(`Monthly cap saved: ${money(Number(cap))}`); } } },
        { x: 310, y: 510, w: 72, h: 40, label: 'See all commitments', onClick: () => go('transactions') },
      ]} />;
      case 'notification': return <ImageScreen screen="notification" hotspots={[{ x: 20, y: 46, w: 60, h: 60, label: 'Back to home', onClick: () => go('home') }]} />;
      case 'calendar': return <ImageScreen screen="calendar" hotspots={[{ x: 20, y: 46, w: 60, h: 60, label: 'Back to home', onClick: () => go('home') }]} />;
      case 'transactions': return <ImageScreen screen="transactions" nav footerHotspots={footer('transactions')} hotspots={[
        { x: 20, y: 50, w: 60, h: 55, label: 'Back to home', onClick: () => go('home') },
      ]} extra={transactions.length ? <TransactionDataOverlay transactions={transactions} /> : null} />;
      case 'apply-identity': return <ImageScreen screen="apply-identity" nav footerHotspots={footer('apply-identity')} hotspots={[
        { x: 20, y: 695, w: 362, h: 48, label: 'Continue to financial details', onClick: () => go('apply-finance') },
        { x: 35, y: 410, w: 325, h: 100, label: 'Upload selfie', onClick: () => notify('Camera/selfie capture is not connected in this prototype.') },
      ]} />;
      case 'apply-finance': return <ImageScreen screen="apply-finance" nav footerHotspots={footer('apply-finance')} hotspots={[
        { x: 30, y: 400, w: 342, h: 49, label: 'Choose occupation', onClick: () => { const value = window.prompt('Occupation', 'Student'); if (value) notify(`Occupation: ${value}`); } },
        { x: 30, y: 478, w: 342, h: 49, label: 'Choose monthly income', onClick: () => { const value = window.prompt('Monthly income range', 'Rp3.000.000 - Rp5.000.000'); if (value) notify(`Income: ${value}`); } },
        { x: 20, y: 719, w: 362, h: 45, label: 'Continue to review', onClick: () => go('apply-review') },
      ]} />;
      case 'apply-review': return <ImageScreen screen="apply-review" nav footerHotspots={footer('apply-review')} hotspots={[
        { x: 20, y: 719, w: 362, h: 44, label: 'Submit application', onClick: () => { notify('Demo application submitted. No credit decision is performed.'); go('home'); } },
      ]} />;
      default: return <ImageScreen screen="home" nav footerHotspots={footer('home')} />;
    }
  })();

  return <div className="app-stage">
    <div className="device-shell">
      {screenUI}
      {toast && <div className="toast" role="status">{toast}</div>}
      {busy && <div className="busy-indicator" aria-live="polite">Please wait…</div>}
    </div>
    <div className="stage-caption">{isSupabaseConfigured ? 'SUPABASE CONFIGURED' : 'LOCAL DEMO MODE'} · XPay prototype</div>
  </div>;
}

export default App;
