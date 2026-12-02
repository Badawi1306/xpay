import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase, getProfile, getTransactions, saveTransaction } from './lib/supabase';

const W = 402;
const IMG = {
  login: { file: 'Login.png', w: 402, h: 874 },
  register: { file: 'Register.png', w: 402, h: 874 },
  terms: { file: 'T&C.png', w: 402, h: 3479 },
  'otp-method': { file: 'OTP.png', w: 402, h: 874 },
  'otp-verify': { file: 'OTP-1.png', w: 402, h: 874 },
  home: { file: 'home.png', w: 402, h: 1443, nav: 'home' },
};

const PRODUCTS = [
  {
    id: 'elden-ring', name: 'Elden Ring: Shadow of the Erdtree', category: 'DLC & Items',
    label: 'DLC · Steam', price: 198000, original: 330000,
    image: 'https://img.uhdpaper.com/wallpaper/elden-ring-shadow-of-the-erdtree-151%401%40o',
    imageFallback: 'https://cdn.mos.cms.futurecdn.net/wHCtX63sXA5Sf8Edh2CRZB.jpg',
    publisher: 'FromSoftware · Bandai Namco',
    description: 'An expansion that adds a new region to explore, new bosses, weapons, and story content. The base game is required to play.',
    platform: 'Steam', delivery: 'Instant · Digital', type: 'DLC', tag: 'Action RPG'
  },
  {
    id: 'mlbb', name: 'Mobile Legends 1,000 Diamonds', category: 'Games',
    label: 'Game currency', price: 208000, original: 260000,
    image: 'https://3.bp.blogspot.com/-WnOR9vwLCeM/XSeolSecA9I/AAAAAAAAA0E/khhsCSQ6hgUONPLrwh4i4R5SeQ4kA6ngACKgBGAs/w3840-h2400-c/fanny-tigreal-alucard-miya-eudora-mobile-legends-uhdpaper.com-4K-84.jpg',
    imageFallback: 'https://assets.nst.com.my/images/articles/mefjf_1700568076.jpg',
    publisher: 'Moonton',
    description: 'A digital diamond top-up for Mobile Legends. Enter your player ID and server details during the order flow.',
    platform: 'Mobile', delivery: 'Digital top-up', type: 'In-game currency', tag: 'MOBA'
  },
  {
    id: 'valorant', name: 'Valorant 2,050 VP', category: 'Games',
    label: 'Game currency', price: 204000, original: 240000,
    image: 'https://img.uhdpaper.com/wallpaper/valorant-agents-386%405%40c',
    imageFallback: 'https://cdn.mos.cms.futurecdn.net/mgHQ8pd9ZEpqqNk7nqtHVN.jpg',
    publisher: 'Riot Games',
    description: 'Valorant Points for in-game cosmetics and content. This demo listing represents a digital top-up.',
    platform: 'PC', delivery: 'Digital top-up', type: 'In-game currency', tag: 'Tactical FPS'
  },
  {
    id: 'hades', name: 'Hades II', category: 'Games',
    label: 'Game · PC', price: 210000, original: 300000,
    image: 'https://image-3.uhdpaper.com/wallpaper/hades-ii-melinoe-4k-wallpaper-uhdpaper.com-9%403%40b.jpg',
    imageFallback: 'https://imgix.bustle.com/uploads/image/2025/9/24/6f102d93/hades-2-launch.jpg',
    publisher: 'Supergiant Games',
    description: 'Battle beyond the Underworld in this action roguelike sequel, with fast combat and a mythic world to explore.',
    platform: 'PC', delivery: 'Digital key', type: 'Full game', tag: 'Action Roguelike'
  },
  {
    id: 'cyberpunk', name: 'Cyberpunk 2077: Phantom Liberty', category: 'DLC & Items',
    label: 'DLC · PC', price: 182000, original: 280000,
    image: 'https://wallpapercg.com/media/ts_orig/17794.webp',
    imageFallback: 'https://cdn.gameleap.com/images/articles/art_0JBnOWuyqW/feature/1x.webp',
    publisher: 'CD Projekt Red',
    description: 'An espionage expansion for Cyberpunk 2077. The base game is required to access this content.',
    platform: 'PC', delivery: 'Digital key', type: 'Expansion', tag: 'RPG'
  },
  {
    id: 'xbox', name: 'Xbox Game Pass Ultimate 3M', category: 'Subscriptions',
    label: 'Subscription', price: 540000, original: 600000,
    image: 'https://cdn.myportfolio.com/7934716701b0105451fb01c70d3c553a/ee2dce74-a251-4fcc-b427-95585c52852e_rw_1920.jpg?h=80ae79d11cd84e11f23bf67a50c7bfa0',
    imageFallback: 'https://www.videogameschronicle.com/files/2021/06/Xbox-Game-Pass-PC-Family_Key-Art-1440x810.jpg',
    publisher: 'Xbox',
    description: 'A three-month subscription listing for the Xbox Game Pass Ultimate library and member benefits.',
    platform: 'Xbox', delivery: 'Subscription code', type: '3-month subscription', tag: 'Subscription'
  },
  {
    id: 'genshin', name: 'Genshin Impact Welkin Moon', category: 'Top-up',
    label: 'Top-up', price: 63200, original: 79000,
    image: 'https://2.bp.blogspot.com/-YSRL7xmCD2Q/XQ8eHaJ9wkI/AAAAAAAAHtA/0-bVcL3HJmQ4eCCCJY8Sq9y0tGKoVw3IwCKgBGAs/w0/genshin-impact-uhdpaper.com-4K-1.jpg',
    imageFallback: 'https://techraptor.net/sites/default/files/styles/960_540/public/2020-10/Genshin%20Impact%20Mobile%20Downloads%20Main.jpg?itok=PeEXtt-Y',
    publisher: 'HoYoverse',
    description: 'A Welkin Moon top-up for Genshin Impact. Account details would be requested by a real fulfilment provider.',
    platform: 'Mobile · PC', delivery: 'Digital top-up', type: 'In-game item', tag: 'RPG'
  },
];

const TENORS = [2, 3, 4, 6];
const CATEGORIES = ['All', 'Games', 'Top-up', 'DLC & Items', 'Subscriptions'];
const money = (value) => 'Rp' + Number(value || 0).toLocaleString('id-ID');
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const writeStore = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ } };
const localTransactionsKey = (id) => 'xpay_transactions_' + id;
const getMonthly = (total, tenor) => Math.ceil(total / tenor);

function getSchedule(transaction) {
  const start = transaction.createdAt ? new Date(transaction.createdAt) : new Date();
  return Array.from({ length: Number(transaction.tenor || 4) }, (_, index) => {
    const due = new Date(start.getFullYear(), start.getMonth() + index + 1, 11);
    const amount = index === Number(transaction.tenor || 4) - 1
      ? Number(transaction.total) - getMonthly(transaction.total, transaction.tenor) * (Number(transaction.tenor) - 1)
      : Number(transaction.monthly || getMonthly(transaction.total, transaction.tenor));
    return { sequence: index + 1, due, amount: Math.max(0, amount) };
  });
}

function OriginalScreen({ screen, hotspots = [], inputs = [], nav = false, extra = null, footerHotspots = [] }) {
  const config = IMG[screen];
  return <div className="screen-viewport">
    <div className="screen-scroll">
      <div className={'screen-canvas screen-canvas-' + screen} style={{ aspectRatio: config.w + '/' + config.h }}>
        <img className="screen-image" src={'/screens/' + encodeURIComponent(config.file)} alt={'XPay ' + screen} draggable="false" />
        {['login', 'register', 'otp-method', 'otp-verify', 'terms', 'home'].includes(screen) && <img className={'embedded-brand-logo embedded-brand-logo--' + screen} src="/brand/xpay-logo.webp" alt="XPay official logo" draggable="false" />}
        {hotspots.map((hotspot, index) => <button key={screen + '-h-' + index} className="hotspot" aria-label={hotspot.label} title={hotspot.label} style={{ left: (hotspot.x / W * 100) + '%', top: (hotspot.y / config.h * 100) + '%', width: (hotspot.w / W * 100) + '%', height: (hotspot.h / config.h * 100) + '%' }} onClick={hotspot.onClick} />)}
        {inputs.map((input, index) => <input key={screen + '-i-' + index} className="screen-input" style={{ left: (input.x / W * 100) + '%', top: (input.y / config.h * 100) + '%', width: (input.w / W * 100) + '%', height: (input.h / config.h * 100) + '%', background: input.value ? (input.surface || '#fff') : 'transparent' }} value={input.value} onChange={(event) => input.onChange(event.target.value)} placeholder={input.placeholder} type={input.type || 'text'} autoComplete={input.autoComplete} maxLength={input.maxLength} inputMode={input.inputMode} />)}
        {extra}
      </div>
    </div>
    {nav && <div className="screen-chrome nav-chrome">
      <img src={'/chrome/nav-' + config.nav + '.png'} alt="XPay navigation" />
      {footerHotspots.map((item, index) => <button key={index} className="footer-hotspot" aria-label={item.label} style={{ left: (item.x / W * 100) + '%', width: (item.w / W * 100) + '%' }} onClick={item.onClick} />)}
    </div>}
  </div>;
}

