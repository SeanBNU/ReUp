'use client'

import { useState, useRef } from 'react'
import { 
  DollarSign, 
  Shirt, 
  Camera, 
  Scale, 
  ChevronRight,
  X,
  Check,
  MapPin,
  Clock,
  Calendar,
  Upload,
  Sparkles,
  CreditCard,
  Banknote,
  Info
} from 'lucide-react'

// Material coefficients for pricing
const MATERIAL_COEFFICIENTS: Record<string, number> = {
  'Denim': 3.0,
  'Leather': 4.5,
  'Cotton': 0.75,
  'Wool': 2.5,
  'Silk': 3.5,
  'Polyester': 0.5,
  'Linen': 1.5,
  'Cashmere': 5.0,
  'Other': 1.0,
}

type Step = 'home' | 'selectType' | 'getPaid' | 'schedule' | 'confirmation'

export default function Home() {
  const [step, setStep] = useState<Step>('home')
  const [payForPickup, setPayForPickup] = useState(true)
  const [weight, setWeight] = useState(1)
  const [unit, setUnit] = useState<'lbs' | 'kg'>('lbs')
  const [material, setMaterial] = useState('')
  const [showMoreMaterials, setShowMoreMaterials] = useState(false)
  const [customMaterial, setCustomMaterial] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [address, setAddress] = useState('')
  const [payoutMethod, setPayoutMethod] = useState<'cash' | 'credit'>('cash')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Mock balance
  const balance = 47.50

  // Convert weight to lbs for calculation
  const weightInLbs = unit === 'kg' ? weight * 2.205 : weight
  
  // Calculate value
  const materialCoef = MATERIAL_COEFFICIENTS[material] || MATERIAL_COEFFICIENTS[customMaterial ? 'Other' : ''] || 0
  const estimatedValue = materialCoef * weightInLbs
  const guaranteedMinimum = estimatedValue * 0.7
  const creditValue = estimatedValue * 1.1

  // Pickup fee logic: free if estimated payout > $40, otherwise $10
  const qualifiesForFreePickup = estimatedValue > 40
  const pickupFee = qualifiesForFreePickup ? 0 : 10
  const finalPayout = payoutMethod === 'credit' ? creditValue : estimatedValue

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleContinueFromType = () => {
    if (payForPickup) {
      setStep('schedule')
    } else {
      setStep('getPaid')
    }
  }

  const handleAcceptValue = () => {
    setStep('schedule')
  }

  const handleScheduleConfirm = () => {
    setStep('confirmation')
  }

  const resetFlow = () => {
    setStep('home')
    setPayForPickup(true)
    setWeight(1)
    setUnit('lbs')
    setMaterial('')
    setShowMoreMaterials(false)
    setCustomMaterial('')
    setPhotoPreview(null)
    setSelectedDate('')
    setSelectedTime('')
    setAddress('')
    setPayoutMethod('cash')
  }

  // Generate next 7 days
  const getNextDays = () => {
    const days = []
    const today = new Date()
    for (let i = 1; i <= 7; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      days.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      })
    }
    return days
  }

  const timeSlots = [
    '9:00 AM - 11:00 AM',
    '11:00 AM - 1:00 PM',
    '1:00 PM - 3:00 PM',
    '3:00 PM - 5:00 PM',
    '5:00 PM - 7:00 PM',
  ]

  return (
    <main className="min-h-screen flex flex-col">
      {/* Home Screen */}
      {step === 'home' && (
        <div className="flex-1 flex flex-col px-6 py-8 fade-in">
          {/* Header */}
          <div className="text-center mb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shirt className="w-8 h-8 text-primary-500" />
              <h1 className="text-2xl font-bold">ReUp</h1>
            </div>
            <p className="text-dark-400 text-sm">Turn clothes into cash</p>
          </div>

          {/* Balance Card */}
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full max-w-sm">
              <div className="bg-dark-800/50 backdrop-blur border border-dark-700 rounded-3xl p-8 text-center">
                <p className="text-dark-400 text-sm uppercase tracking-wider mb-2">Your Balance</p>
                <div className="flex items-center justify-center gap-1">
                  <DollarSign className="w-10 h-10 text-primary-500" />
                  <span className="text-6xl font-bold text-white">{balance.toFixed(2)}</span>
                </div>
                <p className="text-dark-500 text-xs mt-4">Available for withdrawal</p>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="pb-8">
            <button
              onClick={() => setStep('selectType')}
              className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
            >
              <Shirt className="w-5 h-5" />
              Sell Your Clothes
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Select Type Modal */}
      {step === 'selectType' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end justify-center z-50">
          <div className="bg-dark-900 w-full max-w-lg rounded-t-3xl p-6 slide-up max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Choose an Option</h2>
              <button 
                onClick={resetFlow}
                className="p-2 hover:bg-dark-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Toggle */}
            <div className="bg-dark-800 rounded-2xl p-1 mb-6">
              <div className="grid grid-cols-2 gap-1">
                <button
                  onClick={() => setPayForPickup(true)}
                  className={`py-4 px-4 rounded-xl text-sm font-medium transition-all ${
                    payForPickup 
                      ? 'bg-primary-600 text-white' 
                      : 'text-dark-400 hover:text-white'
                  }`}
                >
                  Pay $10 for Pickup
                </button>
                <button
                  onClick={() => setPayForPickup(false)}
                  className={`py-4 px-4 rounded-xl text-sm font-medium transition-all ${
                    !payForPickup 
                      ? 'bg-primary-600 text-white' 
                      : 'text-dark-400 hover:text-white'
                  }`}
                >
                  Get Paid For Clothes
                </button>
              </div>
            </div>

            <p className="text-dark-400 text-sm text-center mb-4">
              {payForPickup 
                ? "We'll pick up your clothes for a $10 fee" 
                : "We'll pay you for your quality used clothing"}
            </p>

            <div className="flex items-start gap-2 bg-dark-800/60 rounded-xl p-3 mb-6">
              <Info className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
              <p className="text-dark-400 text-xs leading-relaxed">
                Free pickup on sell-back orders over $40. There&apos;s also a dropbox at Ruggles if you prefer not to schedule a pickup!
              </p>
            </div>

            <button
              onClick={handleContinueFromType}
              className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              Continue
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Get Paid Flow */}
      {step === 'getPaid' && (
        <div className="flex-1 flex flex-col px-6 py-8 fade-in">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button 
              onClick={() => setStep('selectType')}
              className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Tell Us About Your Clothes</h2>
            <div className="w-9" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-6">
            {/* Photo Upload */}
            <div>
              <label className="text-sm text-dark-400 mb-2 block">Photo</label>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-video bg-dark-800 border-2 border-dashed border-dark-600 rounded-2xl flex flex-col items-center justify-center gap-3 hover:border-primary-500 transition-colors overflow-hidden"
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Camera className="w-10 h-10 text-dark-500" />
                    <span className="text-dark-400 text-sm">Tap to add photo</span>
                  </>
                )}
              </button>
            </div>

            {/* Weight Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-dark-400">Estimated Weight</label>
                {/* Unit Toggle */}
                <div className="flex items-center gap-2 bg-dark-800 rounded-full p-1">
                  <button
                    onClick={() => setUnit('lbs')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      unit === 'lbs' ? 'bg-primary-600 text-white' : 'text-dark-400'
                    }`}
                  >
                    lbs
                  </button>
                  <button
                    onClick={() => setUnit('kg')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      unit === 'kg' ? 'bg-primary-600 text-white' : 'text-dark-400'
                    }`}
                  >
                    kg
                  </button>
                </div>
              </div>
              <div className="bg-dark-800 rounded-2xl p-4">
                <div className="text-center mb-4">
                  <span className="text-3xl font-bold text-primary-500">{weight.toFixed(1)}</span>
                  <span className="text-dark-400 ml-1">{unit}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={unit === 'lbs' ? '5' : '2.27'}
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-dark-500 mt-2">
                  <span>0 {unit}</span>
                  <span>{unit === 'lbs' ? '5' : '2.27'} {unit}</span>
                </div>
              </div>
            </div>

            {/* Material Type */}
            <div>
              <label className="text-sm text-dark-400 mb-2 block">Material Type</label>
              <div className="grid grid-cols-3 gap-2">
                {['Denim', 'Leather'].map((mat) => (
                  <button
                    key={mat}
                    onClick={() => {
                      setMaterial(mat)
                      setCustomMaterial('')
                    }}
                    className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                      material === mat
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
                <button
                  onClick={() => setShowMoreMaterials(!showMoreMaterials)}
                  className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                    showMoreMaterials || (!['Denim', 'Leather'].includes(material) && material)
                      ? 'bg-primary-600/30 text-primary-400 border border-primary-600'
                      : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                  }`}
                >
                  More...
                </button>
              </div>

              {/* Expanded Materials */}
              {showMoreMaterials && (
                <div className="mt-3 grid grid-cols-3 gap-2 fade-in">
                  {['Cotton', 'Wool', 'Silk', 'Polyester', 'Linen', 'Cashmere'].map((mat) => (
                    <button
                      key={mat}
                      onClick={() => {
                        setMaterial(mat)
                        setCustomMaterial('')
                      }}
                      className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                        material === mat
                          ? 'bg-primary-600 text-white'
                          : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setMaterial('Other')
                    }}
                    className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                      material === 'Other'
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                    }`}
                  >
                    Other
                  </button>
                </div>
              )}

              {/* Custom Material Input */}
              {material === 'Other' && (
                <div className="mt-3 fade-in">
                  <input
                    type="text"
                    placeholder="Enter material type..."
                    value={customMaterial}
                    onChange={(e) => setCustomMaterial(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-3 text-white placeholder:text-dark-500 focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              )}
            </div>

            {/* Estimated Value */}
            {material && weight > 0 && (
              <div className="bg-gradient-to-br from-primary-900/50 to-dark-800 border border-primary-700/50 rounded-2xl p-6 text-center fade-in">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-primary-400" />
                  <span className="text-sm text-primary-400 uppercase tracking-wider">Estimated Value</span>
                </div>
                <div className="flex items-center justify-center">
                  <DollarSign className="w-8 h-8 text-primary-500" />
                  <span className="text-5xl font-bold text-white">{estimatedValue.toFixed(2)}</span>
                </div>
                <p className="text-primary-400/70 text-sm mt-1">
                  Guaranteed minimum: ${guaranteedMinimum.toFixed(2)}
                </p>
                <p className="text-dark-400 text-xs mt-2">
                  Based on {weight.toFixed(1)} {unit} of {material === 'Other' ? customMaterial || 'mixed' : material}
                </p>

                {/* Cash vs Credit Toggle */}
                <div className="mt-4 pt-4 border-t border-primary-800/50">
                  <p className="text-xs text-dark-400 mb-3 uppercase tracking-wider">Payout Method</p>
                  <div className="bg-dark-900/60 rounded-xl p-1 grid grid-cols-2 gap-1">
                    <button
                      onClick={() => setPayoutMethod('cash')}
                      className={`py-3 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                        payoutMethod === 'cash'
                          ? 'bg-primary-600 text-white'
                          : 'text-dark-400 hover:text-white'
                      }`}
                    >
                      <Banknote className="w-4 h-4" />
                      Cash
                    </button>
                    <button
                      onClick={() => setPayoutMethod('credit')}
                      className={`py-3 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                        payoutMethod === 'credit'
                          ? 'bg-primary-600 text-white'
                          : 'text-dark-400 hover:text-white'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      Credit +10%
                    </button>
                  </div>
                  {payoutMethod === 'credit' && (
                    <p className="text-primary-400 text-sm font-medium mt-2 fade-in">
                      Credit value: ${creditValue.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Accept Button */}
          <div className="pt-6">
            <button
              onClick={handleAcceptValue}
              disabled={!material || weight <= 0}
              className="w-full bg-primary-600 hover:bg-primary-500 disabled:bg-dark-700 disabled:text-dark-500 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Check className="w-5 h-5" />
              Accept & Schedule Pickup
            </button>
          </div>
        </div>
      )}

      {/* Schedule Pickup */}
      {step === 'schedule' && (
        <div className="flex-1 flex flex-col px-6 py-8 fade-in">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button 
              onClick={() => payForPickup ? setStep('selectType') : setStep('getPaid')}
              className="p-2 -ml-2 hover:bg-dark-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold">Schedule Pickup</h2>
            <div className="w-9" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-6">
            {/* Summary */}
            <div className="bg-dark-800/50 border border-dark-700 rounded-2xl p-4 space-y-3">
              {payForPickup ? (
                <div className="flex items-center justify-between">
                  <span className="text-dark-400">Pickup Fee</span>
                  <span className="text-xl font-semibold text-white">-$10.00</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-dark-400">You&apos;ll Receive ({payoutMethod === 'credit' ? 'Credit' : 'Cash'})</span>
                    <span className="text-xl font-semibold text-primary-500">+${finalPayout.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-dark-700">
                    <span className="text-dark-400 text-sm">Pickup Fee</span>
                    {qualifiesForFreePickup ? (
                      <span className="text-sm font-medium text-primary-500">FREE</span>
                    ) : (
                      <span className="text-sm font-medium text-white">-$10.00</span>
                    )}
                  </div>
                  {!qualifiesForFreePickup && (
                    <div className="flex items-start gap-2 bg-dark-900/60 rounded-lg p-2.5">
                      <Info className="w-3.5 h-3.5 text-dark-400 flex-shrink-0 mt-0.5" />
                      <p className="text-dark-500 text-xs">Dropbox available at Ruggles to avoid the fee!</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Select Day */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-primary-500" />
                <label className="text-sm text-dark-400">Select Day</label>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6">
                {getNextDays().map((day) => (
                  <button
                    key={day.value}
                    onClick={() => setSelectedDate(day.value)}
                    className={`flex-shrink-0 py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                      selectedDate === day.value
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Select Time */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-primary-500" />
                <label className="text-sm text-dark-400">Select Time</label>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                      selectedTime === time
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Pickup Location */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-primary-500" />
                <label className="text-sm text-dark-400">Pickup Address</label>
              </div>
              <input
                type="text"
                placeholder="Enter your address..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-white placeholder:text-dark-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          {/* Confirm Button */}
          <div className="pt-6">
            <button
              onClick={handleScheduleConfirm}
              disabled={!selectedDate || !selectedTime || !address}
              className="w-full bg-primary-600 hover:bg-primary-500 disabled:bg-dark-700 disabled:text-dark-500 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Check className="w-5 h-5" />
              Confirm Pickup
            </button>
          </div>
        </div>
      )}

      {/* Confirmation */}
      {step === 'confirmation' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 fade-in">
          <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center mb-6">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-center">Pickup Scheduled!</h2>
          <p className="text-dark-400 text-center mb-8">
            We&apos;ll see you on {selectedDate && new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at {selectedTime}
          </p>

          <div className="w-full max-w-sm bg-dark-800/50 border border-dark-700 rounded-2xl p-4 space-y-3 mb-8">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
              <span className="text-dark-300">{address}</span>
            </div>
            {!payForPickup && (
              <>
                <div className="flex items-center justify-between pt-3 border-t border-dark-700">
                  <span className="text-dark-400">Earnings ({payoutMethod === 'credit' ? 'Credit' : 'Cash'})</span>
                  <span className="text-lg font-semibold text-primary-500">+${finalPayout.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-dark-400 text-sm">Pickup</span>
                  <span className="text-sm font-medium text-primary-500">
                    {qualifiesForFreePickup ? 'FREE' : '-$10.00'}
                  </span>
                </div>
              </>
            )}
            {payForPickup && (
              <div className="flex items-center justify-between pt-3 border-t border-dark-700">
                <span className="text-dark-400">Pickup Fee</span>
                <span className="text-lg font-semibold text-white">$10.00</span>
              </div>
            )}
          </div>

          <button
            onClick={resetFlow}
            className="w-full max-w-sm bg-dark-800 hover:bg-dark-700 text-white font-semibold py-4 px-6 rounded-2xl transition-all active:scale-[0.98]"
          >
            Back to Home
          </button>
        </div>
      )}
    </main>
  )
}
