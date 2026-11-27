import { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useSessionStore } from './store/session.js'
import { ArrowDown, ArrowLeft, ArrowRight, Bell, Check, ChevronDown, Clock3, Droplet, Headphones, Home, LogOut, MapPin, Minus, PackageCheck, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag, Sparkles, UserRound, Wallet, X } from 'lucide-react'
import { useCartStore } from './store/cart.js'
import SpinningLogo from './components/SpinningLogo.jsx'
import AuthLayout from './components/AuthLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import UserLogin from './pages/UserLogin.jsx'
import SellerLogin from './pages/SellerLogin.jsx'
import SellerHome from './pages/SellerHome.jsx'
import { logoutSession, refreshSession } from './services/auth.js'

const products = [
  { id: 'can20', name: '20L water can', description: 'Mineral water · reusable can', price: 40, badge: 'Bestseller', kind: 'can', size: '20L', tone: 'blue' },
  { id: 'pump20', name: '20L can + pump', description: 'Can with an easy-fit dispenser', price: 179, badge: 'Easy pour', kind: 'pump', size: '20L', tone: 'lavender' },
  { id: 'pack5', name: '5L water pack', description: 'Pure drinking water · 4 bottles', price: 100, badge: 'Family pack', kind: 'pack', size: '5L', tone: 'mint' },
  { id: 'case1', name: '1L bottle case', description: 'Pack of 12 · on-the-go', price: 180, badge: 'Great value', kind: 'case', size: '12 × 1L', tone: 'peach' },
]

function AppLoadingScreen() {
  return (
    <div className="app-splash" role="status" aria-live="polite" aria-label="Loading AquaSwift">
      <div className="app-splash-card">
        <SpinningLogo size="medium" />
        <span className="brand-wordmark app-splash-wordmark">
          <span className="wordmark-aqua">Aqua</span>
          <span className="wordmark-swift">Swift</span>
        </span>
        <p>Checking your session…</p>
      </div>
    </div>
  )
}

function ProductArt({ kind, tone }) {
  if (kind === 'case') return <div className={`product-art art-${tone}`} aria-hidden="true"><div className="bottle-row">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div><span className="art-watermark">AQUA</span></div>
  if (kind === 'pack') return <div className={`product-art art-${tone}`} aria-hidden="true"><div className="pack-bottles"><i /><i /><i /><i /></div><span className="art-watermark">PURE</span></div>
  return <div className={`product-art art-${tone}`} aria-hidden="true"><div className={`water-can ${kind === 'pump' ? 'with-pump' : ''}`}><span className="can-neck" /><span className="can-handle" /><span className="can-brand"><Droplet size={17} fill="currentColor" /><b>AQUA</b></span><span className="can-size">20L</span>{kind === 'pump' && <span className="pump-spout" />}</div></div>
}

