'use client'

import { useState, useRef } from 'react'
import {
  DollarSign, Shirt, Camera, ChevronRight, ChevronLeft, X, Check, MapPin, Clock, Calendar,
  Sparkles, CreditCard, Banknote, Info, Home as HomeIcon, ShoppingBag, History, User,
  Plus, Trash2, Package, ArrowRight, Copy, Share2, ExternalLink, Search, Tag,
  Truck, Navigation, Phone, Star, TrendingUp, CircleDollarSign, BarChart3, AlertCircle
} from 'lucide-react'

const MATERIAL_COEFFICIENTS: Record<string, number> = {
  'Denim': 3.0, 'Leather': 4.5, 'Cotton': 0.75, 'Wool': 2.5,
  'Silk': 3.5, 'Polyester': 0.5, 'Linen': 1.5, 'Cashmere': 5.0, 'Other': 1.0,
}

type BagItem = { id: number; material: string; weight: number; unit: 'lbs' | 'kg'; value: number; photoPreview: string | null; isPremium?: boolean; brand?: string; condition?: string }

const BRAND_VALUES: Record<string, number> = {
  'Nike': 18, 'Adidas': 16, 'North Face': 28, 'Patagonia': 32, 'Levi\'s': 22,
  'Carhartt': 24, 'Ralph Lauren': 26, 'Vintage/Rare': 35, 'Other Brand': 15,
}

const CONDITION_MULTIPLIERS: Record<string, number> = {
  'Like New': 1.0, 'Good': 0.75, 'Fair': 0.5,
}

type Screen = 'welcome' | 'onboarding' | 'main' | 'addItem' | 'bag' | 'deliveryChoice' | 'schedule' | 'dropoff' | 'confirmation' | 'cashout'
type Tab = 'sell' | 'browse' | 'history' | 'profile'

const DROP_OFF_LOCATIONS = [
  { name: 'Ruggles Station', address: '1135 Tremont St, Boston, MA', hours: 'Mon-Fri 8am-8pm, Sat 9am-5pm' },
  { name: 'Green Line - Copley', address: '560 Boylston St, Boston, MA', hours: 'Mon-Fri 7am-9pm, Sat-Sun 10am-6pm' },
  { name: 'Green Line - Kenmore', address: '535 Commonwealth Ave, Boston, MA', hours: 'Mon-Fri 7am-9pm, Sat 10am-5pm' },
  { name: 'South Station Hub', address: '700 Atlantic Ave, Boston, MA', hours: 'Daily 6am-10pm' },
]

const MOCK_ORDERS = [
  { id: 1, date: 'Jan 28, 2026', items: 3, value: 22.50, status: 'Paid Out' as const },
  { id: 2, date: 'Jan 15, 2026', items: 1, value: 9.00, status: 'Paid Out' as const },
  { id: 3, date: 'Feb 1, 2026', items: 5, value: 41.25, status: 'Picked Up' as const },
  { id: 4, date: 'Feb 4, 2026', items: 2, value: 13.50, status: 'Scheduled' as const },
]

const BROWSE_ITEMS = [
  { name: 'Vintage Levi\'s 501', price: 28, material: 'Denim', size: 'M', color: '#3b5998' },
  { name: 'Leather Moto Jacket', price: 65, material: 'Leather', size: 'L', color: '#5c3a21' },
  { name: 'Cashmere Sweater', price: 35, material: 'Cashmere', size: 'S', color: '#c4a882' },
  { name: 'Silk Blouse', price: 22, material: 'Silk', size: 'M', color: '#d4a5a5' },
  { name: 'Wool Peacoat', price: 48, material: 'Wool', size: 'L', color: '#2c3e50' },
  { name: 'Linen Pants', price: 18, material: 'Linen', size: 'M', color: '#c8b88a' },
  { name: 'Denim Jacket', price: 32, material: 'Denim', size: 'S', color: '#4a6fa5' },
  { name: 'Cotton Flannel', price: 15, material: 'Cotton', size: 'XL', color: '#8b0000' },
]

const ONBOARDING_STEPS = [
  { title: 'Snap a Photo', desc: 'Take a quick photo of your clothes and tell us the material and weight.', icon: Camera },
  { title: 'Get an Instant Offer', desc: 'Our pricing model gives you an estimated value on the spot. Accept and add more items!', icon: Sparkles },
  { title: 'Get Paid', desc: 'Schedule a free pickup or drop off at a location near you. Cash out via Venmo, PayPal, or bank.', icon: DollarSign },
]

type DriverScreen = 'driverMain' | 'driverPickupDetail' | 'driverPickupComplete'
type DriverTab = 'pickups' | 'earnings' | 'account'

type DriverPickup = {
  id: number; customer: string; address: string; items: number
  time: string; payout: number; distance: string
  status: 'available' | 'accepted' | 'picked_up' | 'delivered'
  itemList: string[]
}

const DRIVER_PICKUPS: DriverPickup[] = [
  { id: 1, customer: 'Alex M.', address: '45 Huntington Ave, Boston, MA', items: 3, time: '9:00 AM - 11:00 AM', payout: 8.50, distance: '0.8 mi', status: 'accepted', itemList: ['Denim (2.1 lbs)', 'Leather jacket (PREMIUM)', 'Cotton tee (0.5 lbs)'] },
  { id: 2, customer: 'Jordan K.', address: '120 Tremont St, Boston, MA', items: 1, time: '11:00 AM - 1:00 PM', payout: 12.00, distance: '1.2 mi', status: 'available', itemList: ['Patagonia fleece (PREMIUM)'] },
  { id: 3, customer: 'Sam T.', address: '85 Boylston St, Boston, MA', items: 5, time: '1:00 PM - 3:00 PM', payout: 15.00, distance: '2.1 mi', status: 'available', itemList: ['Wool sweater (1.8 lbs)', 'Silk blouse (0.4 lbs)', 'Denim x2 (3.5 lbs)', 'Cashmere scarf (0.3 lbs)'] },
  { id: 4, customer: 'Casey R.', address: '200 Stuart St, Boston, MA', items: 2, time: '3:00 PM - 5:00 PM', payout: 6.50, distance: '0.5 mi', status: 'available', itemList: ['Cotton hoodie (1.2 lbs)', 'Polyester joggers (0.8 lbs)'] },
]

const DRIVER_COMPLETED = [
  { date: 'Today', pickups: 2, earned: 18.50 },
  { date: 'Yesterday', pickups: 4, earned: 42.00 },
  { date: 'Mon, Feb 3', pickups: 3, earned: 28.75 },
  { date: 'Sun, Feb 2', pickups: 5, earned: 55.00 },
  { date: 'Sat, Feb 1', pickups: 2, earned: 19.50 },
]