function DesktopSidebar({ active, go }) {
  const primary = [
    { id: 'home', icon: '⌂', label: 'Overview' },
    { id: 'deals', icon: '◈', label: 'Explore games' },
    { id: 'transactions', icon: '▤', label: 'My activity' },
    { id: 'calendar', icon: '▦', label: 'Payment calendar' },
  ];
  const account = [
    { id: 'profile', icon: '◉', label: 'My profile' },
    { id: 'spending', icon: '◷', label: 'Spending limits' },
    { id: 'rewards', icon: '✧', label: 'XP Rewards' },
    { id: 'help', icon: '?', label: 'Help center' },
  ];
  return <aside className="desktop-sidebar">
    <button className="desktop-brand" onClick={() => go('home')} aria-label="XPay home">
      <img className="desktop-brand-mark" src="/brand/xpay-logo.webp" alt="XPay official logo" /><span><b>XPay</b><small>PAY LATER, BUILT FOR GAMERS</small></span>
    </button>
    <div className="sidebar-label">WORKSPACE</div>
    <nav className="sidebar-nav">{primary.map((item) => <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => go(item.id)}><span>{item.icon}</span>{item.label}</button>)}</nav>
    <div className="sidebar-label sidebar-account-label">YOUR ACCOUNT</div>
    <nav className="sidebar-nav">{account.map((item) => <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => go(item.id)}><span>{item.icon}</span>{item.label}</button>)}</nav>
    <div className="sidebar-promo"><img className="sidebar-promo-logo" src="/brand/xpay-logo.webp" alt="XPay logo" /><span>XPAY PAYLATER</span><b>More games.<br/>Smarter payments.</b><button onClick={() => go('apply-identity')}>Explore XPay →</button></div>
    <div className="sidebar-foot"><span className="sidebar-status-dot" /> Prototype environment</div>
  </aside>;
}

function Page({ title, subtitle, go, back, active = 'deals', action, children, noNav = false }) {
  return <div className="page-shell">
    <DesktopSidebar active={active} go={go} />
    <section className="page-main">
      <header className="page-header">
        {back && <button className="header-back" onClick={() => go(back)} aria-label="Go back">‹</button>}
        <img className="page-header-brand" src="/brand/xpay-logo.webp" alt="XPay logo" draggable="false" />
        <div className="page-heading">
          <span className="page-kicker">XPAY · PAY LATER, BUILT FOR GAMERS</span>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action && <div className="page-header-action">{action}</div>}
      </header>
      <main className="page-scroll">{children}</main>
      {!noNav && <BottomNav active={active} go={go} />}
    </section>
  </div>;
}

function BottomNav({ active, go }) {
  const items = [
    { id: 'home', icon: '⌂', label: 'Home' },
    { id: 'deals', icon: '◈', label: 'Explore' },
    { id: 'transactions', icon: '▤', label: 'Activity' },
    { id: 'profile', icon: '◉', label: 'Profile' },
  ];
  return <nav className="bottom-nav" aria-label="Main navigation">
    {items.map((item) => <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => go(item.id)}>
      <span className="bottom-nav-icon">{item.icon}</span><span>{item.label}</span>
    </button>)}
  </nav>;
}