function Header({ count, onAccount, onLogout, searchTerm, onSearch }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useSessionStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const displayName = user?.name || (user?.phone ? `+91 ${user.phone}` : 'Account')
  const initial = (user?.name?.[0] || user?.phone?.[0] || 'A').toUpperCase()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const go = (path) => {
    setMenuOpen(false)
    navigate(path)
  }

  const openModal = (type) => {
    setMenuOpen(false)
    onAccount(type)
  }

  return <>
    <header className="topbar">
      <Link to="/" className="brand" aria-label="AquaSwift home">
        <SpinningLogo size="small" decorative />
        <span className="brand-wordmark">
          <span className="wordmark-aqua">Aqua</span>
          <span className="wordmark-swift">Swift</span>
        </span>
      </Link>
      <button className="address-select" onClick={() => onAccount('address')}><span className="address-pin"><MapPin size={17} /></span><span className="address-copy"><small>DELIVERING TO</small><strong>Mambalam, Chennai <ChevronDown size={14} /></strong></span></button>
      <div className="header-search"><Search size={18} /><input aria-label="Search water" placeholder="Search for water, packs..." value={searchTerm} onChange={(event) => onSearch(event.target.value)} /><kbd>⌘ K</kbd></div>
      <nav className="desktop-links" aria-label="Main navigation"><Link className={location.pathname === '/' ? 'active' : ''} to="/">Shop</Link><Link className={location.pathname === '/orders' ? 'active' : ''} to="/orders">My orders</Link><Link className={location.pathname === '/ledger' ? 'active' : ''} to="/ledger">Can ledger</Link></nav>
      <button className="icon-button notification-button" aria-label="Notifications"><Bell size={19} /><i /></button>
      <div className="account-menu-wrap" ref={menuRef}>
        <button
          type="button"
          className="account-button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="avatar">{initial}</span>
          <span>{displayName}</span>
          <ChevronDown size={14} />
        </button>
        {menuOpen && (
          <div className="account-dropdown" role="menu" aria-label="Account menu">
            <div className="account-dropdown-head">
              <strong>{user?.name || 'AquaSwift Customer'}</strong>
              <span>+91 {user?.phone}</span>
            </div>
            <button type="button" role="menuitem" className="account-dropdown-item" onClick={() => go('/orders')}>
              <PackageCheck size={15} />
              <span>My orders</span>
            </button>
            <button type="button" role="menuitem" className="account-dropdown-item" onClick={() => go('/ledger')}>
              <RotateCcw size={15} />
              <span>Can ledger</span>
            </button>
            <button type="button" role="menuitem" className="account-dropdown-item" onClick={() => openModal('address')}>
              <MapPin size={15} />
              <span>Saved addresses</span>
            </button>
            <button type="button" role="menuitem" className="account-dropdown-item" onClick={() => openModal('wallet')}>
              <Wallet size={15} />
              <span>Wallet & credits</span>
            </button>
            <button type="button" role="menuitem" className="account-dropdown-item" onClick={() => openModal('support')}>
              <Headphones size={15} />
              <span>Help & support</span>
            </button>
            <div className="account-dropdown-divider" />
            <button
              type="button"
              role="menuitem"
              className="account-dropdown-item account-dropdown-item--danger"
              onClick={() => {
                setMenuOpen(false)
                onLogout()
              }}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
      <button className="header-cart" onClick={() => navigate('/cart')} aria-label={`Cart, ${count} items`}><ShoppingBag size={19} /><span>Cart</span>{count > 0 && <b>{count}</b>}</button>
    </header>
    <div className="mobile-location"><MapPin size={15} /><span>Delivering to <b>Mambalam, Chennai</b></span><ChevronDown size={14} /></div>
  </>
}

function Sidebar({ active = 'shop', onAccount }) {
  const items = [
    { id: 'shop', label: 'Shop water', icon: ShoppingBag, route: '/' },
    { id: 'orders', label: 'My orders', icon: PackageCheck, route: '/orders' },
    { id: 'ledger', label: 'Can ledger', icon: RotateCcw, route: '/ledger' },
  ]
  return <aside className="side-nav"><p className="nav-label">YOUR AQUASWIFT</p>{items.map(({ id, label, icon: Icon, route }) => <Link key={id} to={route} className={`side-link ${active === id ? 'selected' : ''}`}><Icon size={18} /><span>{label}</span></Link>)}<p className="nav-label nav-label-spaced">MORE</p><button className="side-link" onClick={() => onAccount('wallet')}><Wallet size={18} /><span>Wallet & credits</span></button><button className="side-link" onClick={() => onAccount('support')}><Headphones size={18} /><span>Help & support</span></button><div className="sidebar-promo"><span className="promo-spark"><Sparkles size={16} /></span><strong>Fresh water,<br />less waiting.</strong><p>Always a refreshing choice for your home.</p><span className="promo-line" /></div><div className="service-note"><span className="service-dot" /> Delivering in <b>~20 mins</b></div></aside>
}

function DeliveryBanner() {
  return <section className="delivery-banner"><div className="banner-copy"><span className="eyebrow"><span className="live-dot" /> YOUR NEIGHBOURHOOD, REFILLED</span><h1>Water, right<br />on <em>time.</em></h1><p>Fresh drinking water from trusted local suppliers, delivered to your door.</p><div className="banner-meta"><span><Clock3 size={15} /> At your door in <b>~20 mins</b></span><span className="meta-divider" /><span><ShieldCheck size={15} /> Quality checked</span></div></div><div className="banner-art banner-art--logo" aria-hidden="true"><SpinningLogo size="large" decorative /></div><div className="banner-bottom"><span className="banner-number">01</span><div><b>Good water. Good day.</b><small>Made easy in Mambalam & T. Nagar</small></div><ArrowRight size={18} /></div></section>
}

function ProductCard({ product, quantity, onAdd, onRemove }) {
  return <article className="product-card"><div className="product-visual"><ProductArt kind={product.kind} tone={product.tone} /><span className={`product-badge badge-${product.tone}`}>{product.badge}</span><span className="favorite-button" aria-hidden="true"><span>♡</span></span></div><div className="product-info"><p className="product-size">{product.size} <span>·</span> RO + UV purified</p><h3>{product.name}</h3><p className="product-description">{product.description}</p><div className="product-footer"><div className="price"><strong>₹{product.price}</strong><span> / unit</span></div>{quantity ? <div className="quantity-control" aria-label={`${quantity} ${product.name} in cart`}><button onClick={() => onRemove(product.id)} aria-label={`Remove one ${product.name}`}><Minus size={15} /></button><b>{quantity}</b><button onClick={() => onAdd(product.id)} aria-label={`Add one ${product.name}`}><Plus size={15} /></button></div> : <button className="add-button" onClick={() => onAdd(product.id)}>Add <Plus size={15} /></button>}</div></div></article>
}

function CartSummary({ cart, onRemove, onAdd, onCheckout, compact = false }) {
  const { accessToken } = useSessionStore()
  const { data: ledger } = useQuery({
    queryKey: ['can-ledger', accessToken], enabled: Boolean(accessToken),
    queryFn: async () => (await axios.get('/api/can-ledger/mine', { headers: { Authorization: `Bearer ${accessToken}` } })).data.ledger,
  })
  const items = products.filter((p) => cart[p.id] > 0)
  const canCount = (cart.can20 || 0) + (cart.pump20 || 0)
  const emptyReturns = Math.min(canCount, ledger?.cansHeld || 0)
  const itemTotal = items.reduce((sum, item) => sum + item.price * cart[item.id], 0)
  const deposit = Math.max(0, canCount - emptyReturns) * 200
  const delivery = itemTotal >= 299 ? 0 : 25
  const savings = 0
  const total = itemTotal + deposit + delivery - savings
  if (items.length === 0) return <div className={`cart-panel ${compact ? 'compact-cart' : ''}`}><div className="cart-heading"><div><p className="section-kicker">YOUR BASKET</p><h2>Your cart <span>0</span></h2></div><ShoppingBag size={19} /></div><div className="empty-cart"><div className="empty-bag"><ShoppingBag size={25} /></div><b>Your cart is feeling light</b><p>Add a little refreshment to your day.</p></div><div className="delivery-progress"><span className="progress-icon"><Clock3 size={16} /></span><span>Fast delivery, in about <b>20 minutes</b></span></div><button className="checkout-button" disabled>Browse water <ArrowRight size={16} /></button></div>
  return <div className={`cart-panel ${compact ? 'compact-cart' : ''}`}><div className="cart-heading"><div><p className="section-kicker">YOUR BASKET</p><h2>Your cart <span>{items.reduce((n, item) => n + cart[item.id], 0)}</span></h2></div><ShoppingBag size={19} /></div><div className="cart-delivery"><span><span className="live-dot" /> Delivering in <b>~20 mins</b></span><small>Today, 10:30 – 11:00 AM</small></div><div className="cart-items">{items.map((item) => <div className="cart-item" key={item.id}><div className={`mini-product mini-${item.tone}`}><ProductArt kind={item.kind} tone={item.tone} /></div><div className="cart-item-copy"><b>{item.name}</b><span>₹{item.price} / unit</span><div className="tiny-quantity"><button onClick={() => onRemove(item.id)} aria-label={`Remove one ${item.name}`}><Minus size={12} /></button><span>{cart[item.id]}</span><button onClick={() => onAdd(item.id)} aria-label={`Add one ${item.name}`}><Plus size={12} /></button></div></div><strong>₹{item.price * cart[item.id]}</strong></div>)}</div><div className="return-info"><div className="return-icon"><RotateCcw size={15} /></div><p><b>{emptyReturns} empty {emptyReturns === 1 ? 'can' : 'cans'} returning</b><span>We&apos;ll collect them at your doorstep</span></p><span className="return-edit">AUTO</span></div><div className="coupon-row"><input placeholder="Coupons unlock in a later update" aria-label="Coupon codes coming later" disabled /><button type="button" disabled>Later</button></div><div className="bill-details"><div><span>Item total</span><b>₹{itemTotal}</b></div><div><span>Refundable can deposit <small>({canCount - emptyReturns} new)</small></span><b>₹{deposit}</b></div><div><span>Delivery fee</span><b className={delivery === 0 ? 'free-fee' : ''}>{delivery === 0 ? 'FREE' : `₹${delivery}`}</b></div>{savings > 0 && <div className="saving-row"><span>Coupon savings</span><b>−₹{savings}</b></div>}<div className="bill-total"><span>To pay</span><b>₹{total}</b></div></div><button className="checkout-button" onClick={onCheckout}>Continue to checkout <ArrowRight size={16} /></button><p className="secure-note"><ShieldCheck size={13} /> Safe, contactless delivery every time</p></div>
}

function ShopPage({ cart, onAdd, onRemove, onCheckout, onAccount, searchTerm, onSearch }) {
  const [category, setCategory] = useState('All water')
  const categories = ['All water', '20L cans', 'Bottles & packs']
  const { data: catalog = products } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await axios.get('/api/products')
      return data.products.map((item) => {
        const id = item.id || item.slug
        const kind = id === 'pump20' ? 'pump' : item.category === 'can' ? 'can' : item.category
        const tone = { can20: 'blue', pump20: 'lavender', pack5: 'mint', case1: 'peach' }[id] || 'blue'
        const badge = { can20: 'Bestseller', pump20: 'Easy pour', pack5: 'Family pack', case1: 'Great value' }[id] || 'Fresh today'
        return { ...item, id, kind, tone, badge, size: item.size || '20L', description: item.description || '' }
      })
    },
  })
  const filtered = catalog.filter((p) => (category === 'All water' || (category === '20L cans' ? ['can20', 'pump20'].includes(p.id) : ['pack5', 'case1'].includes(p.id))) && `${p.name} ${p.description}`.toLowerCase().includes(searchTerm.toLowerCase()))
  return <div className="shop-layout"><Sidebar active="shop" onAccount={onAccount} /><main className="shop-content"><DeliveryBanner /><div className="trust-strip"><div><span className="trust-icon"><ShieldCheck size={16} /></span><span><b>Trusted local suppliers</b><small>Every drop quality checked</small></span></div><i /><div><span className="trust-icon"><RotateCcw size={16} /></span><span><b>Easy can returns</b><small>We collect when we deliver</small></span></div><i /><div><span className="trust-icon"><Clock3 size={16} /></span><span><b>On time, every time</b><small>Track your delivery live</small></span></div></div><section className="catalog"><div className="catalog-heading"><div><p className="section-kicker">THE GOOD STUFF</p><h2>Pick your refreshment<span>.</span></h2><p className="catalog-subtitle">Pure, fresh water from the best in your neighbourhood.</p></div><button className="reorder-button" onClick={() => { onAdd('can20'); onAdd('can20') }}><span><RotateCcw size={16} /></span><span><b>Quick reorder</b><small>2 × 20L water can</small></span><ArrowRight size={16} /></button></div><div className="catalog-tools"><div className="category-tabs" role="tablist" aria-label="Filter products">{categories.map((item) => <button role="tab" aria-selected={category === item} className={category === item ? 'tab-selected' : ''} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div><label className="mobile-search"><Search size={15} /><input value={searchTerm} onChange={(event) => onSearch(event.target.value)} placeholder="Search water" aria-label="Search products" /></label><button className="sort-button">Popular <ArrowDown size={13} /></button></div><div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} quantity={cart[product.id] || 0} onAdd={onAdd} onRemove={onRemove} />)}</div><div className="supplier-note"><span className="supplier-avatar">NW</span><span><b>Neighbourhood Water Co.</b><small>Trusted local partner · 4.9 <span className="star">★</span> rating</small></span><span className="verified-chip"><Check size={12} /> VERIFIED</span></div><div className="mobile-cart-shortcut"><span><b>{Object.values(cart).reduce((a, b) => a + b, 0)} items</b><small>View your basket</small></span><button onClick={onCheckout}>View cart <ArrowRight size={15} /></button></div></section></main><aside className="right-rail"><CartSummary cart={cart} onAdd={onAdd} onRemove={onRemove} onCheckout={onCheckout} /><div className="help-card"><span className="help-icon"><Headphones size={16} /></span><span><b>We&apos;re here to help</b><small>Questions? Chat with us</small></span><ArrowRight size={15} /></div><p className="footer-caption">GOOD WATER, GOOD DAYS. <span>© AQUASWIFT</span></p></aside></div>
}