export default function App() {
  const [appMode, setAppMode] = useState<'none' | 'customer' | 'driver'>('none')

  // Customer state
  const [screen, setScreen] = useState<Screen>('welcome')
  const [tab, setTab] = useState<Tab>('sell')
  const [showSettings, setShowSettings] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)

  // Driver state
  const [driverScreen, setDriverScreen] = useState<DriverScreen>('driverMain')
  const [driverTab, setDriverTab] = useState<DriverTab>('pickups')
  const [driverPickups, setDriverPickups] = useState<DriverPickup[]>(DRIVER_PICKUPS)
  const [selectedPickup, setSelectedPickup] = useState<DriverPickup | null>(null)
  const [driverShowSettings, setDriverShowSettings] = useState(false)

  // Bag state
  const [bag, setBag] = useState<BagItem[]>([])
  const [nextId, setNextId] = useState(1)

  // Add item state
  const [isPremium, setIsPremium] = useState(false)
  const [weight, setWeight] = useState(1)
  const [unit, setUnit] = useState<'lbs' | 'kg'>('lbs')
  const [material, setMaterial] = useState('')
  const [showMoreMaterials, setShowMoreMaterials] = useState(false)
  const [customMaterial, setCustomMaterial] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [payoutMethod, setPayoutMethod] = useState<'cash' | 'credit'>('cash')
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedCondition, setSelectedCondition] = useState('')
  const [showPremiumInfo, setShowPremiumInfo] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null) // kept for type compat

  // Schedule state
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [address, setAddress] = useState('')
  const [selectedDropoff, setSelectedDropoff] = useState('')

  // Cashout state
  const [cashoutMethod, setCashoutMethod] = useState('')
  const [cashoutAmount, setCashoutAmount] = useState('')
  const [cashoutDone, setCashoutDone] = useState(false)

  // Referral
  const referralCode = 'REUP-SEAN2026'
  const [copied, setCopied] = useState(false)

  const balance = 47.50

  const weightInLbs = unit === 'kg' ? weight * 2.205 : weight
  const materialCoef = MATERIAL_COEFFICIENTS[material] || (customMaterial ? MATERIAL_COEFFICIENTS['Other'] : 0)
  const baseItemValue = materialCoef * weightInLbs
  const premiumValue = (BRAND_VALUES[selectedBrand] || 0) * (CONDITION_MULTIPLIERS[selectedCondition] || 0)
  const currentItemValue = isPremium ? premiumValue + baseItemValue : baseItemValue

  const bagTotal = bag.reduce((sum, item) => sum + item.value, 0)
  const bagTotalCredit = bagTotal * 1.1
  const qualifiesForFreePickup = bagTotal > 40

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setPhotoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const addItemToBag = () => {
    if (!material || weight <= 0) return
    if (isPremium && (!selectedBrand || !selectedCondition)) return
    setBag([...bag, {
      id: nextId, material: material === 'Other' ? (customMaterial || 'Other') : material,
      weight, unit, value: currentItemValue, photoPreview,
      isPremium, brand: isPremium ? selectedBrand : undefined, condition: isPremium ? selectedCondition : undefined,
    }])
    setNextId(nextId + 1)
    setWeight(1); setUnit('lbs'); setMaterial(''); setShowMoreMaterials(false); setCustomMaterial(''); setPhotoPreview(null)
    setIsPremium(false); setSelectedBrand(''); setSelectedCondition('')
    setScreen('bag')
  }

  const removeFromBag = (id: number) => setBag(bag.filter(i => i.id !== id))

  const getNextDays = () => {
    const days = []
    const today = new Date()
    for (let i = 1; i <= 7; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i)
      days.push({ value: d.toISOString().split('T')[0], label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) })
    }
    return days
  }

  const timeSlots = ['9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '1:00 PM - 3:00 PM', '3:00 PM - 5:00 PM', '5:00 PM - 7:00 PM']

  const resetSellFlow = () => {
    setBag([]); setWeight(1); setUnit('lbs'); setMaterial(''); setShowMoreMaterials(false); setCustomMaterial(''); setPhotoPreview(null)
    setIsPremium(false); setSelectedBrand(''); setSelectedCondition('')
    setSelectedDate(''); setSelectedTime(''); setAddress(''); setSelectedDropoff(''); setPayoutMethod('cash')
    setScreen('main'); setTab('sell')
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode).catch(() => {})
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  const statusColor = (s: string) => s === 'Paid Out' ? 'text-primary-500' : s === 'Picked Up' ? 'text-blue-400' : 'text-yellow-400'

  // Driver helpers
  const driverTodayEarnings = driverPickups.filter(p => p.status === 'delivered' || p.status === 'picked_up').reduce((s, p) => s + p.payout, 0)
  const driverTodayCompleted = driverPickups.filter(p => p.status === 'delivered' || p.status === 'picked_up').length
  const driverWeekEarnings = DRIVER_COMPLETED.reduce((s, d) => s + d.earned, 0)
  const driverWeekPickups = DRIVER_COMPLETED.reduce((s, d) => s + d.pickups, 0)
  const driverBalance = 163.75

  const acceptPickup = (id: number) => {
    setDriverPickups(driverPickups.map(p => p.id === id ? { ...p, status: 'accepted' as const } : p))
  }
  const markPickedUp = (id: number) => {
    setDriverPickups(driverPickups.map(p => p.id === id ? { ...p, status: 'picked_up' as const } : p))
    setDriverScreen('driverPickupComplete')
  }

  // ========== RENDER ==========
  return (
    <main className="min-h-screen max-w-lg mx-auto flex flex-col relative" style={{ minHeight: '100dvh' }}>

      {/* ===== WELCOME ===== */}
      {appMode === 'none' && (
        <div className="flex-1 flex flex-col items-center justify-center px-8 fade-in">
          <div className="mb-8">
            <div className="w-24 h-24 bg-primary-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary-600/30">
              <Shirt className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-center mb-2">Welcome to <span className="text-primary-500">ReUp</span></h1>
            <p className="text-dark-400 text-center text-lg">Turn your closet into cash.</p>
          </div>
          <button onClick={() => { setAppMode('customer'); setScreen('onboarding'); setOnboardingStep(0) }}
            className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 px-8 rounded-2xl text-lg transition-all active:scale-[0.98]">
            Sign Into Demo
          </button>
          <button onClick={() => { setAppMode('driver'); setDriverScreen('driverMain'); setDriverTab('pickups') }}
            className="w-full bg-dark-800 hover:bg-dark-700 border border-dark-600 text-white font-bold py-4 px-8 rounded-2xl text-lg transition-all active:scale-[0.98] mt-3 flex items-center justify-center gap-3">
            <Truck className="w-5 h-5 text-primary-500" />
            Gig Worker Sign In
          </button>
          <p className="text-dark-600 text-xs mt-6">v1.0 MVP Demo</p>
        </div>
      )}

      {/* ===== ONBOARDING ===== */}
      {appMode === 'customer' && screen === 'onboarding' && (
        <div className="flex-1 flex flex-col px-8 py-12 fade-in">
          {/* Progress dots */}
          <div className="flex justify-center gap-2 mb-8 mt-2">
            {[0,1,2,3].map(i => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${i === onboardingStep ? 'w-8 bg-primary-500' : 'w-4 bg-dark-700'}`} />
            ))}
          </div>

          {/* Step 0: Intro splash */}
          {onboardingStep === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center fade-in">
              <div className="w-24 h-24 bg-primary-600 rounded-3xl flex items-center justify-center mb-8 shadow-lg shadow-primary-600/30">
                <Shirt className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-3">How It Works</h2>
              <p className="text-dark-400 text-lg max-w-xs">Three simple steps to turn your clothes into cash.</p>
            </div>
          )}

          {/* Steps 1-3: Content */}
          {onboardingStep > 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center fade-in">
              <div className="w-20 h-20 bg-primary-600/20 rounded-2xl flex items-center justify-center mb-2">
                {(() => { const Icon = ONBOARDING_STEPS[onboardingStep - 1].icon; return <Icon className="w-10 h-10 text-primary-500" /> })()}
              </div>
              <p className="text-primary-500 text-sm font-bold mb-2">Step {onboardingStep} of 3</p>
              <h2 className="text-2xl font-bold mb-3">{ONBOARDING_STEPS[onboardingStep - 1].title}</h2>
              <p className="text-dark-400 text-base leading-relaxed max-w-xs">{ONBOARDING_STEPS[onboardingStep - 1].desc}</p>
            </div>
          )}

          <div className="flex gap-3 mt-8">
            {onboardingStep > 0 && (
              <button onClick={() => setOnboardingStep(onboardingStep - 1)}
                className="flex-1 bg-dark-800 hover:bg-dark-700 text-white font-semibold py-4 rounded-2xl transition-all flex items-center justify-center gap-2">
                <ChevronLeft className="w-5 h-5" /> Back
              </button>
            )}
            <button onClick={() => onboardingStep < 3 ? setOnboardingStep(onboardingStep + 1) : setScreen('main')}
              className="flex-1 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 rounded-2xl transition-all flex items-center justify-center gap-2">
              {onboardingStep === 0
                ? <>Let&apos;s Go <ArrowRight className="w-5 h-5 animate-bounce-x" /></>
                : onboardingStep < 3
                  ? <>Next <ChevronRight className="w-5 h-5 animate-bounce-x" /></>
                  : <>Get Started <ArrowRight className="w-5 h-5 animate-bounce-x" /></>}
            </button>
          </div>
        </div>
      )}

      {/* ===== MAIN APP (tabs) ===== */}
      {appMode === 'customer' && screen === 'main' && (
        <div className="flex-1 flex flex-col pb-20 fade-in">

          {/* SELL TAB (landing) */}
          {tab === 'sell' && (
            <div className="flex-1 flex flex-col px-6 py-6">
              {/* Top bar: logo + balance chip */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shirt className="w-6 h-6 text-primary-500" />
                  <span className="text-lg font-bold">ReUp</span>
                </div>
                <button onClick={() => { setTab('profile') }}
                  className="flex items-center gap-1.5 bg-dark-800 border border-dark-700 rounded-full pl-3 pr-3 py-1.5 hover:bg-dark-700 transition-colors">
                  <DollarSign className="w-4 h-4 text-primary-500" />
                  <span className="text-sm font-semibold">{balance.toFixed(2)}</span>
                </button>
              </div>

              {/* Center content */}
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-full max-w-sm">
                  <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold mb-2">Sell Your Clothes</h1>
                    <p className="text-dark-400 text-sm">Add items, get an instant offer, and cash out.</p>
                  </div>

                  <button onClick={() => setScreen('addItem')}
                    className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-5 px-6 rounded-2xl text-lg flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-lg shadow-primary-600/20">
                    <Plus className="w-6 h-6" />
                    Add Items to Sell
                  </button>

                  {/* Bag preview if items exist */}
                  {bag.length > 0 && (
                    <button onClick={() => setScreen('bag')}
                      className="w-full bg-dark-800 hover:bg-dark-700 border border-primary-600/30 rounded-2xl p-4 flex items-center justify-between mt-4 transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-600/20 rounded-xl flex items-center justify-center">
                          <ShoppingBag className="w-5 h-5 text-primary-500" />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-sm">{bag.length} item{bag.length !== 1 ? 's' : ''} in your bag</p>
                          <p className="text-primary-500 text-xs font-medium">${bagTotal.toFixed(2)} estimated</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-dark-400" />
                    </button>
                  )}
                </div>
              </div>

              {/* Bottom section: how it works + recent, pinned to bottom */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {[
                    { step: '1', label: 'Add items' },
                    { step: '2', label: 'Get offer' },
                    { step: '3', label: 'Get paid' },
                  ].map((s, i) => (
                    <div key={s.step} className="flex-1 flex items-center gap-2 bg-dark-800/50 rounded-xl py-2.5 px-3">
                      <span className="w-6 h-6 bg-primary-600/20 rounded-md flex items-center justify-center text-primary-500 text-xs font-bold flex-shrink-0">{s.step}</span>
                      <span className="text-xs text-dark-300">{s.label}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setTab('history')}
                  className="w-full bg-dark-800/40 rounded-xl p-3 flex items-center justify-between hover:bg-dark-800/60 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="text-dark-500 text-xs">Latest:</span>
                    <span className="text-sm">5 items picked up</span>
                  </div>
                  <span className="text-primary-500 font-semibold text-sm">+$41.25</span>
                </button>
              </div>
            </div>
          )}

          {/* BROWSE TAB */}
          {tab === 'browse' && (
            <div className="flex-1 px-6 py-6 overflow-y-auto">
              <h1 className="text-xl font-bold mb-1">Browse Thrift Items</h1>
              <p className="text-dark-400 text-sm mb-5">Available at our partner stores. Use your account credit!</p>
              <div className="grid grid-cols-2 gap-3">
                {BROWSE_ITEMS.map((item, i) => (
                  <div key={i} className="bg-dark-800 rounded-xl overflow-hidden">
                    <div className="aspect-square flex items-center justify-center" style={{ backgroundColor: item.color + '33' }}>
                      <Shirt className="w-12 h-12" style={{ color: item.color }} />
                    </div>
                    <div className="p-3">
                      <p className="font-medium text-sm leading-tight mb-1">{item.name}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-primary-500 font-bold">${item.price}</span>
                        <span className="text-dark-500 text-xs">{item.size}</span>
                      </div>
                      <p className="text-dark-500 text-xs mt-1">{item.material}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-dark-800/60 rounded-xl p-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Pop-up: Feb 15, 11am-4pm</p>
                  <p className="text-dark-400 text-xs">Northeastern Curry Student Center</p>
                  <p className="text-primary-400 text-xs mt-1">Account credit accepted!</p>
                </div>
              </div>
            </div>
          )}

          {/* HISTORY TAB */}
          {tab === 'history' && (
            <div className="flex-1 px-6 py-6 overflow-y-auto">
              <h1 className="text-xl font-bold mb-5">Order History</h1>
              <div className="space-y-3">
                {MOCK_ORDERS.map(order => (
                  <div key={order.id} className="bg-dark-800 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-dark-400 text-sm">{order.date}</span>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        order.status === 'Paid Out' ? 'bg-primary-600/20 text-primary-400' :
                        order.status === 'Picked Up' ? 'bg-blue-600/20 text-blue-400' :
                        'bg-yellow-600/20 text-yellow-400'
                      }`}>{order.status}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{order.items} item{order.items > 1 ? 's' : ''}</span>
                      <span className="text-primary-500 font-semibold">${order.value.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROFILE TAB */}
          {tab === 'profile' && !showSettings && (
            <div className="flex-1 px-6 py-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h1 className="text-xl font-bold">Profile</h1>
                <button onClick={() => setShowSettings(true)}
                  className="p-2 hover:bg-dark-800 rounded-full transition-colors text-dark-400 hover:text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>

              {/* User card */}
              <div className="bg-dark-800 rounded-xl p-4 flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-primary-600 rounded-full flex items-center justify-center text-xl font-bold">S</div>
                <div>
                  <p className="font-semibold">Sean B.</p>
                  <p className="text-dark-400 text-sm">Member since Jan 2026</p>
                </div>
              </div>

              {/* Balance + Cash Out */}
              <div className="bg-gradient-to-br from-primary-900/40 to-dark-800 border border-primary-800/30 rounded-2xl p-5 mb-4">
                <p className="text-dark-400 text-xs uppercase tracking-wider mb-1">Your Balance</p>
                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-primary-500 text-xl">$</span>
                  <span className="text-4xl font-bold text-white">{balance.toFixed(2)}</span>
                </div>
                <button onClick={() => { setCashoutDone(false); setCashoutMethod(''); setCashoutAmount(''); setScreen('cashout') }}
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
                  <Banknote className="w-4 h-4" /> Cash Out
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-dark-800/60 rounded-xl p-4">
                  <p className="text-dark-500 text-xs mb-1">Items Sold</p>
                  <p className="text-2xl font-bold">11</p>
                </div>
                <div className="bg-dark-800/60 rounded-xl p-4">
                  <p className="text-dark-500 text-xs mb-1">Total Earned</p>
                  <p className="text-2xl font-bold text-primary-500">$86.25</p>
                </div>
              </div>

              {/* Referral */}
              <div className="bg-gradient-to-br from-primary-900/40 to-dark-800 border border-primary-800/30 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Share2 className="w-5 h-5 text-primary-500" />
                  <h3 className="font-semibold">Refer a Friend</h3>
                </div>
                <p className="text-dark-400 text-sm mb-3">Share your code and earn $5 credit for every friend who sells!</p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-dark-900 rounded-lg px-3 py-2.5 font-mono text-sm text-primary-400 tracking-wider">{referralCode}</div>
                  <button onClick={handleCopy}
                    className="bg-primary-600 hover:bg-primary-500 px-4 rounded-lg transition-all flex items-center gap-1 text-sm font-medium">
                    {copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy</>}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-dark-400">Referrals earned</span>
                  <span className="text-primary-500 font-semibold">3 ($15.00)</span>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS (sub-screen of profile) */}
          {tab === 'profile' && showSettings && (
            <div className="flex-1 px-6 py-6 overflow-y-auto fade-in">
              <div className="flex items-center justify-between mb-5">
                <button onClick={() => setShowSettings(false)} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg font-semibold">Settings</h1>
                <div className="w-9" />
              </div>
              <div className="space-y-2">
                {['Payment Methods', 'Notifications', 'Help & Support', 'Terms of Service', 'Privacy Policy'].map(item => (
                  <button key={item} className="w-full bg-dark-800 hover:bg-dark-700 rounded-xl px-4 py-3.5 flex items-center justify-between transition-all text-left">
                    <span className="text-sm">{item}</span>
                    <ChevronRight className="w-4 h-4 text-dark-500" />
                  </button>
                ))}
              </div>
              <button onClick={() => { setAppMode('none'); setScreen('welcome'); setShowSettings(false) }}
                className="w-full mt-6 bg-dark-800 hover:bg-dark-700 rounded-xl px-4 py-3.5 text-red-400 text-sm font-medium transition-all">
                Sign Out
              </button>
            </div>
          )}

          {/* Bottom Nav */}
          <div className="fixed bottom-0 left-0 right-0 bg-dark-900/95 backdrop-blur border-t border-dark-800 z-40">
            <div className="max-w-lg mx-auto flex">
              {([
                { key: 'sell' as Tab, icon: Tag, label: 'Sell' },
                { key: 'browse' as Tab, icon: ShoppingBag, label: 'Browse' },
                { key: 'history' as Tab, icon: History, label: 'History' },
                { key: 'profile' as Tab, icon: User, label: 'Profile' },
              ]).map(t => (
                <button key={t.key} onClick={() => { setTab(t.key); setShowSettings(false) }}
                  className={`flex-1 flex flex-col items-center py-3 transition-colors ${tab === t.key ? 'text-primary-500' : 'text-dark-500 hover:text-dark-300'}`}>
                  <t.icon className="w-5 h-5 mb-1" />
                  <span className="text-xs">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== ADD ITEM ===== */}
      {appMode === 'customer' && screen === 'addItem' && (
        <div className="flex-1 flex flex-col px-6 py-6 fade-in overflow-y-auto">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => bag.length > 0 ? setScreen('bag') : setScreen('main')} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Add Item</h2>
            {bag.length > 0 ? (
              <button onClick={() => setScreen('bag')} className="relative p-2 hover:bg-dark-800 rounded-full transition-colors">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-600 rounded-full text-xs flex items-center justify-center font-bold">{bag.length}</span>
              </button>
            ) : <div className="w-9" />}
          </div>

          <div className="space-y-5 flex-1">
            {/* Photo */}
            <div>
              <label className="text-sm text-dark-400 mb-2 block">Photo</label>
              {photoPreview ? (
                <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden">
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  <button onClick={() => setPhotoPreview(null)} className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 rounded-full p-1.5 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setPhotoPreview('/samples/jeans.jpeg')}
                    className="relative aspect-square bg-dark-800 border-2 border-dark-600 rounded-2xl overflow-hidden hover:border-primary-500 transition-colors group">
                    <img src="/samples/jeans.jpeg" alt="Jeans" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                    <span className="absolute bottom-2 left-0 right-0 text-center text-xs font-medium bg-black/50 py-1">Use Jeans Photo</span>
                  </button>
                  <button onClick={() => setPhotoPreview('/samples/shirt.jpg')}
                    className="relative aspect-square bg-dark-800 border-2 border-dark-600 rounded-2xl overflow-hidden hover:border-primary-500 transition-colors group">
                    <img src="/samples/shirt.jpg" alt="Shirt" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                    <span className="absolute bottom-2 left-0 right-0 text-center text-xs font-medium bg-black/50 py-1">Use Shirt Photo</span>
                  </button>
                </div>
              )}
            </div>

            {/* Premium Checkbox */}
            <button onClick={() => {
                if (!isPremium) { setShowPremiumInfo(true) }
                else { setIsPremium(false); setSelectedBrand(''); setSelectedCondition('') }
              }}
              className={`w-full rounded-xl p-4 flex items-center gap-3 transition-all text-left ${isPremium ? 'bg-amber-500/15 border-2 border-amber-500/50' : 'bg-dark-800 border-2 border-transparent hover:bg-dark-700'}`}>
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${isPremium ? 'bg-amber-500 border-amber-500' : 'border-dark-500'}`}>
                {isPremium && <Check className="w-3.5 h-3.5 text-black" />}
              </div>
              <Sparkles className={`w-5 h-5 flex-shrink-0 ${isPremium ? 'text-amber-400' : 'text-dark-500'}`} />
              <div>
                <p className={`text-sm font-semibold ${isPremium ? 'text-amber-300' : ''}`}>This is a branded / premium item</p>
                <p className="text-dark-400 text-xs">Name brands in good condition are worth more</p>
              </div>
            </button>

            {/* Premium Info Modal */}
            {showPremiumInfo && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-6">
                <div className="bg-dark-900 rounded-2xl p-6 max-w-sm w-full slide-up">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-6 h-6 text-amber-400" />
                    <h3 className="text-lg font-bold">Premium Pricing</h3>
                  </div>
                  <p className="text-dark-300 text-sm mb-4">
                    Name-brand items in good condition are worth significantly more than standard pricing by weight alone.
                  </p>
                  <div className="bg-dark-800 rounded-xl p-4 mb-4 space-y-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-400">Patagonia jacket, Like New</span>
                      <span className="text-amber-400 font-semibold">~$35</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-400">Levi&apos;s jeans, Good</span>
                      <span className="text-amber-400 font-semibold">~$18</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-400">Generic cotton tee (by weight)</span>
                      <span className="text-dark-500 font-semibold">~$1</span>
                    </div>
                  </div>
                  <p className="text-dark-500 text-xs mb-5">Select your brand and condition on the next step, and we&apos;ll give you an instant offer.</p>
                  <button onClick={() => { setIsPremium(true); setShowPremiumInfo(false) }}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-black font-semibold py-3.5 rounded-xl transition-all">
                    Got It
                  </button>
                </div>
              </div>
            )}

            {/* Brand & Condition (premium only) */}
            {isPremium && (
              <div className="space-y-4 fade-in">
                <div>
                  <label className="text-sm text-dark-400 mb-2 block">Brand</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.keys(BRAND_VALUES).map(brand => (
                      <button key={brand} onClick={() => setSelectedBrand(brand)}
                        className={`py-2.5 px-2 rounded-xl text-xs font-medium transition-all ${selectedBrand === brand ? 'bg-amber-500 text-black' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                        {brand}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-dark-400 mb-2 block">Condition</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.keys(CONDITION_MULTIPLIERS).map(cond => (
                      <button key={cond} onClick={() => setSelectedCondition(cond)}
                        className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${selectedCondition === cond ? 'bg-amber-500 text-black' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                        {cond}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Weight */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-dark-400">Estimated Weight</label>
                <div className="flex bg-dark-800 rounded-full p-1">
                  {(['lbs', 'kg'] as const).map(u => (
                    <button key={u} onClick={() => setUnit(u)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${unit === u ? 'bg-primary-600 text-white' : 'text-dark-400'}`}>{u}</button>
                  ))}
                </div>
              </div>
              <div className="bg-dark-800 rounded-2xl p-4">
                <div className="text-center mb-3">
                  <span className="text-3xl font-bold text-primary-500">{weight.toFixed(1)}</span>
                  <span className="text-dark-400 ml-1">{unit}</span>
                </div>
                <input type="range" min="0" max={unit === 'lbs' ? '5' : '2.27'} step="0.1" value={weight}
                  onChange={(e) => setWeight(parseFloat(e.target.value))} className="w-full" />
                <div className="flex justify-between text-xs text-dark-500 mt-1">
                  <span>0 {unit}</span><span>{unit === 'lbs' ? '5' : '2.27'} {unit}</span>
                </div>
              </div>
            </div>

            {/* Material */}
            <div>
              <label className="text-sm text-dark-400 mb-2 block">Material Type</label>
              <div className="grid grid-cols-3 gap-2">
                {['Denim', 'Leather'].map(mat => (
                  <button key={mat} onClick={() => { setMaterial(mat); setCustomMaterial('') }}
                    className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${material === mat ? 'bg-primary-600 text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                    {mat}
                  </button>
                ))}
                <button onClick={() => setShowMoreMaterials(!showMoreMaterials)}
                  className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${showMoreMaterials || (!['Denim','Leather'].includes(material) && material) ? 'bg-primary-600/30 text-primary-400 border border-primary-600' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                  More...
                </button>
              </div>
              {showMoreMaterials && (
                <div className="mt-2 grid grid-cols-3 gap-2 fade-in">
                  {['Cotton', 'Wool', 'Silk', 'Polyester', 'Linen', 'Cashmere'].map(mat => (
                    <button key={mat} onClick={() => { setMaterial(mat); setCustomMaterial('') }}
                      className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${material === mat ? 'bg-primary-600 text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                      {mat}
                    </button>
                  ))}
                  <button onClick={() => setMaterial('Other')}
                    className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${material === 'Other' ? 'bg-primary-600 text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                    Other
                  </button>
                </div>
              )}
              {material === 'Other' && (
                <input type="text" placeholder="Enter material type..." value={customMaterial} onChange={e => setCustomMaterial(e.target.value)}
                  className="mt-2 w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-3 text-white placeholder:text-dark-500 focus:outline-none focus:border-primary-500" />
              )}
            </div>

            {/* Value preview */}
            {material && weight > 0 && (isPremium ? (selectedBrand && selectedCondition) : true) && (
              <div className={`rounded-2xl p-5 text-center fade-in ${isPremium
                ? 'bg-gradient-to-br from-amber-900/40 to-dark-800 border border-amber-600/40'
                : 'bg-gradient-to-br from-primary-900/50 to-dark-800 border border-primary-700/50'}`}>
                {isPremium && <p className="text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">Premium Item</p>}
                <p className={`text-xs uppercase tracking-wider mb-1 ${isPremium ? 'text-amber-400/70' : 'text-primary-400'}`}>
                  {isPremium ? `${selectedBrand} · ${selectedCondition}` : 'This Item\u2019s Value'}
                </p>
                <div className="flex items-center justify-center">
                  <DollarSign className={`w-7 h-7 ${isPremium ? 'text-amber-400' : 'text-primary-500'}`} />
                  <span className="text-4xl font-bold">{currentItemValue.toFixed(2)}</span>
                </div>
                {isPremium && (
                  <p className="text-dark-400 text-xs mt-1">Brand: ${premiumValue.toFixed(2)} + Material: ${baseItemValue.toFixed(2)}</p>
                )}
                <p className={`text-xs mt-1 ${isPremium ? 'text-amber-400/50' : 'text-primary-400/60'}`}>
                  Guaranteed min: ${(currentItemValue * 0.7).toFixed(2)}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4">
            <button onClick={addItemToBag} disabled={!material || weight <= 0 || (isPremium && (!selectedBrand || !selectedCondition))}
              className={`w-full font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all disabled:bg-dark-700 disabled:text-dark-500 ${
                isPremium ? 'bg-amber-500 hover:bg-amber-400 text-black' : 'bg-primary-600 hover:bg-primary-500 text-white'
              }`}>
              <Plus className="w-5 h-5" /> Add to Bag
            </button>
          </div>
        </div>
      )}

      {/* ===== BAG ===== */}
      {appMode === 'customer' && screen === 'bag' && (
        <div className="flex-1 flex flex-col px-6 py-6 fade-in">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => setScreen('main')} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Your Bag ({bag.length})</h2>
            <div className="w-9" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {bag.map(item => (
              <div key={item.id} className={`rounded-xl p-4 flex items-center justify-between ${item.isPremium ? 'bg-amber-500/10 border border-amber-600/30' : 'bg-dark-800'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-dark-700 rounded-lg flex items-center justify-center overflow-hidden">
                    {item.photoPreview ? <img src={item.photoPreview} alt="" className="w-full h-full object-cover rounded-lg" /> : <Shirt className="w-6 h-6 text-dark-400" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="font-medium text-sm">{item.material}</p>
                      {item.isPremium && <span className="text-[10px] font-bold bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">PREMIUM</span>}
                    </div>
                    <p className="text-dark-400 text-xs">{item.brand ? `${item.brand} · ${item.condition}` : `${item.weight.toFixed(1)} ${item.unit}`}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-semibold ${item.isPremium ? 'text-amber-400' : 'text-primary-500'}`}>${item.value.toFixed(2)}</span>
                  <button onClick={() => removeFromBag(item.id)} className="p-1.5 hover:bg-dark-700 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4 text-dark-500 hover:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Running Total */}
          <div className="bg-gradient-to-br from-primary-900/40 to-dark-800 border border-primary-800/30 rounded-2xl p-5 mt-4 mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-dark-400 text-sm">Running Total</span>
              <div className="flex items-center">
                <DollarSign className="w-5 h-5 text-primary-500" />
                <span className="text-3xl font-bold">{bagTotal.toFixed(2)}</span>
              </div>
            </div>
            <p className="text-primary-400/60 text-xs text-right">Credit value: ${bagTotalCredit.toFixed(2)} (+10%)</p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setScreen('addItem')}
              className="flex-1 bg-dark-800 hover:bg-dark-700 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
              <Plus className="w-5 h-5" /> Add More
            </button>
            <button onClick={() => setScreen('deliveryChoice')} disabled={bag.length === 0}
              className="flex-1 bg-primary-600 hover:bg-primary-500 disabled:bg-dark-700 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
              Continue <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ===== DELIVERY CHOICE ===== */}
      {appMode === 'customer' && screen === 'deliveryChoice' && (
        <div className="flex-1 flex flex-col px-6 py-6 fade-in">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => setScreen('bag')} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">How Should We Get It?</h2>
            <div className="w-9" />
          </div>

          {/* Payout method */}
          <div className="mb-5">
            <p className="text-xs text-dark-400 uppercase tracking-wider mb-2">Payout Method</p>
            <div className="bg-dark-800 rounded-xl p-1 grid grid-cols-2 gap-1">
              <button onClick={() => setPayoutMethod('cash')}
                className={`py-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${payoutMethod === 'cash' ? 'bg-primary-600 text-white' : 'text-dark-400 hover:text-white'}`}>
                <Banknote className="w-4 h-4" /> Cash
              </button>
              <button onClick={() => setPayoutMethod('credit')}
                className={`py-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${payoutMethod === 'credit' ? 'bg-primary-600 text-white' : 'text-dark-400 hover:text-white'}`}>
                <CreditCard className="w-4 h-4" /> Credit +10%
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-dark-400">You&apos;ll receive:</span>
              <span className="text-primary-500 font-bold text-lg">${payoutMethod === 'credit' ? bagTotalCredit.toFixed(2) : bagTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            {/* Pickup option */}
            <button onClick={() => setScreen('schedule')}
              className="w-full bg-dark-800 hover:bg-dark-700 border border-dark-600 rounded-2xl p-5 text-left transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-600/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-primary-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Schedule a Pickup</p>
                  <p className="text-dark-400 text-sm">We come to you. Pick a day &amp; time.</p>
                  <p className="text-sm mt-2">
                    {qualifiesForFreePickup
                      ? <span className="text-primary-500 font-medium">FREE pickup (order over $40!)</span>
                      : <span className="text-dark-300">$10.00 fee</span>}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-dark-500 mt-1" />
              </div>
            </button>

            {/* Drop-off option */}
            <button onClick={() => setScreen('dropoff')}
              className="w-full bg-dark-800 hover:bg-dark-700 border border-dark-600 rounded-2xl p-5 text-left transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-600/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-primary-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Drop Off</p>
                  <p className="text-dark-400 text-sm">Bring it to a collection bin near you.</p>
                  <p className="text-primary-500 text-sm font-medium mt-2">Always free!</p>
                </div>
                <ChevronRight className="w-5 h-5 text-dark-500 mt-1" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ===== SCHEDULE PICKUP ===== */}
      {appMode === 'customer' && screen === 'schedule' && (
        <div className="flex-1 flex flex-col px-6 py-6 fade-in">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => setScreen('deliveryChoice')} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Schedule Pickup</h2>
            <div className="w-9" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-5">
            {/* Day */}
            <div>
              <div className="flex items-center gap-2 mb-2"><Calendar className="w-4 h-4 text-primary-500" /><label className="text-sm text-dark-400">Select Day</label></div>
              <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6">
                {getNextDays().map(day => (
                  <button key={day.value} onClick={() => setSelectedDate(day.value)}
                    className={`flex-shrink-0 py-3 px-4 rounded-xl text-sm font-medium transition-all ${selectedDate === day.value ? 'bg-primary-600 text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time */}
            <div>
              <div className="flex items-center gap-2 mb-2"><Clock className="w-4 h-4 text-primary-500" /><label className="text-sm text-dark-400">Select Time</label></div>
              <div className="grid grid-cols-1 gap-2">
                {timeSlots.map(time => (
                  <button key={time} onClick={() => setSelectedTime(time)}
                    className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${selectedTime === time ? 'bg-primary-600 text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Address */}
            <div>
              <div className="flex items-center gap-2 mb-2"><MapPin className="w-4 h-4 text-primary-500" /><label className="text-sm text-dark-400">Pickup Address</label></div>
              <input type="text" placeholder="Enter your address..." value={address} onChange={e => setAddress(e.target.value)}
                className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-3.5 text-white placeholder:text-dark-500 focus:outline-none focus:border-primary-500" />
            </div>

            {!qualifiesForFreePickup && (
              <div className="flex items-start gap-2 bg-dark-800/60 rounded-xl p-3">
                <Info className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
                <p className="text-dark-400 text-xs">$10 pickup fee applies. Drop off at Ruggles for free!</p>
              </div>
            )}
          </div>

          <div className="pt-4">
            <button onClick={() => setScreen('confirmation')} disabled={!selectedDate || !selectedTime || !address}
              className="w-full bg-primary-600 hover:bg-primary-500 disabled:bg-dark-700 disabled:text-dark-500 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
              <Check className="w-5 h-5" /> Confirm Pickup
            </button>
          </div>
        </div>
      )}

      {/* ===== DROP-OFF ===== */}
      {appMode === 'customer' && screen === 'dropoff' && (
        <div className="flex-1 flex flex-col px-6 py-6 fade-in">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => setScreen('deliveryChoice')} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Drop-off Locations</h2>
            <div className="w-9" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {DROP_OFF_LOCATIONS.map((loc, i) => (
              <button key={i} onClick={() => setSelectedDropoff(loc.name)}
                className={`w-full rounded-xl p-4 text-left transition-all ${selectedDropoff === loc.name ? 'bg-primary-600/20 border-2 border-primary-600' : 'bg-dark-800 border-2 border-transparent hover:bg-dark-700'}`}>
                <div className="flex items-start gap-3">
                  <MapPin className={`w-5 h-5 flex-shrink-0 mt-0.5 ${selectedDropoff === loc.name ? 'text-primary-500' : 'text-dark-500'}`} />
                  <div>
                    <p className="font-medium text-sm">{loc.name}</p>
                    <p className="text-dark-400 text-xs mt-0.5">{loc.address}</p>
                    <p className="text-dark-500 text-xs mt-0.5">{loc.hours}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-4">
            <button onClick={() => setScreen('confirmation')} disabled={!selectedDropoff}
              className="w-full bg-primary-600 hover:bg-primary-500 disabled:bg-dark-700 disabled:text-dark-500 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
              <Check className="w-5 h-5" /> Confirm Drop-off
            </button>
          </div>
        </div>
      )}

      {/* ===== CONFIRMATION ===== */}
      {appMode === 'customer' && screen === 'confirmation' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 fade-in">
          <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center mb-6">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-center">
            {selectedDropoff ? 'Drop-off Confirmed!' : 'Pickup Scheduled!'}
          </h2>
          <p className="text-dark-400 text-center mb-6 text-sm">
            {selectedDropoff
              ? `Drop off your ${bag.length} item${bag.length !== 1 ? 's' : ''} at ${selectedDropoff}`
              : `We'll see you on ${selectedDate ? new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''} at ${selectedTime}`}
          </p>

          <div className="w-full max-w-sm bg-dark-800/50 border border-dark-700 rounded-2xl p-4 space-y-3 mb-6">
            {!selectedDropoff && address && (
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                <span className="text-dark-300 text-sm">{address}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-dark-700">
              <span className="text-dark-400 text-sm">Items</span>
              <span className="font-medium">{bag.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-dark-400 text-sm">Earnings ({payoutMethod === 'credit' ? 'Credit' : 'Cash'})</span>
              <span className="text-primary-500 font-semibold">+${payoutMethod === 'credit' ? bagTotalCredit.toFixed(2) : bagTotal.toFixed(2)}</span>
            </div>
            {!selectedDropoff && (
              <div className="flex items-center justify-between">
                <span className="text-dark-400 text-sm">Pickup Fee</span>
                <span className={`text-sm font-medium ${qualifiesForFreePickup ? 'text-primary-500' : 'text-white'}`}>
                  {qualifiesForFreePickup ? 'FREE' : '-$10.00'}
                </span>
              </div>
            )}
          </div>

          <button onClick={resetSellFlow}
            className="w-full max-w-sm bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 rounded-2xl transition-all">
            Back to Home
          </button>
        </div>
      )}

      {/* ===== CASH OUT ===== */}
      {appMode === 'customer' && screen === 'cashout' && (
        <div className="flex-1 flex flex-col px-6 py-6 fade-in">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => setScreen('main')} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Cash Out</h2>
            <div className="w-9" />
          </div>

          {!cashoutDone ? (
            <div className="flex-1 space-y-5">
              <div className="text-center bg-dark-800 rounded-2xl p-5">
                <p className="text-dark-400 text-xs uppercase tracking-wider mb-1">Available Balance</p>
                <p className="text-3xl font-bold text-primary-500">${balance.toFixed(2)}</p>
              </div>

              <div>
                <label className="text-sm text-dark-400 mb-2 block">Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 text-lg">$</span>
                  <input type="number" placeholder="0.00" value={cashoutAmount} onChange={e => setCashoutAmount(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-600 rounded-xl pl-8 pr-4 py-3.5 text-white text-lg placeholder:text-dark-500 focus:outline-none focus:border-primary-500" />
                </div>
                <button onClick={() => setCashoutAmount(balance.toFixed(2))} className="text-primary-500 text-sm mt-2 hover:underline">Withdraw all</button>
              </div>

              <div>
                <label className="text-sm text-dark-400 mb-2 block">Withdraw To</label>
                <div className="space-y-2">
                  {[
                    { key: 'venmo', label: 'Venmo', sub: '@sean-b' },
                    { key: 'paypal', label: 'PayPal', sub: 'sean@email.com' },
                    { key: 'bank', label: 'Bank Account', sub: '••••4521' },
                  ].map(m => (
                    <button key={m.key} onClick={() => setCashoutMethod(m.key)}
                      className={`w-full rounded-xl p-4 text-left transition-all flex items-center justify-between ${cashoutMethod === m.key ? 'bg-primary-600/20 border-2 border-primary-600' : 'bg-dark-800 border-2 border-transparent hover:bg-dark-700'}`}>
                      <div>
                        <p className="font-medium text-sm">{m.label}</p>
                        <p className="text-dark-400 text-xs">{m.sub}</p>
                      </div>
                      {cashoutMethod === m.key && <Check className="w-5 h-5 text-primary-500" />}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={() => setCashoutDone(true)} disabled={!cashoutMethod || !cashoutAmount}
                className="w-full bg-primary-600 hover:bg-primary-500 disabled:bg-dark-700 disabled:text-dark-500 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all mt-auto">
                <Banknote className="w-5 h-5" /> Withdraw ${cashoutAmount || '0.00'}
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center mb-6">
                <Check className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Withdrawal Sent!</h2>
              <p className="text-dark-400 mb-1">${cashoutAmount} → {cashoutMethod === 'venmo' ? 'Venmo' : cashoutMethod === 'paypal' ? 'PayPal' : 'Bank Account'}</p>
              <p className="text-dark-500 text-sm mb-8">Expect funds within 1-3 business days.</p>
              <button onClick={() => setScreen('main')}
                className="w-full max-w-sm bg-dark-800 hover:bg-dark-700 text-white font-semibold py-4 rounded-2xl transition-all">
                Back to Home
              </button>
            </div>
          )}
        </div>
      )}
      {/* ===== DRIVER: MAIN (tabs) ===== */}
      {appMode === 'driver' && driverScreen === 'driverMain' && (
        <div className="flex-1 flex flex-col pb-20 fade-in">

          {/* PICKUPS TAB */}
          {driverTab === 'pickups' && !driverShowSettings && (
            <div className="flex-1 flex flex-col px-6 py-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Truck className="w-6 h-6 text-primary-500" />
                  <span className="text-lg font-bold">ReUp <span className="text-dark-400 font-normal text-sm">Driver</span></span>
                </div>
                <div className="flex items-center gap-1.5 bg-dark-800 border border-dark-700 rounded-full pl-3 pr-3 py-1.5">
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                  <span className="text-sm font-semibold text-primary-400">Online</span>
                </div>
              </div>

              {/* Today summary strip */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                <div className="bg-dark-800/60 rounded-xl p-3 text-center">
                  <p className="text-dark-500 text-[10px] uppercase tracking-wider">Today</p>
                  <p className="text-lg font-bold text-primary-500">${driverTodayEarnings.toFixed(2)}</p>
                </div>
                <div className="bg-dark-800/60 rounded-xl p-3 text-center">
                  <p className="text-dark-500 text-[10px] uppercase tracking-wider">Completed</p>
                  <p className="text-lg font-bold">{driverTodayCompleted}</p>
                </div>
                <div className="bg-dark-800/60 rounded-xl p-3 text-center">
                  <p className="text-dark-500 text-[10px] uppercase tracking-wider">Available</p>
                  <p className="text-lg font-bold text-yellow-400">{driverPickups.filter(p => p.status === 'available').length}</p>
                </div>
              </div>

              {/* Accepted pickups first */}
              {driverPickups.filter(p => p.status === 'accepted').length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-primary-400 uppercase tracking-wider font-bold mb-2">Your Active Pickups</p>
                  <div className="space-y-3">
                    {driverPickups.filter(p => p.status === 'accepted').map(pickup => (
                      <button key={pickup.id} onClick={() => { setSelectedPickup(pickup); setDriverScreen('driverPickupDetail') }}
                        className="w-full bg-primary-600/15 border border-primary-600/40 rounded-2xl p-4 text-left transition-all hover:bg-primary-600/20">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-9 h-9 bg-primary-600/30 rounded-xl flex items-center justify-center">
                              <Package className="w-4 h-4 text-primary-400" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{pickup.customer}</p>
                              <p className="text-dark-400 text-xs">{pickup.time}</p>
                            </div>
                          </div>
                          <span className="text-primary-500 font-bold">${pickup.payout.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-dark-300">
                          <MapPin className="w-3 h-3 text-dark-500" />
                          <span className="truncate">{pickup.address}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-dark-500">{pickup.items} item{pickup.items > 1 ? 's' : ''} · {pickup.distance}</span>
                          <span className="text-xs text-primary-400 font-medium flex items-center gap-1">
                            View Details <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Available pickups */}
              <div>
                <p className="text-xs text-dark-400 uppercase tracking-wider font-bold mb-2">Available Pickups</p>
                <div className="space-y-3">
                  {driverPickups.filter(p => p.status === 'available').map(pickup => (
                    <div key={pickup.id} className="bg-dark-800 rounded-2xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 bg-dark-700 rounded-xl flex items-center justify-center">
                            <Package className="w-4 h-4 text-dark-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{pickup.customer}</p>
                            <p className="text-dark-400 text-xs">{pickup.time}</p>
                          </div>
                        </div>
                        <span className="text-primary-500 font-bold">${pickup.payout.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-dark-400 mb-3">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{pickup.address}</span>
                        <span className="text-dark-600">·</span>
                        <span>{pickup.distance}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setSelectedPickup(pickup); setDriverScreen('driverPickupDetail') }}
                          className="flex-1 bg-dark-700 hover:bg-dark-600 text-sm font-medium py-2.5 rounded-xl transition-all">
                          Details
                        </button>
                        <button onClick={() => acceptPickup(pickup.id)}
                          className="flex-1 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold py-2.5 rounded-xl transition-all">
                          Accept
                        </button>
                      </div>
                    </div>
                  ))}
                  {driverPickups.filter(p => p.status === 'available').length === 0 && (
                    <div className="bg-dark-800/40 rounded-2xl p-8 text-center">
                      <Package className="w-10 h-10 text-dark-600 mx-auto mb-3" />
                      <p className="text-dark-400 text-sm">No available pickups right now</p>
                      <p className="text-dark-600 text-xs mt-1">New pickups appear as customers schedule them</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* EARNINGS TAB */}
          {driverTab === 'earnings' && !driverShowSettings && (
            <div className="flex-1 px-6 py-6 overflow-y-auto">
              <h1 className="text-xl font-bold mb-5">Earnings</h1>

              {/* Big balance card */}
              <div className="bg-gradient-to-br from-primary-900/40 to-dark-800 border border-primary-800/30 rounded-2xl p-5 mb-5">
                <p className="text-dark-400 text-xs uppercase tracking-wider mb-1">Total Balance</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-primary-500 text-xl">$</span>
                  <span className="text-4xl font-bold">{driverBalance.toFixed(2)}</span>
                </div>
                <p className="text-dark-500 text-xs">Available for instant cashout</p>
              </div>

              {/* This week stats */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-dark-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-primary-500" />
                    <p className="text-dark-500 text-xs">This Week</p>
                  </div>
                  <p className="text-2xl font-bold text-primary-500">${driverWeekEarnings.toFixed(2)}</p>
                </div>
                <div className="bg-dark-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-4 h-4 text-primary-500" />
                    <p className="text-dark-500 text-xs">Pickups</p>
                  </div>
                  <p className="text-2xl font-bold">{driverWeekPickups}</p>
                </div>
              </div>

              <p className="text-xs text-dark-400 uppercase tracking-wider font-bold mb-3">Recent Days</p>
              <div className="space-y-2">
                {DRIVER_COMPLETED.map((day, i) => (
                  <div key={i} className="bg-dark-800 rounded-xl px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{day.date}</p>
                      <p className="text-dark-500 text-xs">{day.pickups} pickup{day.pickups > 1 ? 's' : ''}</p>
                    </div>
                    <span className="text-primary-500 font-semibold">${day.earned.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACCOUNT TAB */}
          {driverTab === 'account' && !driverShowSettings && (
            <div className="flex-1 px-6 py-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h1 className="text-xl font-bold">Account</h1>
                <button onClick={() => setDriverShowSettings(true)}
                  className="p-2 hover:bg-dark-800 rounded-full transition-colors text-dark-400 hover:text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>

              {/* Driver card */}
              <div className="bg-dark-800 rounded-xl p-4 flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-primary-600 rounded-full flex items-center justify-center text-xl font-bold">D</div>
                <div>
                  <p className="font-semibold">Demo Driver</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-dark-300">4.9</span>
                    </div>
                    <span className="text-dark-600">·</span>
                    <span className="text-sm text-dark-400">127 pickups</span>
                  </div>
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                <div className="bg-dark-800/60 rounded-xl p-3 text-center">
                  <p className="text-dark-500 text-[10px] uppercase">Rating</p>
                  <p className="text-lg font-bold text-yellow-400">4.9</p>
                </div>
                <div className="bg-dark-800/60 rounded-xl p-3 text-center">
                  <p className="text-dark-500 text-[10px] uppercase">Lifetime</p>
                  <p className="text-lg font-bold text-primary-500">$1,847</p>
                </div>
                <div className="bg-dark-800/60 rounded-xl p-3 text-center">
                  <p className="text-dark-500 text-[10px] uppercase">Pickups</p>
                  <p className="text-lg font-bold">127</p>
                </div>
              </div>

              {/* Payout methods */}
              <p className="text-xs text-dark-400 uppercase tracking-wider font-bold mb-2">Payout Method</p>
              <div className="bg-dark-800 rounded-xl p-4 flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Banknote className="w-5 h-5 text-primary-500" />
                  <div>
                    <p className="text-sm font-medium">Direct Deposit</p>
                    <p className="text-dark-500 text-xs">••••4521 · Weekly on Fridays</p>
                  </div>
                </div>
                <Check className="w-4 h-4 text-primary-500" />
              </div>

              {/* Vehicle */}
              <p className="text-xs text-dark-400 uppercase tracking-wider font-bold mb-2">Vehicle</p>
              <div className="bg-dark-800 rounded-xl p-4 flex items-center gap-3">
                <Truck className="w-5 h-5 text-dark-400" />
                <div>
                  <p className="text-sm font-medium">2022 Honda Civic</p>
                  <p className="text-dark-500 text-xs">License: ABC-1234</p>
                </div>
              </div>
            </div>
          )}

          {/* DRIVER SETTINGS */}
          {driverShowSettings && (
            <div className="flex-1 px-6 py-6 overflow-y-auto fade-in">
              <div className="flex items-center justify-between mb-5">
                <button onClick={() => setDriverShowSettings(false)} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg font-semibold">Settings</h1>
                <div className="w-9" />
              </div>
              <div className="space-y-2">
                {['Payout Settings', 'Vehicle Info', 'Notifications', 'Help & Support', 'Terms of Service'].map(item => (
                  <button key={item} className="w-full bg-dark-800 hover:bg-dark-700 rounded-xl px-4 py-3.5 flex items-center justify-between transition-all text-left">
                    <span className="text-sm">{item}</span>
                    <ChevronRight className="w-4 h-4 text-dark-500" />
                  </button>
                ))}
              </div>
              <button onClick={() => { setAppMode('none'); setDriverShowSettings(false) }}
                className="w-full mt-6 bg-dark-800 hover:bg-dark-700 rounded-xl px-4 py-3.5 text-red-400 text-sm font-medium transition-all">
                Sign Out
              </button>
            </div>
          )}

          {/* Driver Bottom Nav */}
          <div className="fixed bottom-0 left-0 right-0 bg-dark-900/95 backdrop-blur border-t border-dark-800 z-40">
            <div className="max-w-lg mx-auto flex">
              {([
                { key: 'pickups' as DriverTab, icon: Package, label: 'Pickups' },
                { key: 'earnings' as DriverTab, icon: CircleDollarSign, label: 'Earnings' },
                { key: 'account' as DriverTab, icon: User, label: 'Account' },
              ]).map(t => (
                <button key={t.key} onClick={() => { setDriverTab(t.key); setDriverShowSettings(false) }}
                  className={`flex-1 flex flex-col items-center py-3 transition-colors ${driverTab === t.key ? 'text-primary-500' : 'text-dark-500 hover:text-dark-300'}`}>
                  <t.icon className="w-5 h-5 mb-1" />
                  <span className="text-xs">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== DRIVER: PICKUP DETAIL ===== */}
      {appMode === 'driver' && driverScreen === 'driverPickupDetail' && selectedPickup && (
        <div className="flex-1 flex flex-col px-6 py-6 fade-in">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => setDriverScreen('driverMain')} className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Pickup Details</h2>
            <div className="w-9" />
          </div>

          {/* Status badge */}
          <div className="flex justify-center mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              selectedPickup.status === 'accepted' ? 'bg-primary-600/20 text-primary-400' : 'bg-yellow-600/20 text-yellow-400'
            }`}>
              {selectedPickup.status === 'accepted' ? 'Accepted' : 'Available'}
            </span>
          </div>

          {/* Customer + payout */}
          <div className="bg-dark-800 rounded-2xl p-5 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-dark-700 rounded-full flex items-center justify-center text-lg font-bold">
                  {selectedPickup.customer.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold">{selectedPickup.customer}</p>
                  <p className="text-dark-400 text-xs">{selectedPickup.items} item{selectedPickup.items > 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-primary-500 text-2xl font-bold">${selectedPickup.payout.toFixed(2)}</p>
                <p className="text-dark-500 text-xs">Payout</p>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-dark-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm">{selectedPickup.address}</p>
                  <p className="text-dark-500 text-xs">{selectedPickup.distance} away</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-primary-500 flex-shrink-0" />
                <p className="text-sm">{selectedPickup.time}</p>
              </div>
            </div>
          </div>

          {/* Items list */}
          <div className="mb-4">
            <p className="text-xs text-dark-400 uppercase tracking-wider font-bold mb-2">Items to Pick Up</p>
            <div className="bg-dark-800 rounded-xl divide-y divide-dark-700">
              {selectedPickup.itemList.map((item, i) => (
                <div key={i} className="px-4 py-3 flex items-center gap-3">
                  <Shirt className="w-4 h-4 text-dark-500" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reminder */}
          <div className="bg-dark-800/60 rounded-xl p-3 flex items-start gap-2 mb-4">
            <AlertCircle className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
            <p className="text-dark-400 text-xs">Verify items match the listing before marking as picked up. Check weight and material type.</p>
          </div>

          {/* Action buttons */}
          <div className="mt-auto space-y-3">
            {selectedPickup.status === 'available' && (
              <button onClick={() => {
                  acceptPickup(selectedPickup.id)
                  setSelectedPickup({ ...selectedPickup, status: 'accepted' })
                }}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
                <Check className="w-5 h-5" /> Accept Pickup
              </button>
            )}
            {selectedPickup.status === 'accepted' && (
              <>
                <button onClick={() => {}}
                  className="w-full bg-dark-800 hover:bg-dark-700 border border-dark-600 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
                  <Navigation className="w-5 h-5 text-primary-500" /> Start Navigation
                </button>
                <button onClick={() => {
                    const pickup = driverPickups.find(p => p.id === selectedPickup.id)
                    if (pickup) {
                      markPickedUp(selectedPickup.id)
                      setSelectedPickup({ ...selectedPickup, status: 'picked_up' })
                    }
                  }}
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
                  <Package className="w-5 h-5" /> Mark as Picked Up
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ===== DRIVER: PICKUP COMPLETE ===== */}
      {appMode === 'driver' && driverScreen === 'driverPickupComplete' && selectedPickup && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 fade-in">
          <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center mb-6">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-center">Pickup Complete!</h2>
          <p className="text-dark-400 text-center mb-2 text-sm">
            Picked up {selectedPickup.items} item{selectedPickup.items > 1 ? 's' : ''} from {selectedPickup.customer}
          </p>
          <p className="text-primary-500 text-2xl font-bold mb-6">+${selectedPickup.payout.toFixed(2)}</p>

          <div className="w-full max-w-sm bg-dark-800/50 border border-dark-700 rounded-2xl p-4 space-y-3 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-dark-400 text-sm">Deliver to</span>
              <span className="font-medium text-sm">Ruggles Station Hub</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-dark-400 text-sm">Drop-off deadline</span>
              <span className="font-medium text-sm">End of shift</span>
            </div>
          </div>

          <button onClick={() => { setDriverScreen('driverMain'); setSelectedPickup(null) }}
            className="w-full max-w-sm bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 rounded-2xl transition-all">
            Back to Pickups
          </button>
        </div>
      )}

    </main>
  )
}