function DesktopAuth({ screen, fields, update, go, login, register, verifyOtp, acceptedTerms, setAcceptedTerms, notify, busy }) {
  if (screen === 'terms') return <div className="desktop-auth-terms"><OriginalScreen screen="terms" hotspots={[{ x: 20, y: 3400, w: 362, h: 60, label: 'Agree to terms', onClick: () => { setAcceptedTerms(true); go('register'); } }]} /></div>;
  return <div className="desktop-auth">
    <section className="desktop-auth-brand">
      <div className="desktop-auth-pattern">XPAY · GAMES · TOP-UP · XPAY · SUBSCRIPTION ·</div>
      <img className="desktop-auth-logo" src="/brand/xpay-logo.webp" alt="XPay official logo" />
      <div className="desktop-auth-message"><span>PAY LATER, BUILT FOR GAMERS</span><h1>Level up your<br/>gaming experience.</h1><p>Discover your next favourite game and make every purchase feel more flexible.</p></div>
      <div className="desktop-auth-foot"><span>XPAY PROTOTYPE</span><span>PLAY MORE. PLAN SMARTER.</span></div>
    </section>
    <section className="desktop-auth-form-wrap">
      <div className="desktop-auth-form">
        {screen === 'login' && <>
          <span className="form-eyebrow">WELCOME BACK</span><h2>Sign in to XPay</h2><p className="form-intro">Pick up where your next gaming purchase begins.</p>
          <label className="field-label">Email address<input value={fields.email} onChange={(event) => update('email', event.target.value)} type="email" autoComplete="email" placeholder="you@example.com"/></label>
          <label className="field-label">Password<input value={fields.password} onChange={(event) => update('password', event.target.value)} type="password" autoComplete="current-password" placeholder="Enter your password"/></label>
          <div className="auth-form-meta"><button onClick={() => { if (!fields.email.trim()) return notify('Enter your email address first.'); if (!supabase) return notify('Password recovery requires Supabase email configuration.'); supabase.auth.resetPasswordForEmail(fields.email.trim().toLowerCase(), { redirectTo: window.location.origin }).then(({error}) => notify(error ? error.message : 'Password reset email requested.')); }}>Forgot password?</button></div>
          <button className="button button-primary auth-submit" onClick={login} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <button className="button button-google" onClick={async () => { if (!supabase) return notify('Google sign-in requires OAuth configuration.'); const result = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } }); if (result.error) notify(result.error.message); }}>Continue with Google</button>
          <div className="auth-form-divider"><span>NEW TO XPAY?</span></div>
          <button className="button button-outline" onClick={() => go('register')}>Create an account</button>
          <button className="auth-guest-link" onClick={() => go('home', { id: 'guest', name: 'Guest', email: '', mode: 'guest' })}>Explore as guest</button>
        </>}
        {screen === 'register' && <>
          <span className="form-eyebrow">GET STARTED</span><h2>Create your account</h2><p className="form-intro">A few details, then you're ready to explore XPay.</p>
          <label className="field-label">Full name<input value={fields.fullName} onChange={(event) => update('fullName', event.target.value)} autoComplete="name" placeholder="Your full name"/></label>
          <label className="field-label">Email address<input value={fields.email} onChange={(event) => update('email', event.target.value)} type="email" autoComplete="email" placeholder="you@example.com"/></label>
          <label className="field-label">Phone number<input value={fields.phone} onChange={(event) => update('phone', event.target.value)} type="tel" autoComplete="tel" placeholder="+62"/></label>
          <div className="auth-two-fields"><label className="field-label">Password<input value={fields.password} onChange={(event) => update('password', event.target.value)} type="password" autoComplete="new-password" placeholder="At least 8 characters"/></label><label className="field-label">Confirm password<input value={fields.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} type="password" autoComplete="new-password" placeholder="Repeat password"/></label></div>
          <label className="auth-consent"><input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)}/> <span>I agree to the <button onClick={() => go('terms')}>Terms & Conditions</button> and Privacy Policy.</span></label>
          <button className="button button-primary auth-submit" onClick={register} disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
          <p className="auth-switch">Already have an account? <button onClick={() => go('login')}>Sign in</button></p>
        </>}
        {screen === 'otp-method' && <>
          <span className="form-eyebrow">ACCOUNT VERIFICATION</span><h2>Verify your account</h2><p className="form-intro">Choose a demo verification method to continue.</p>
          <button className="verify-method" onClick={() => notify('WhatsApp delivery is not connected. Use demo OTP 1234.')}><b>WhatsApp</b><small>Demo delivery is not connected</small></button>
          <button className="verify-method" onClick={() => notify('SMS delivery is not connected. Use demo OTP 1234.')}><b>SMS</b><small>Demo delivery is not connected</small></button>
          <button className="button button-primary auth-submit" onClick={() => { notify('Demo OTP: 1234'); go('otp-verify'); }}>Continue</button>
        </>}
        {screen === 'otp-verify' && <>
          <span className="form-eyebrow">ONE-TIME PASSWORD</span><h2>Enter your code</h2><p className="form-intro">Use the four-digit demo code shown during registration.</p>
          <label className="field-label">4-digit verification code<input value={fields.otp} onChange={(event) => update('otp', event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="1234"/></label>
          <button className="button button-primary auth-submit" onClick={verifyOtp} disabled={busy}>Verify and continue</button>
          <button className="auth-guest-link" onClick={() => go('register')}>Back to registration</button>
        </>}
        <p className="auth-demo-disclaimer">XPay is an academic prototype. Credit approval and real payment processing are not available.</p>
      </div>
    </section>
  </div>;
}

function DesktopDashboard({ go, userName, transactions, totalUsed, nextPayment, formattedDate, points, setCategory, onChooseProduct }) {
  return <Page title={'Welcome back, ' + userName} subtitle="Here’s what’s happening with your XPay account." go={go} active="home" action={<button className="dashboard-notify" onClick={() => go('notifications')}>♧ <span>Notifications</span></button>}>
    <div className="desktop-dashboard">
      <section className="dashboard-welcome">
        <div><span className="dashboard-eyebrow">YOUR GAMING WALLET</span><h2>Ready for your next gaming purchase?</h2><p>Explore exclusive deals and flexible demo installment plans.</p><button className="button button-primary" onClick={() => go('deals')}>Explore XPay deals <span>→</span></button></div>
        <div className="dashboard-welcome-art"><img src="/brand/xpay-logo.webp" alt="XPay official logo" /><b>PLAY<br/>SMARTER.</b><small>XPAY PAYLATER</small></div>
      </section>
      <section className="dashboard-stat-grid">
        <article className="dashboard-stat"><span>AVAILABLE SPENDING LIMIT</span><strong>{money(Math.max(0, 2500000 - totalUsed))}</strong><small>Demo account limit · Rp2.500.000</small><div className="stat-progress"><i style={{width: Math.min(100, totalUsed / 2500000 * 100) + '%'}}/></div></article>
        <article className="dashboard-stat"><span>UPCOMING INSTALLMENT</span><strong>{nextPayment ? money(nextPayment.amount) : 'Rp0'}</strong><small>{nextPayment ? 'Due ' + formattedDate(nextPayment.due) : 'No scheduled payments yet'}</small><button onClick={() => go('calendar')}>View payment calendar →</button></article>
        <article className="dashboard-stat"><span>XP REWARDS BALANCE</span><strong>{points.toLocaleString('id-ID')} XP</strong><small>Keep exploring and collecting points</small><button onClick={() => go('rewards')}>Explore rewards →</button></article>
      </section>
      <section className="desktop-categories"><div className="desktop-section-heading"><div><span>FIND YOUR NEXT PLAY</span><h2>Browse by category</h2></div><button onClick={() => go('deals')}>View all deals →</button></div><div className="desktop-category-grid">
        {[['Games','♧','Games'],['Top-up','＋','Top-up'],['DLC & Items','◇','DLC & Items'],['Subscriptions','▣','Subscriptions']].map(([label,icon,category]) => <button key={label} onClick={() => {setCategory(category);go('deals');}}><span>{icon}</span><b>{label}</b><small>Explore {label.toLowerCase()}</small></button>)}
      </div></section>
      <div className="dashboard-lower-grid">
        <section className="dashboard-products"><div className="desktop-section-heading"><div><span>CURATED FOR YOU</span><h2>Popular deals</h2></div><button onClick={() => go('deals')}>See all →</button></div><div className="dashboard-product-grid">{PRODUCTS.slice(0,4).map((product) => <ProductCard key={product.id} product={product} onClick={() => onChooseProduct(product)} />)}</div></section>
        <aside className="dashboard-side-column">
          <section className="dashboard-side-card"><div className="desktop-section-heading"><div><span>PAYMENT OVERVIEW</span><h2>Next payments</h2></div><button onClick={() => go('transactions')}>See all</button></div>
            {transactions.length ? transactions.slice(0,3).map((item) => <button className="dashboard-payment-row" key={item.id} onClick={() => go('transactions')}><span className="payment-row-icon">◈</span><span><b>{item.productName}</b><small>{item.tenor} monthly installments</small></span><strong>{money(item.monthly)}</strong></button>) : <div className="dashboard-empty"><span>▤</span><b>No payments yet</b><small>Your demo installment plans will appear here.</small><button onClick={() => go('deals')}>Explore deals</button></div>}
          </section>
          <section className="dashboard-rewards-card"><span>YOUR XP REWARDS</span><strong>{points.toLocaleString('id-ID')} XP</strong><p>Every demo purchase brings you closer to your next milestone.</p><button onClick={() => go('rewards')}>View rewards →</button></section>
        </aside>
      </div>
      <p className="desktop-prototype-footnote">Demo environment. Spending limits, installments, rewards, and payment activity are simulated for the XPay academic prototype.</p>
    </div>
  </Page>;
}


function ArtCrop({ product, className = '' }) {
  return <img
    className={'art-crop ' + className}
    src={product.image}
    alt={product.name + ' game artwork'}
    loading="lazy"
    decoding="async"
    referrerPolicy="no-referrer"
    onError={(event) => {
      const fallback = product.imageFallback;
      if (fallback && event.currentTarget.src !== fallback) event.currentTarget.src = fallback;
      else event.currentTarget.style.visibility = 'hidden';
    }}
  />;
}
function ProductCard({ product, onClick, featured = false }) {
  return <button className={'product-card ' + (featured ? 'featured-product-card' : '')} onClick={onClick}>
    <ArtCrop product={product} className="product-card-art" />
    <div className="product-card-copy">
      <div className="product-card-meta"><span>{product.label}</span><span className="discount-badge">-{Math.round((1 - product.price / product.original) * 100)}%</span></div>
      <strong>{product.name}</strong>
      <div className="product-card-price">{money(product.price)} <del>{money(product.original)}</del></div>
      <span className="save-copy">Save {money(product.original - product.price)}</span>
    </div>
  </button>;
}

function EmptyState({ title, description, action, actionLabel }) {
  return <div className="empty-state">
    <div className="empty-state-icon">◈</div><h3>{title}</h3><p>{description}</p>
    {action && <button className="button button-primary" onClick={action}>{actionLabel || 'Explore games'}</button>}
  </div>;
}

function AuthImage({ screen, fields, update, go, login, register, verifyOtp, acceptedTerms, setAcceptedTerms, notify, busy }) {
  if (screen === 'login') return <OriginalScreen screen="login" inputs={[
    { x: 63, y: 392, w: 315, h: 50, value: fields.email, onChange: (v) => update('email', v), placeholder: 'Enter your email address', type: 'email', autoComplete: 'email', surface: '#fff' },
    { x: 63, y: 484, w: 270, h: 50, value: fields.password, onChange: (v) => update('password', v), placeholder: 'Enter your password', type: 'password', autoComplete: 'current-password', surface: '#f2f3f5' },
  ]} hotspots={[
    { x: 20, y: 580, w: 296, h: 54, label: 'Log in', onClick: login },
    { x: 275, y: 544, w: 108, h: 28, label: 'Forgot password', onClick: async () => { if (!fields.email) return notify('Enter your email first.'); if (!supabase) return notify('Password recovery requires a connected email service.'); const result = await supabase.auth.resetPasswordForEmail(fields.email.trim().toLowerCase(), { redirectTo: window.location.origin }); notify(result.error ? result.error.message : 'Password reset email requested.'); } },
    { x: 328, y: 580, w: 54, h: 54, label: 'Biometric login', onClick: () => notify('Biometric sign-in is not configured for this web prototype. Use email and password instead.') },
    { x: 116, y: 785, w: 168, h: 28, label: 'Browse as guest', onClick: () => go('home', { id: 'guest', name: 'Guest', email: '', mode: 'guest' }) },
    { x: 242, y: 828, w: 100, h: 30, label: 'Sign up', onClick: () => go('register') },
    { x: 20, y: 674, w: 362, h: 55, label: 'Continue with Google', onClick: async () => { if (!supabase) return notify('Google sign-in requires Supabase and Google OAuth configuration.'); const result = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } }); if (result.error) notify(result.error.message); } },
  ]} />;
  if (screen === 'register') return <OriginalScreen screen="register" inputs={[
    { x: 63, y: 236, w: 315, h: 50, value: fields.fullName, onChange: (v) => update('fullName', v), placeholder: 'Enter your full name', autoComplete: 'name' },
    { x: 63, y: 324, w: 315, h: 50, value: fields.email, onChange: (v) => update('email', v), placeholder: 'Enter your email address', type: 'email', autoComplete: 'email' },
    { x: 63, y: 412, w: 315, h: 50, value: fields.phone, onChange: (v) => update('phone', v), placeholder: 'Enter your phone number', type: 'tel', autoComplete: 'tel' },
    { x: 63, y: 500, w: 270, h: 50, value: fields.password, onChange: (v) => update('password', v), placeholder: 'Create a password', type: 'password', autoComplete: 'new-password' },
    { x: 63, y: 589, w: 270, h: 50, value: fields.confirmPassword, onChange: (v) => update('confirmPassword', v), placeholder: 'Confirm your password', type: 'password', autoComplete: 'new-password' },
  ]} hotspots={[
    { x: 20, y: 671, w: 28, h: 28, label: 'Accept terms', onClick: () => setAcceptedTerms(!acceptedTerms) },
    { x: 20, y: 705, w: 362, h: 54, label: 'Create account', onClick: register },
    { x: 180, y: 674, w: 170, h: 24, label: 'Terms and conditions', onClick: () => go('terms') },
    { x: 275, y: 771, w: 85, h: 35, label: 'Log in', onClick: () => go('login') },
  ]} extra={acceptedTerms ? <div className="terms-check">✓</div> : null} />;
  if (screen === 'terms') return <OriginalScreen screen="terms" hotspots={[{ x: 20, y: 3400, w: 362, h: 60, label: 'Agree to terms', onClick: () => { setAcceptedTerms(true); go('register'); } }]} />;
  if (screen === 'otp-method') return <OriginalScreen screen="otp-method" hotspots={[
    { x: 20, y: 207, w: 362, h: 54, label: 'WhatsApp', onClick: () => notify('WhatsApp delivery is not connected. The current demo OTP is 1234.') },
    { x: 20, y: 273, w: 362, h: 54, label: 'SMS', onClick: () => notify('SMS delivery is not connected. The current demo OTP is 1234.') },
    { x: 20, y: 770, w: 362, h: 54, label: 'Continue', onClick: () => { notify('Demo OTP: 1234'); go('otp-verify'); } },
  ]} />;
  if (screen === 'otp-verify') return <OriginalScreen screen="otp-verify" inputs={[{ x: 50, y: 249, w: 302, h: 64, value: fields.otp, onChange: (v) => update('otp', v.replace(/\D/g, '').slice(0, 4)), placeholder: '• • • •', inputMode: 'numeric', maxLength: 4 }]} hotspots={[
    { x: 20, y: 768, w: 362, h: 54, label: 'Verify OTP', onClick: verifyOtp },
    { x: 152, y: 350, w: 100, h: 35, label: 'Resend OTP', onClick: () => notify('Demo OTP: 1234') },
  ]} />;
  return null;
}