function CheckoutModal({ open, onClose, onConfirm, onManageAddresses, total }) {
  const { accessToken } = useSessionStore()
  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses', accessToken], enabled: open && Boolean(accessToken),
    queryFn: async () => (await axios.get('/api/addresses', { headers: { Authorization: `Bearer ${accessToken}` } })).data.addresses,
  })
  const selectedAddress = addresses.find((address) => address.isDefault) || addresses[0]
  const [step, setStep] = useState('checkout')
  const [payment, setPayment] = useState('Cash on delivery')
  const [isSubmitting, setIsSubmitting] = useState(false)
  if (!open) return null
  const finish = async () => {
    setIsSubmitting(true)
    const placed = await onConfirm(payment, selectedAddress?._id)
    setIsSubmitting(false)
    if (placed) setStep('confirmed')
  }
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) { onClose(); setStep('checkout') } }}><section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title"><button className="modal-close" onClick={() => { onClose(); setStep('checkout') }} aria-label="Close checkout"><X size={19} /></button>{step === 'confirmed' ? <div className="order-confirmed"><div className="confirmed-icon"><Check size={26} /></div><p className="section-kicker">ORDER PLACED</p><h2>Water is on<br />the way.</h2><p>Your order <b>#AS-20841</b> is confirmed. We&apos;ll be at your doorstep in about 20 minutes.</p><div className="confirmed-delivery"><Clock3 size={17} /><span>Estimated delivery<strong>Today, 10:50 AM</strong></span></div><button className="checkout-button" onClick={() => { onClose(); setStep('checkout') }}>Continue shopping <ArrowRight size={15} /></button></div> : <><p className="section-kicker">ALMOST THERE</p><h2 id="checkout-title">Checkout</h2>{selectedAddress ? <div className="checkout-address"><MapPin size={17} /><span><small>DELIVER TO</small><b>{selectedAddress.label} · Chennai {selectedAddress.pincode}</b><small>{selectedAddress.line1}{selectedAddress.landmark ? `, near ${selectedAddress.landmark}` : ''}{selectedAddress.floor ? `, ${selectedAddress.floor}` : ''}</small></span><button onClick={onManageAddresses} aria-label="Change address"><ChevronDown size={16} /></button></div> : <div className="checkout-address"><MapPin size={17} /><span><b>Add a delivery address</b><small>Save your doorstep to continue</small></span><button onClick={onManageAddresses} aria-label="Add delivery address"><Plus size={16} /></button></div>}<div className="checkout-slot"><Clock3 size={17} /><span><b>Deliver now</b><small>Arriving in ~20 minutes</small></span><Check className="slot-check" size={16} /></div><p className="payment-title">PAYMENT METHOD</p>{['Cash on delivery'].map((option, i) => <button className={`payment-option ${payment === option ? 'payment-selected' : ''}`} key={option} onClick={() => setPayment(option)}><span className={`payment-mark mark-${i}`}>{i === 0 ? '₹' : i === 1 ? 'UPI' : '••'}</span><b>{option}</b><span className="radio-dot" /></button>)}<div className="checkout-due"><span>Payable on delivery</span><strong>₹{total}</strong></div><button className="checkout-button" onClick={finish} disabled={isSubmitting || !selectedAddress}>{isSubmitting ? 'Placing order…' : 'Place order'} <ArrowRight size={15} /></button><p className="secure-note"><ShieldCheck size={13} /> Secure checkout · You can cancel before pickup</p></>}</section></div>
}

function AlternatePage({ title, icon: Icon, onBack, onAccount, children }) {
  return <div className="alt-layout"><Sidebar active={title === 'My orders' ? 'orders' : title === 'Can ledger' ? 'ledger' : 'shop'} onAccount={onAccount} /><main className="alt-content"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to shop</button><div className="alt-title"><div className="alt-title-icon"><Icon size={22} /></div><div><p className="section-kicker">YOUR AQUASWIFT</p><h1>{title}</h1></div></div>{children}</main></div>
}

function AddressBook() {
  const { accessToken } = useSessionStore()
  const queryClient = useQueryClient()
  const [adding, setAdding] = useState(false)
  const [label, setLabel] = useState('Home')
  const [line1, setLine1] = useState('')
  const [landmark, setLandmark] = useState('')
  const [floor, setFloor] = useState('')
  const [pincode, setPincode] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const { data: addresses = [], isLoading, isError } = useQuery({
    queryKey: ['addresses', accessToken], enabled: Boolean(accessToken),
    queryFn: async () => (await axios.get('/api/addresses', { headers: { Authorization: `Bearer ${accessToken}` } })).data.addresses,
  })
  const saveAddress = useMutation({
    mutationFn: async () => (await axios.post('/api/addresses', { label, line1, landmark, floor, pincode, isDefault: addresses.length === 0 }, { headers: { Authorization: `Bearer ${accessToken}` } })).data.address,
    onSuccess: () => { setAdding(false); setLine1(''); setLandmark(''); setFloor(''); setPincode(''); setErrorMessage(''); queryClient.invalidateQueries({ queryKey: ['addresses'] }) },
    onError: (error) => setErrorMessage(error.response?.data?.error || 'Could not save this address. Please try again.'),
  })
  return <div className="address-options">{isLoading ? <p className="address-loading">Loading saved addresses…</p> : isError ? <p className="address-loading">We couldn&apos;t load your addresses. Please try again.</p> : addresses.length ? addresses.map((address) => <div className={`address-option ${address.isDefault ? 'address-option-active' : ''}`} key={address._id}><MapPin size={17} /><span><b>{address.label}{address.isDefault ? ' · Default' : ''}</b><small>{address.line1}{address.landmark ? `, near ${address.landmark}` : ''}{address.floor ? `, ${address.floor}` : ''} · Chennai {address.pincode}</small></span>{address.isDefault && <Check size={16} />}</div>) : <p className="address-loading">No saved addresses yet.</p>}{adding ? <div className="address-form"><label>Label<select value={label} onChange={(event) => setLabel(event.target.value)}><option>Home</option><option>Office</option><option>Other</option></select></label><label>Door no. and street<input value={line1} onChange={(event) => setLine1(event.target.value)} placeholder="e.g. 12, Brindavan Street" maxLength={200} /></label><label>Landmark <span>(optional)</span><input value={landmark} onChange={(event) => setLandmark(event.target.value)} placeholder="Nearby landmark" maxLength={120} /></label><div className="address-form-row"><label>Floor <span>(optional)</span><input value={floor} onChange={(event) => setFloor(event.target.value)} placeholder="e.g. 2nd" maxLength={20} /></label><label>PIN code<input value={pincode} onChange={(event) => setPincode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="600000" inputMode="numeric" /></label></div>{errorMessage && <p className="form-message" role="alert">{errorMessage}</p>}<div className="address-actions"><button className="add-address-button" onClick={() => setAdding(false)}>Cancel</button><button className="checkout-button" disabled={saveAddress.isPending || line1.trim().length < 5 || pincode.length !== 6} onClick={() => saveAddress.mutate()}>{saveAddress.isPending ? 'Saving…' : 'Save address'}</button></div></div> : <button className="add-address-button" onClick={() => setAdding(true)}><Plus size={16} /> Add a new address</button>}</div>
}

function AccountPage({ type, onClose, onLogout }) {
  const { user } = useSessionStore()
  const navigate = useNavigate()
  const headings = {
    profile: ['Your AquaSwift Account', `Signed in as ${user?.name || `+91 ${user?.phone || ''}`}`],
    address: ['Choose delivery address', 'Your doorstep, your choice.'],
    wallet: ['Wallet & credits', 'Your balance is ready for your next delivery.'],
    support: ['How can we help?', 'Our Chennai team is always happy to help.'],
  }
  const [title, subtitle] = headings[type] || headings.profile
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="checkout-modal account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        <div className="account-mark"><Droplet size={22} fill="currentColor" /></div>
        <p className="section-kicker">AQUASWIFT ACCOUNT</p>
        <h2 id="account-title">{title}</h2>
        <p className="account-subtitle">{subtitle}</p>
        {type === 'address' ? (
          <AddressBook />
        ) : type === 'wallet' ? (
          <div className="wallet-preview"><p>AVAILABLE BALANCE</p><strong>₹0<span>.00</span></strong><button className="checkout-button" onClick={onClose}>Add money <Plus size={15} /></button></div>
        ) : type === 'support' ? (
          <div className="support-options"><button>Order is delayed <ArrowRight size={15} /></button><button>Water quality concern <ArrowRight size={15} /></button><button>Something else <ArrowRight size={15} /></button></div>
        ) : (
          <div className="support-options">
            <button onClick={() => { onClose(); navigate('/orders') }}>My orders <ArrowRight size={15} /></button>
            <button onClick={() => { onClose(); navigate('/ledger') }}>Can ledger <ArrowRight size={15} /></button>
            <button className="checkout-button" onClick={() => { onClose(); onLogout() }}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function OrdersPage({ onBack, onAccount }) {
  const { accessToken } = useSessionStore()
  const { data: orders = [], isLoading, isError } = useQuery({
    queryKey: ['orders', accessToken],
    enabled: Boolean(accessToken),
    queryFn: async () => {
      const { data } = await axios.get('/api/orders/mine', { headers: { Authorization: `Bearer ${accessToken}` } })
      return data.orders
    },
  })
  return <AlternatePage title="My orders" icon={PackageCheck} onBack={onBack} onAccount={onAccount}>{isLoading ? <div className="order-card"><span className="order-icon"><PackageCheck size={20} /></span><div className="order-main"><b>Loading your orders…</b><p>Checking your latest deliveries.</p></div></div> : isError ? <div className="previous-orders"><p className="section-kicker">ORDERS UNAVAILABLE</p><p>We couldn&apos;t load your orders right now. Please try again.</p></div> : orders.length ? <div className="orders-list">{orders.map((order) => { const active = ['placed', 'accepted', 'out_for_delivery'].includes(order.status); const title = order.items.map((item) => `${item.name} × ${item.quantity}`).join(', '); const label = order.status === 'out_for_delivery' ? 'On the way' : order.status.replaceAll('_', ' '); return <div className="order-card" key={order._id}><span className="order-icon"><Droplet size={20} fill="currentColor" /></span><div className="order-main"><div className="order-row"><b>{title}</b><span className={`status-pill ${active ? '' : 'status-complete'}`}>{label}</span></div><p>Order #{order._id.slice(-6).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>{active && <div className="order-eta"><Clock3 size={15} /> {order.status === 'out_for_delivery' ? 'Your delivery is on the way' : 'Your order is being prepared'} <ArrowRight size={14} /></div>}</div></div> })}</div> : <div className="previous-orders"><p className="section-kicker">YOUR ORDER HISTORY</p><p>No orders yet. Your first AquaSwift delivery is just a few taps away.</p><button onClick={onBack}>Browse water <ArrowRight size={15} /></button></div>}</AlternatePage>
}

function LedgerPage({ onBack, onAccount }) {
  const { accessToken } = useSessionStore()
  const { data: ledger, isLoading, isError } = useQuery({
    queryKey: ['can-ledger', accessToken], enabled: Boolean(accessToken),
    queryFn: async () => (await axios.get('/api/can-ledger/mine', { headers: { Authorization: `Bearer ${accessToken}` } })).data.ledger,
  })
  const history = [...(ledger?.history || [])].reverse().slice(0, 5)
  return <AlternatePage title="Can ledger" icon={RotateCcw} onBack={onBack} onAccount={onAccount}>{isLoading ? <div className="ledger-card"><p>Loading your can balance…</p></div> : isError ? <div className="previous-orders"><p className="section-kicker">LEDGER UNAVAILABLE</p><p>We couldn&apos;t load your can balance right now. Please try again.</p></div> : <><div className="ledger-card"><div><p className="section-kicker">YOUR EMPTY CAN BALANCE</p><h2>{ledger?.cansHeld || 0} <span>cans</span></h2><p>Refundable deposit held: ₹{ledger?.depositPaid || 0}</p></div><div className="ledger-art"><div /><div /></div></div><div className="ledger-history"><p className="section-kicker">RECENT ACTIVITY</p>{history.length ? history.map((entry, index) => <div className="ledger-row" key={`${entry._id || entry.type}-${index}`}><span className={`ledger-dot ${entry.type === 'returned' || entry.type === 'deposit_refunded' ? 'returned' : 'delivered'}`} /><span><b>{entry.type.replaceAll('_', ' ')}</b><small>{new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small></span><strong>{entry.quantity ? `${entry.type === 'returned' ? '−' : '+'}${entry.quantity} cans` : `₹${entry.amount || 0}`}</strong></div>) : <p className="ledger-empty">Your can activity will show here after your first delivery.</p>}</div></>}</AlternatePage>
}

function CartPage({ cart, onAdd, onRemove, onCheckout, onBack }) {
  return <div className="cart-page"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Continue shopping</button><div className="cart-page-grid"><div><p className="section-kicker">ALMOST REFRESHED</p><h1>Your basket</h1><CartSummary cart={cart} onAdd={onAdd} onRemove={onRemove} onCheckout={onCheckout} compact /></div><div className="cart-page-promo"><span className="promo-spark"><Sparkles size={16} /></span><p className="section-kicker">A LITTLE GOODNESS</p><h2>Good water makes<br />a good day.</h2><p>Every drop is quality checked by suppliers in your neighbourhood.</p><div className="quality-stamp"><ShieldCheck size={18} /><b>Purity checked,<br />doorstep delivered.</b></div></div></div></div>
}

export default function App() {
  const { cart, add, remove, clear } = useCartStore()
  const {
    accessToken,
    refreshToken,
    user,
    remember,
    isBootstrapping,
    bootstrapSession,
    setSession,
    clearSession,
  } = useSessionStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(null)
  const [toast, setToast] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    bootstrapSession()
  }, [bootstrapSession])

  useEffect(() => {
    let isRefreshing = null
    const id = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const original = error.config
        if (error.response?.status === 401 && original && !original._retried && refreshToken) {
          original._retried = true
          try {
            if (!isRefreshing) {
              isRefreshing = refreshSession(refreshToken).finally(() => {
                isRefreshing = null
              })
            }
            const refreshed = await isRefreshing
            setSession(refreshed, remember)
            original.headers = {
              ...original.headers,
              Authorization: `Bearer ${refreshed.accessToken}`,
            }
            return axios(original)
          } catch {
            clearSession()
            navigate('/login', { replace: true })
          }
        } else if (error.response?.status === 401) {
          clearSession()
          navigate('/login', { replace: true })
        }
        return Promise.reject(error)
      },
    )
    return () => axios.interceptors.response.eject(id)
  }, [refreshToken, remember, setSession, clearSession, navigate])

  const isAuthOrSellerRoute =
    location.pathname === '/login' ||
    location.pathname === '/seller/login' ||
    location.pathname === '/seller'

  const isCustomerSignedIn = Boolean(accessToken && user?.role === 'customer')

  const { data: ledger } = useQuery({
    queryKey: ['can-ledger', accessToken],
    enabled: isCustomerSignedIn && !isBootstrapping,
    queryFn: async () => (await axios.get('/api/can-ledger/mine', { headers: { Authorization: `Bearer ${accessToken}` } })).data.ledger,
  })
  const total = useMemo(() => {
    const itemTotal = products.reduce((sum, product) => sum + product.price * (cart[product.id] || 0), 0)
    const canCount = (cart.can20 || 0) + (cart.pump20 || 0)
    const empties = Math.min(canCount, ledger?.cansHeld || 0)
    return itemTotal + Math.max(0, canCount - empties) * 200 + (itemTotal >= 299 ? 0 : 25)
  }, [cart, ledger?.cansHeld])
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0)

  const handleLogout = async () => {
    await logoutSession(refreshToken)
    clearSession()
    setAccountOpen(null)
    setCheckoutOpen(false)
    navigate('/login', { replace: true })
  }

  const confirmOrder = async (_payment, addressId) => {
    const items = products.filter((product) => cart[product.id]).map((product) => ({ productId: product.id, quantity: cart[product.id] }))
    const canCount = (cart.can20 || 0) + (cart.pump20 || 0)
    try {
      await axios.post('/api/orders', { items, addressId, paymentMethod: 'cod', emptyCansToReturn: Math.min(canCount, ledger?.cansHeld || 0) }, { headers: { Authorization: `Bearer ${accessToken}` } })
      clear()
      setToast('Order confirmed — arriving in about 20 mins')
      window.setTimeout(() => setToast(''), 4200)
      return true
    } catch (error) {
      setToast(error.response?.data?.error || 'Could not place your order. Please try again.')
      window.setTimeout(() => setToast(''), 4200)
      return false
    }
  }
  const onCheckout = () => { if (count === 0) { navigate('/'); setToast('Add a product to your basket first'); window.setTimeout(() => setToast(''), 3000); return } setCheckoutOpen(true) }
  const back = () => navigate('/')

  if (isBootstrapping) {
    return <AppLoadingScreen />
  }

  return (
    <div className="app-shell">
      {!isAuthOrSellerRoute && isCustomerSignedIn && (
        <Header
          count={count}
          onAccount={setAccountOpen}
          onLogout={handleLogout}
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
        />
      )}
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<UserLogin />} />
          <Route path="/seller/login" element={<SellerLogin />} />
        </Route>
        <Route
          path="/seller"
          element={
            <ProtectedRoute role="seller">
              <SellerHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute role="customer">
              <ShopPage cart={cart} onAdd={add} onRemove={remove} onCheckout={onCheckout} onAccount={setAccountOpen} searchTerm={searchTerm} onSearch={setSearchTerm} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute role="customer">
              <CartPage cart={cart} onAdd={add} onRemove={remove} onCheckout={onCheckout} onBack={back} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute role="customer">
              <OrdersPage onBack={back} onAccount={setAccountOpen} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ledger"
          element={
            <ProtectedRoute role="customer">
              <LedgerPage onBack={back} onAccount={setAccountOpen} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={isCustomerSignedIn ? '/' : user?.role === 'admin' ? '/seller' : '/login'} replace />} />
      </Routes>
      {!isAuthOrSellerRoute && isCustomerSignedIn && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <Link className={location.pathname === '/' ? 'mobile-active' : ''} to="/"><Home size={19} /><span>Shop</span></Link>
          <Link className={location.pathname === '/orders' ? 'mobile-active' : ''} to="/orders"><PackageCheck size={19} /><span>Orders</span></Link>
          <Link className={location.pathname === '/cart' ? 'mobile-active' : ''} to="/cart"><ShoppingBag size={19} /><span>Cart{count > 0 ? ` (${count})` : ''}</span></Link>
          <button onClick={() => setAccountOpen('profile')}>
            <UserRound size={19} />
            <span>{user?.name || 'Account'}</span>
          </button>
        </nav>
      )}
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} onConfirm={confirmOrder} onManageAddresses={() => { setCheckoutOpen(false); setAccountOpen('address') }} total={total} />
      {accountOpen && <AccountPage type={accountOpen} onClose={() => setAccountOpen(null)} onLogout={handleLogout} />}
      {toast && <div className="toast" role="status"><Check size={16} /> {toast}</div>}
    </div>
  )
}