function App() {
  const [screen, setScreen] = useState(() => window.location.hash.replace('#', '') || (!supabase && readStore('xpay_session', null) ? 'home' : 'login'));
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 900px)').matches);
  const [user, setUser] = useState(() => supabase ? null : readStore('xpay_session', null));
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState(() => {
    const saved = readStore('xpay_session', null);
    return saved?.mode === 'local' ? readStore(localTransactionsKey(saved.id), []) : [];
  });
  const [fields, setFields] = useState({ email: '', password: '', fullName: '', phone: '', confirmPassword: '', otp: '', pin: '' });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [tenor, setTenor] = useState(4);
  const [currentTransaction, setCurrentTransaction] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [monthlyCap, setMonthlyCap] = useState(() => readStore('xpay_monthly_cap', 1000000));
  const [capDraft, setCapDraft] = useState(() => String(readStore('xpay_monthly_cap', 1000000)));
  const [favourites, setFavourites] = useState(() => readStore('xpay_favourites', []));
  const [preferences, setPreferences] = useState(() => readStore('xpay_preferences', { reminders: true, biometric: false }));
  const [paymentMethods, setPaymentMethods] = useState(() => readStore('xpay_methods', [{ id: 'demo-ewallet', label: 'Demo e-wallet', detail: 'Prototype payment method', last4: '0000' }]));
  const [methodName, setMethodName] = useState('');
  const [methodLast4, setMethodLast4] = useState('');
  const [faqOpen, setFaqOpen] = useState(0);
  const [application, setApplication] = useState({ identityName: '', birthDate: '', occupation: 'Student', monthlyIncome: '', address: '', consent: false });

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__xpayToastTimer);
    window.__xpayToastTimer = window.setTimeout(() => setToast(''), 3000);
  };
  const go = (next, nextUser) => {
    if (nextUser) {
      setUser(nextUser);
      writeStore('xpay_session', nextUser);
      if (nextUser.mode === 'local') setTransactions(readStore(localTransactionsKey(nextUser.id), []));
      if (nextUser.mode === 'guest') setTransactions([]);
    }
    setScreen(next);
    window.location.hash = next;
    document.querySelector('.screen-scroll, .page-scroll')?.scrollTo({ top: 0, behavior: 'auto' });
  };
  const update = (key, value) => setFields((old) => ({ ...old, [key]: value }));
  const userName = profile?.full_name || user?.name || 'Gamer';
  const isGuest = !user || user.mode === 'guest';

  useEffect(() => {
    const media = window.matchMedia('(min-width: 900px)');
    const updateViewport = (event) => setIsDesktop(event.matches);
    setIsDesktop(media.matches);
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const applySession = async (session) => {
      if (!active) return;
      if (!session?.user) {
        setUser(null); setProfile(null); setTransactions([]); writeStore('xpay_session', null);
        return;
      }
      const authUser = session.user;
      const nextUser = { id: authUser.id, email: authUser.email, name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0], mode: 'supabase' };
      setUser(nextUser); writeStore('xpay_session', nextUser);
      if (!window.location.hash) setScreen('home');
      try {
        const results = await Promise.all([getProfile(authUser.id), getTransactions(authUser.id)]);
        if (!active) return;
        setProfile(results[0]);
        setTransactions(results[1].map((row) => ({ id: row.transaction_code, productName: row.product_name, category: row.product_category, total: row.amount, tenor: row.installment_count, monthly: row.installment_amount, status: row.status, createdAt: row.created_at })));
      } catch (error) { if (active) notify('Account data could not be loaded: ' + error.message); }
    };
    supabase.auth.getSession().then(({ data, error }) => { if (error) notify(error.message); applySession(data?.session); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => queueMicrotask(() => applySession(session)));
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const onHashChange = () => setScreen(window.location.hash.replace('#', '') || (user ? 'home' : 'login'));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [user]);

  const filteredProducts = useMemo(() => PRODUCTS.filter((product) => {
    const categoryMatch = category === 'All' || product.category === category;
    const query = search.trim().toLowerCase();
    const searchMatch = !query || (product.name + ' ' + product.publisher + ' ' + product.tag).toLowerCase().includes(query);
    return categoryMatch && searchMatch;
  }), [category, search]);

  const updatePreference = (key, value) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next); writeStore('xpay_preferences', next);
    notify('Preference updated.');
  };

  async function login() {
    if (!fields.email.trim() || !fields.password) return notify('Enter your email and password.');
    setBusy(true);
    try {
      if (!supabase) {
        const accounts = readStore('xpay_accounts', []);
        const passwordHash = await awaitHash(fields.password);
        const account = accounts.find((item) => item.email.toLowerCase() === fields.email.trim().toLowerCase() && item.passwordHash === passwordHash);
        if (!account) throw new Error('Account not found or password is incorrect.');
        go('home', { id: account.id, email: account.email, name: account.fullName, mode: 'local' });
      } else {
        const result = await supabase.auth.signInWithPassword({ email: fields.email.trim().toLowerCase(), password: fields.password });
        if (result.error) throw result.error;
        const authUser = result.data.user;
        const nextUser = { id: authUser.id, email: authUser.email, name: authUser.user_metadata?.full_name || authUser.email.split('@')[0], mode: 'supabase' };
        go('home', nextUser);
        try {
          const values = await Promise.all([getProfile(authUser.id), getTransactions(authUser.id)]);
          setProfile(values[0]);
          setTransactions(values[1].map((row) => ({ id: row.transaction_code, productName: row.product_name, category: row.product_category, total: row.amount, tenor: row.installment_count, monthly: row.installment_amount, status: row.status, createdAt: row.created_at })));
        } catch (error) { notify('Signed in, but account data could not be loaded: ' + error.message); }
      }
    } catch (error) {
      notify(/email not confirmed/i.test(error.message) ? 'Please confirm your email before signing in.' : (error.message || 'Login failed.'));
    } finally { setBusy(false); }
  }

  async function register() {
    if (!fields.fullName.trim() || !fields.email.trim() || !fields.phone.trim() || !fields.password) return notify('Complete all registration fields.');
    if (!acceptedTerms) return notify('Please agree to the Terms & Conditions and Privacy Policy.');
    if (fields.password.length < 8) return notify('Password must contain at least 8 characters.');
    if (fields.password !== fields.confirmPassword) return notify('Passwords do not match.');
    setBusy(true);
    try {
      const normalizedEmail = fields.email.trim().toLowerCase();
      if (supabase) {
        const result = await supabase.auth.signUp({ email: normalizedEmail, password: fields.password, options: { data: { full_name: fields.fullName.trim(), phone: fields.phone.trim() }, emailRedirectTo: window.location.origin } });
        if (result.error) throw result.error;
        update('email', normalizedEmail);
        if (result.data.session?.user) go('home', { id: result.data.user.id, email: result.data.user.email, name: fields.fullName.trim(), mode: 'supabase' });
        else { go('login'); notify('Account created. Confirm the email link, then sign in.'); }
      } else {
        const accounts = readStore('xpay_accounts', []);
        if (accounts.some((item) => item.email.toLowerCase() === normalizedEmail)) throw new Error('An account with this email already exists.');
        const bytes = new TextEncoder().encode(fields.password);
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const passwordHash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
        const account = { id: crypto.randomUUID(), fullName: fields.fullName.trim(), email: normalizedEmail, phone: fields.phone.trim(), passwordHash };
        writeStore('xpay_accounts', [...accounts, account]);
        update('email', normalizedEmail); notify('Demo OTP: 1234'); go('otp-method');
      }
    } catch (error) { notify(error.message || 'Registration failed.'); }
    finally { setBusy(false); }
  }

  async function awaitHash(value) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function verifyOtp() {
    if (fields.otp !== '1234') return notify('Use the demo OTP 1234.');
    const accounts = readStore('xpay_accounts', []);
    const account = accounts.find((item) => item.email.toLowerCase() === fields.email.trim().toLowerCase());
    if (!account) return notify('Registration session not found. Please register again.');
    go('home', { id: account.id, email: account.email, name: account.fullName, mode: 'local' });
    notify('Welcome to XPay!');
  }

  async function logout() {
    try { if (supabase && user?.mode === 'supabase') await supabase.auth.signOut(); }
    catch (error) { notify('Sign out issue: ' + error.message); }
    setUser(null); setProfile(null); setTransactions([]); writeStore('xpay_session', null); go('login');
  }

  function chooseProduct(product) {
    setSelectedProduct(product); setTenor(4); setScreen('product'); window.location.hash = 'product';
  }

  function startCheckout() {
    if (isGuest) { notify('Sign in to make a demo purchase.'); go('login'); return; }
    setScreen('checkout'); window.location.hash = 'checkout';
  }

  function confirmPurchase() {
    if (isGuest) { notify('Sign in to continue.'); go('login'); return; }
    const transaction = {
      id: 'XPY-' + new Date().toISOString().slice(0, 10).replaceAll('-', '') + '-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      productName: selectedProduct.name,
      category: selectedProduct.category,
      total: selectedProduct.price,
      tenor,
      monthly: getMonthly(selectedProduct.price, tenor),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      productId: selectedProduct.id,
    };
    setCurrentTransaction(transaction);
    update('pin', '');
    setScreen('pin'); window.location.hash = 'pin';
  }

  async function completePinPayment() {
    if (!currentTransaction || isGuest) { notify('Please sign in again to complete this demo purchase.'); go('login'); return; }
    setBusy(true);
    try {
      if (supabase && user.mode === 'supabase') await saveTransaction(user.id, currentTransaction);
      const previous = user.mode === 'supabase' ? transactions : readStore(localTransactionsKey(user.id), []);
      const next = [currentTransaction, ...previous];
      if (user.mode !== 'supabase') writeStore(localTransactionsKey(user.id), next);
      setTransactions(next);
      setScreen('success'); window.location.hash = 'success';
      notify('Demo payment recorded. No real payment was made.');
    } catch (error) { notify('Could not save the demo transaction: ' + error.message); }
    finally { setBusy(false); }
  }

  function addPinDigit(digit) {
    const next = (fields.pin + digit).slice(0, 6);
    update('pin', next);
    if (next.length === 6) window.setTimeout(() => completePinPayment(), 180);
  }

  function setCap() {
    const value = Number(capDraft.replace(/[^\d]/g, ''));
    if (!Number.isFinite(value) || value < 10000) return notify('Enter a monthly cap of at least Rp10.000.');
    setMonthlyCap(value); writeStore('xpay_monthly_cap', value);
    notify('Monthly spending cap saved.');
  }

  function addPaymentMethod() {
    if (!methodName.trim() || !/^\d{4}$/.test(methodLast4)) return notify('Enter a payment label and exactly four ending digits.');
    const next = [{ id: crypto.randomUUID(), label: methodName.trim(), detail: 'Demo payment method', last4: methodLast4 }, ...paymentMethods];
    setPaymentMethods(next); writeStore('xpay_methods', next); setMethodName(''); setMethodLast4('');
    notify('Demo payment method added. No payment account is connected.');
  }

  function removePaymentMethod(id) {
    const next = paymentMethods.filter((item) => item.id !== id);
    setPaymentMethods(next); writeStore('xpay_methods', next); notify('Demo payment method removed.');
  }

  const now = new Date();
  const totalUsed = transactions.filter((item) => { const date = new Date(item.createdAt || 0); return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear(); }).reduce((sum, item) => sum + Number(item.total || 0), 0);
  const points = 1250 + transactions.length * 25;
  const nextPayment = transactions.flatMap((item) => getSchedule(item)).sort((a, b) => a.due - b.due)[0];
  const formattedDate = (date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const homeFooter = [
    { label: 'Home', x: 20, w: 75, onClick: () => go('home') },
    { label: 'Explore', x: 105, w: 85, onClick: () => go('deals') },
    { label: 'Activity', x: 208, w: 85, onClick: () => go('transactions') },
    { label: 'Profile', x: 312, w: 78, onClick: () => go('profile') },
  ];

  let view = null;

  if (['login', 'register', 'terms', 'otp-method', 'otp-verify'].includes(screen)) {
    view = isDesktop
      ? <DesktopAuth screen={screen} fields={fields} update={update} go={go} login={login} register={register} verifyOtp={verifyOtp} acceptedTerms={acceptedTerms} setAcceptedTerms={setAcceptedTerms} notify={notify} busy={busy} />
      : <AuthImage screen={screen} fields={fields} update={update} go={go} login={login} register={register} verifyOtp={verifyOtp} acceptedTerms={acceptedTerms} setAcceptedTerms={setAcceptedTerms} notify={notify} busy={busy} />;
  } else if (screen === 'home') {
    view = isDesktop
      ? <DesktopDashboard go={go} userName={userName} transactions={transactions} totalUsed={totalUsed} nextPayment={nextPayment} formattedDate={formattedDate} points={points} setCategory={setCategory} onChooseProduct={chooseProduct} />
      : <OriginalScreen screen="home" nav footerHotspots={homeFooter} hotspots={[
        { x: 262, y: 94, w: 33, h: 48, label: 'Payment calendar', onClick: () => go('calendar') },
        { x: 306, y: 94, w: 35, h: 48, label: 'Notifications', onClick: () => go('notifications') },
        { x: 347, y: 94, w: 40, h: 48, label: 'Profile', onClick: () => go('profile') },
        { x: 20, y: 258, w: 362, h: 180, label: 'Spending limit details', onClick: () => go('spending') },
        { x: 20, y: 454, w: 362, h: 125, label: 'Upcoming payments', onClick: () => go('transactions') },
        { x: 20, y: 593, w: 87, h: 84, label: 'Browse games', onClick: () => { setCategory('Games'); go('deals'); } },
        { x: 108, y: 593, w: 93, h: 84, label: 'Browse top-ups', onClick: () => { setCategory('Top-up'); go('deals'); } },
        { x: 203, y: 593, w: 94, h: 84, label: 'Browse DLC and items', onClick: () => { setCategory('DLC & Items'); go('deals'); } },
        { x: 300, y: 593, w: 92, h: 84, label: 'Browse subscriptions', onClick: () => { setCategory('Subscriptions'); go('deals'); } },
        { x: 20, y: 812, w: 362, h: 130, label: 'See all upcoming payments', onClick: () => go('transactions') },
        { x: 20, y: 947, w: 362, h: 162, label: 'Explore XP rewards', onClick: () => go('rewards') },
        { x: 20, y: 1130, w: 362, h: 165, label: 'Manage spending reminder', onClick: () => go('spending') },
      ]} extra={<div className="dynamic-greeting">Hey, {userName}!</div>} />;
  } else if (screen === 'deals') {
    view = <Page title="XPay Deals" subtitle="Exclusive discounts when you pay with XPay." go={go} active="deals" action={<span className="header-discount">UP TO<br /><b>40% OFF</b></span>}>
      <section className="catalog-savings"><div><span>Your XPay savings</span><strong>{money(180000)}</strong><small>saved across 6 purchases</small></div><b>40%<small>OFF</small></b></section>
      <div className="catalog-tools">
        <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search games, top-ups, DLC..." aria-label="Search products" />{search && <button onClick={() => setSearch('')} aria-label="Clear search">×</button>}</label>
        <div className="category-row">{CATEGORIES.map((item) => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
      </div>
      <div className="catalog-content">
        {category === 'All' && !search && <><h2>Featured deal</h2><ProductCard product={PRODUCTS[0]} featured onClick={() => chooseProduct(PRODUCTS[0])} /></>}
        <div className="section-heading"><h2>{category === 'All' ? 'More XPay-only deals' : category}</h2><span>{filteredProducts.length} items</span></div>
        {filteredProducts.filter((item) => !(category === 'All' && !search && item.id === 'elden-ring')).length
          ? <div className="product-grid">{filteredProducts.filter((item) => !(category === 'All' && !search && item.id === 'elden-ring')).map((product) => <ProductCard key={product.id} product={product} onClick={() => chooseProduct(product)} />)}</div>
          : <EmptyState title="No matching games found" description="Try another keyword or switch to a different category." action={() => { setSearch(''); setCategory('All'); }} actionLabel="Show all deals" />}
      </div>
    </Page>;
  } else if (screen === 'product') {
    const product = selectedProduct;
    const discount = Math.round((1 - product.price / product.original) * 100);
    view = <Page title="Product details" subtitle="Review the item before choosing your plan." go={go} back="deals" active="deals" noNav action={<button className="favorite-toggle" onClick={() => { const next = favourites.includes(product.id) ? favourites.filter((id) => id !== product.id) : [...favourites, product.id]; setFavourites(next); writeStore('xpay_favourites', next); notify(next.includes(product.id) ? 'Added to favourites.' : 'Removed from favourites.'); }} aria-label="Toggle favourite">{favourites.includes(product.id) ? '♥' : '♡'}</button>}>
      <div className="product-detail-page">
        <ArtCrop product={product} className="product-hero-art" />
        <div className="product-detail-content">
          <div className="product-tags"><span>{product.category}</span><span>{product.platform}</span><span>{product.tag}</span></div>
          <h2>{product.name}</h2><p className="publisher-line">{product.publisher}</p>
          <div className="price-panel"><div><strong>{money(product.price)}</strong><del>{money(product.original)}</del></div><span className="save-pill">Save {money(product.original - product.price)}</span><p>{discount}% off · {tenor} × {money(getMonthly(product.price, tenor))} with XPay PayLater · 0% interest</p></div>
          <h3>Choose your plan</h3>
          <div className="plan-grid">{TENORS.map((count) => <button key={count} className={tenor === count ? 'plan-option active' : 'plan-option'} onClick={() => setTenor(count)}><b>{count}x</b><strong>{money(getMonthly(product.price, count))}</strong><span>/ month</span></button>)}</div>
          <h3>About this product</h3><p className="body-copy">{product.description}</p>
          <div className="spec-list"><div><span>Platform</span><b>{product.platform}</b></div><div><span>Type</span><b>{product.type}</b></div><div><span>Delivery</span><b>{product.delivery}</b></div><div><span>Region</span><b>Indonesia</b></div></div>
          <h3>Why buy with XPay</h3><ul className="benefit-list"><li>Up to 40% off selected gaming products</li><li>0% interest and no hidden fees in this demo</li><li>Earn +25 XP on this purchase</li></ul>
        </div>
        <div className="sticky-actions"><button className="button button-primary" onClick={startCheckout}>Continue with XPay</button></div>
      </div>
    </Page>;
  } else if (screen === 'checkout') {
    const product = selectedProduct;
    const schedule = getSchedule({ total: product.price, tenor, monthly: getMonthly(product.price, tenor) });
    view = <Page title="Installment summary" subtitle="Review your plan before confirming." go={go} back="product" noNav>
      <div className="checkout-content">
        <div className="checkout-product"><ArtCrop product={product} className="checkout-art" /><div><span>{product.label}</span><strong>{product.name}</strong><small>XPAY DEAL · SAVE {money(product.original - product.price)}</small></div></div>
        <h3>Choose your plan</h3><div className="plan-grid">{TENORS.map((count) => <button key={count} className={tenor === count ? 'plan-option active' : 'plan-option'} onClick={() => setTenor(count)}><b>{count}x</b><strong>{money(getMonthly(product.price, count))}</strong><span>/ month</span></button>)}</div>
        <h3>Cost breakdown</h3>
        <section className="summary-card"><div><span>Item price</span><b>{money(product.original)}</b></div><div><span>XPay discount</span><b className="positive">−{money(product.original - product.price)}</b></div><div><span>Service fee</span><b>Rp0</b></div><div><span>Interest (0%)</span><b>Rp0</b></div><div className="summary-total"><strong>Total payment</strong><strong>{money(product.price)}</strong></div></section>
        <section className="monthly-highlight"><span>Installment amount</span><strong>{money(getMonthly(product.price, tenor))}</strong><small>/ month × {tenor} · 0% interest · demo schedule</small></section>
        <h3>Repayment schedule</h3><section className="schedule-card">{schedule.map((item) => <div className="schedule-row" key={item.sequence}><span className="schedule-number">{item.sequence}</span><div><b>{formattedDate(item.due)}</b><small>{item.sequence === 1 ? 'First installment' : item.sequence === tenor ? 'Final installment' : 'Scheduled installment'}</small></div><strong>{money(item.amount)}</strong></div>)}</section>
        <section className="limit-card"><div><b>✓</b><strong>Your spending limit</strong></div><p>Available after this purchase</p><strong className="limit-amount">{money(Math.max(0, 2500000 - totalUsed - product.price))}</strong><small>This is a simulated limit for this prototype.</small></section>
        <div className="prototype-note">Prototype only. XPay does not make a credit decision or process a real payment.</div>
      </div>
      <div className="sticky-actions"><button className="button button-primary" onClick={confirmPurchase}>Confirm and continue</button></div>
    </Page>;
  } else if (screen === 'pin') {
    view = <Page title="Confirm purchase" subtitle="Enter any 6 digits to complete this demo checkout." go={go} back="checkout" noNav>
      <div className="pin-page"><div className="pin-symbol">⌑</div><h2>Confirm your demo payment</h2><p>{currentTransaction?.productName || selectedProduct.name}</p><strong>{money(currentTransaction?.total || selectedProduct.price)}</strong>
        <div className="pin-dots">{Array.from({ length: 6 }, (_, index) => <span key={index} className={index < fields.pin.length ? 'filled' : ''} />)}</div>
        <div className="pin-keypad">{['1','2','3','4','5','6','7','8','9','','0','⌫'].map((digit, index) => digit ? <button key={index} onClick={() => digit === '⌫' ? update('pin', fields.pin.slice(0, -1)) : addPinDigit(digit)}>{digit}</button> : <span key={index} />)}</div>
        <p className="prototype-note">No real payment PIN is stored. The six digits are only a demo confirmation step.</p>
      </div>
    </Page>;
  } else if (screen === 'success') {
    view = <Page title="Payment confirmed" subtitle="Your demo purchase has been recorded." go={go} active="home">
      <div className="success-panel"><div className="success-check">✓</div><h2>You're all set!</h2><p>{currentTransaction?.productName}</p><strong>{money(currentTransaction?.total)}</strong><span>Order {currentTransaction?.id}</span><p className="prototype-note">This is a prototype ledger entry. No money was charged.</p><button className="button button-primary" onClick={() => go('transactions')}>View activity</button><button className="button button-quiet" onClick={() => go('home')}>Back to home</button></div>
    </Page>;
  } else if (screen === 'transactions') {
    view = <Page title="Activity" subtitle="Your XPay purchases and repayment plans." go={go} active="transactions">
      <div className="activity-content">{transactions.length ? transactions.map((item) => <button className="activity-card" key={item.id} onClick={() => { setSelectedTransaction(item); go('transaction-detail'); }}><span className="activity-icon">◈</span><span className="activity-main"><b>{item.productName}</b><small>{item.category} · {formattedDate(new Date(item.createdAt || Date.now()))}</small><small>{item.tenor} monthly installments · {money(item.monthly)}/month</small></span><span className="activity-total"><b>{money(item.total)}</b><small className={'status-pill ' + (item.status || 'confirmed')}>{item.status || 'confirmed'}</small></span></button>) : <EmptyState title="No activity yet" description="Your XPay purchases and installment plans will appear here." action={() => go('deals')} />}</div>
    </Page>;
  } else if (screen === 'transaction-detail') {
    const transaction = selectedTransaction || transactions[0];
    view = <Page title="Order details" subtitle="Your transaction and repayment schedule." go={go} back="transactions">
      {transaction ? <div className="detail-content"><section className="detail-order"><span>ORDER ID</span><strong>{transaction.id}</strong><h2>{transaction.productName}</h2><strong className="detail-price">{money(transaction.total)}</strong><small className="status-pill confirmed">Demo purchase recorded</small></section><h3>Repayment schedule</h3><section className="schedule-card">{getSchedule(transaction).map((item) => <div className="schedule-row" key={item.sequence}><span className="schedule-number">{item.sequence}</span><div><b>{formattedDate(item.due)}</b><small>Scheduled installment</small></div><strong>{money(item.amount)}</strong></div>)}</section><p className="prototype-note">Repayment dates are generated for demonstration and do not represent a real financial obligation.</p></div> : <EmptyState title="Order not found" description="Return to activity and choose another order." action={() => go('transactions')} actionLabel="Back to activity" />}
    </Page>;
  } else if (screen === 'profile') {
    view = <Page title="My profile" subtitle="Your account and preferences." go={go} active="profile">
      <div className="profile-content"><section className="profile-card"><div className="avatar">{(userName || 'G').slice(0, 1).toUpperCase()}</div><div><small>XPAY ID · {String(user?.id || 'DEMO').slice(0, 10).toUpperCase()}</small><h2>{userName}</h2><p>{user?.email || 'Guest browsing'}</p></div><span className="profile-xp">{points.toLocaleString('id-ID')} XP</span></section>
        <h3>Account settings</h3>
        <button className="settings-row" onClick={() => go('security')}><span>♧</span><b>Security and PIN</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('payment-methods')}><span>▣</span><b>Payment methods</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('notifications')}><span>♧</span><b>Reminders and notifications</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('spending')}><span>◷</span><b>Spending limits</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('rewards')}><span>✧</span><b>XP rewards</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('help')}><span>?</span><b>Help center</b><i>›</i></button>
        <button className="settings-row logout-row" onClick={logout}><span>↪</span><b>Log out</b><i>›</i></button>
      </div>
    </Page>;
  } else if (screen === 'security') {
    view = <Page title="Security and PIN" subtitle="Manage your demo account preferences." go={go} back="profile">
      <div className="settings-content"><section className="settings-info"><b>Account security</b><p>Authentication is handled by Supabase when connected. These additional controls are local prototype preferences.</p></section>
        <div className="toggle-row"><div><b>Biometric sign-in</b><small>Remember your preference for a future native app.</small></div><button className={preferences.biometric ? 'toggle on' : 'toggle'} onClick={() => updatePreference('biometric', !preferences.biometric)} aria-pressed={preferences.biometric}><span /></button></div>
        <div className="toggle-row"><div><b>Payment reminders</b><small>Show upcoming installment reminders in the app.</small></div><button className={preferences.reminders ? 'toggle on' : 'toggle'} onClick={() => updatePreference('reminders', !preferences.reminders)} aria-pressed={preferences.reminders}><span /></button></div>
        <button className="settings-row" onClick={() => notify('For account security, reset your password using the Forgot password link on the login screen.')}><span>⌑</span><b>Reset account password</b><i>›</i></button>
        <button className="settings-row" onClick={() => notify('Device management is not available in this browser prototype.')}><span>▣</span><b>Manage devices</b><i>›</i></button>
      </div>
    </Page>;
  } else if (screen === 'payment-methods') {
    view = <Page title="Payment methods" subtitle="Saved demo methods for the prototype." go={go} back="profile">
      <div className="settings-content"><div className="prototype-note">No bank or e-wallet provider is connected. These entries are labels only and cannot be charged.</div>
        {paymentMethods.map((method) => <div className="method-card" key={method.id}><span className="method-icon">▣</span><div><b>{method.label}</b><small>{method.detail} · •••• {method.last4}</small></div><button onClick={() => removePaymentMethod(method.id)} aria-label={'Remove ' + method.label}>Remove</button></div>)}
        <h3>Add a demo method</h3><label className="field-label">Method name<input value={methodName} onChange={(event) => setMethodName(event.target.value)} placeholder="e.g. GoPay demo" /></label><label className="field-label">Last four digits<input value={methodLast4} onChange={(event) => setMethodLast4(event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="0000" /></label><button className="button button-primary" onClick={addPaymentMethod}>Add demo method</button>
      </div>
    </Page>;
  } else if (screen === 'spending') {
    const remaining = Math.max(0, monthlyCap - totalUsed);
    view = <Page title="Spending limits" subtitle="Monitor the demo spending cap for this account." go={go} back="profile">
      <div className="spending-content"><section className="spending-card"><span>Monthly demo cap</span><strong>{money(monthlyCap)}</strong><div className="spending-track"><i style={{ width: Math.min(100, totalUsed / Math.max(1, monthlyCap) * 100) + '%' }} /></div><div className="spending-stats"><div><small>Used</small><b>{money(totalUsed)}</b></div><div><small>Remaining</small><b>{money(remaining)}</b></div></div></section>
        <h3>Set your monthly cap</h3><label className="field-label">Amount in IDR<input value={capDraft} onChange={(event) => setCapDraft(event.target.value.replace(/[^\d]/g, ''))} inputMode="numeric" placeholder="1000000" /></label><button className="button button-primary" onClick={setCap}>Save spending cap</button><p className="prototype-note">This cap is stored in this browser for demonstration. It does not control real credit or payments.</p><button className="settings-row" onClick={() => go('transactions')}><span>▤</span><b>Review purchase activity</b><i>›</i></button>
      </div>
    </Page>;
  } else if (screen === 'notifications') {
    const notificationItems = [
      ...transactions.slice(0, 5).map((item) => ({ id: item.id, title: 'Purchase recorded', description: item.productName + ' · ' + money(item.total), action: 'transactions' })),
      ...(nextPayment ? [{ id: 'next-payment', title: 'Upcoming installment', description: money(nextPayment.amount) + ' due ' + formattedDate(nextPayment.due), action: 'calendar' }] : []),
      { id: 'xpay-offer', title: 'New deals are waiting', description: 'Browse the latest games and top-ups in XPay Deals.', action: 'deals' },
    ];
    view = <Page title="Notifications" subtitle="Updates and reminders from your XPay demo." go={go} back="home">
      <div className="notifications-content">{notificationItems.map((item) => <button className="notification-card" key={item.id} onClick={() => go(item.action)}><span className="notification-icon">♢</span><span><b>{item.title}</b><small>{item.description}</small></span><i>›</i></button>)}</div>
    </Page>;
  } else if (screen === 'calendar') {
    const scheduleItems = transactions.flatMap((item) => getSchedule(item).map((schedule) => ({ ...schedule, product: item.productName, id: item.id + '-' + schedule.sequence }))).sort((a, b) => a.due - b.due);
    view = <Page title="Payment calendar" subtitle="A preview of scheduled demo installments." go={go} back="home">
      <div className="calendar-content"><section className="calendar-summary"><span>Upcoming installments</span><strong>{scheduleItems.length}</strong><small>across {transactions.length} demo purchases</small></section>
        {scheduleItems.length ? scheduleItems.map((item) => <div className="calendar-event" key={item.id}><span className="calendar-date">{item.due.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span><div><b>{item.product}</b><small>Installment {item.sequence}</small></div><strong>{money(item.amount)}</strong></div>) : <EmptyState title="Nothing scheduled" description="When you make a demo purchase, its installment schedule will appear here." action={() => go('deals')} />}
      </div>
    </Page>;
  } else if (screen === 'rewards') {
    view = <Page title="XP Rewards" subtitle="Earn points as you explore the XPay demo." go={go} back="home">
      <div className="rewards-content"><section className="rewards-balance"><span>Your XP balance</span><strong>{points.toLocaleString('id-ID')} XP</strong><p>Keep exploring XPay and collecting rewards.</p><div className="xp-track"><i style={{ width: Math.min(100, points % 2000 / 20) + '%' }} /></div><small>{2000 - (points % 2000)} XP to the next demo milestone</small></section>
        <h3>How to earn XP</h3><div className="reward-rule"><b>+25 XP</b><span>Complete a demo purchase</span></div><div className="reward-rule"><b>+10 XP</b><span>Explore a new game listing</span></div><div className="reward-rule"><b>+5 XP</b><span>Review your installment schedule</span></div>
        <button className="button button-primary" onClick={() => go('deals')}>Explore deals</button><p className="prototype-note">XP points are simulated locally and have no cash value.</p>
      </div>
    </Page>;
  } else if (screen === 'help') {
    const faqs = [
      ['How does XPay PayLater work?', 'Choose a supported item, select a 2, 3, 4, or 6 month demo plan, then confirm the prototype checkout. No real financing is provided.'],
      ['Will I be charged?', 'No. This is an academic prototype. Purchases are stored as demo records and are not sent to a payment gateway.'],
      ['Why can I not use Google or biometrics?', 'Those features require separate OAuth or device authentication setup and are not connected to this web demo.'],
      ['Where can I see my installments?', 'Open Activity to view an order, or Payment calendar to see the generated demo due dates.'],
    ];
    view = <Page title="Help center" subtitle="Answers to common XPay prototype questions." go={go} back="profile">
      <div className="help-content"><section className="help-hero"><b>Need a hand?</b><p>Browse the common questions below.</p></section>
        {faqs.map((faq, index) => <button key={faq[0]} className="faq-item" onClick={() => setFaqOpen(faqOpen === index ? -1 : index)}><span><b>{faq[0]}</b>{faqOpen === index && <small>{faq[1]}</small>}</span><i>{faqOpen === index ? '−' : '+'}</i></button>)}
        <button className="button button-primary" onClick={() => notify('Support contact is not connected in this prototype. Please contact your project team for assistance.')}>Contact support</button>
      </div>
    </Page>;
  } else if (screen === 'apply-identity' || screen === 'apply-finance' || screen === 'apply-review') {
    const step = screen === 'apply-identity' ? 1 : screen === 'apply-finance' ? 2 : 3;
    view = <Page title="XPay account application" subtitle={'Step ' + step + ' of 3 · Demo application only.'} go={go} back={step === 1 ? 'profile' : step === 2 ? 'apply-identity' : 'apply-finance'}>
      <div className="application-content"><div className="progress-steps">{[1,2,3].map((number) => <span key={number} className={number <= step ? 'done' : ''}>{number}</span>)}</div>
        {step === 1 && <><h3>Identity information</h3><label className="field-label">Full legal name<input value={application.identityName} onChange={(event) => setApplication({ ...application, identityName: event.target.value })} placeholder="Your full name" /></label><label className="field-label">Date of birth<input type="date" value={application.birthDate} onChange={(event) => setApplication({ ...application, birthDate: event.target.value })} /></label><label className="field-label">Address<input value={application.address} onChange={(event) => setApplication({ ...application, address: event.target.value })} placeholder="City and address" /></label><div className="prototype-note">Do not enter sensitive identity numbers or upload real identity documents in this prototype.</div><button className="button button-primary" onClick={() => application.identityName.trim() && application.birthDate ? go('apply-finance') : notify('Enter your name and date of birth to continue.')}>Continue</button></>}
        {step === 2 && <><h3>Financial details</h3><label className="field-label">Occupation<select value={application.occupation} onChange={(event) => setApplication({ ...application, occupation: event.target.value })}><option>Student</option><option>Employed</option><option>Self-employed</option><option>Other</option></select></label><label className="field-label">Monthly income range<select value={application.monthlyIncome} onChange={(event) => setApplication({ ...application, monthlyIncome: event.target.value })}><option value="">Select a range</option><option>Below Rp3.000.000</option><option>Rp3.000.000–Rp5.000.000</option><option>Rp5.000.000–Rp10.000.000</option><option>Above Rp10.000.000</option></select></label><button className="button button-primary" onClick={() => application.monthlyIncome ? go('apply-review') : notify('Choose a monthly income range to continue.')}>Review application</button></>}
        {step === 3 && <><h3>Review your information</h3><div className="review-list"><div><span>Name</span><b>{application.identityName || 'Not provided'}</b></div><div><span>Date of birth</span><b>{application.birthDate || 'Not provided'}</b></div><div><span>Occupation</span><b>{application.occupation}</b></div><div><span>Monthly income</span><b>{application.monthlyIncome || 'Not provided'}</b></div><div><span>Address</span><b>{application.address || 'Not provided'}</b></div></div><label className="consent-row"><input type="checkbox" checked={application.consent} onChange={(event) => setApplication({ ...application, consent: event.target.checked })} /> I confirm these are demo details and understand no credit assessment will be performed.</label><button className="button button-primary" onClick={() => { if (!application.consent) return notify('Please confirm the demo application notice.'); notify('Demo application submitted. No eligibility decision was made.'); go('home'); }}>Submit demo application</button></>}
      </div>
    </Page>;
  } else {
    view = <Page title="XPay" subtitle="Page not found." go={go} back="home"><EmptyState title="This page is unavailable" description="Go back to the XPay dashboard." action={() => go('home')} /></Page>;
  }

  return <div className="app-stage"><div className="device-shell">{view}{toast && <div className="toast" role="status">{toast}</div>}{busy && <div className="busy-indicator" aria-live="polite">Please wait…</div>}</div><div className="stage-caption">{isSupabaseConfigured ? 'SUPABASE CONNECTED' : 'LOCAL DEMO MODE'} · XPay prototype</div></div>;
}

export default App;
