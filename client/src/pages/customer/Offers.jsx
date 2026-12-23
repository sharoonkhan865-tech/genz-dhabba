import { useState } from 'react'
import { ArrowRight, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { demoPromoCodes } from '../../data/demoPromoCodes.js'
import { formatMoney } from '../../utils/formatters.js'

function Offers() {
  const { setPromoCode, subtotal, promoCode } = useDemoData()
  const [notice, setNotice] = useState('')

  function chooseOffer(code) {
    setPromoCode(code)
    setNotice(`${code} is ready. It will be applied to eligible items in your cart.`)
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1160px] px-5 py-9 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">Good food, better value</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Offers & promo codes</h1>
            <p className="mt-2 text-sm text-muted">Choose an offer and it will be available at checkout.</p>
          </div>
          <Button as={Link} to="/customer/cart" variant="secondary">
            Go to cart <ArrowRight size={16} />
          </Button>
        </div>
        {notice && (
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
            {notice}
          </div>
        )}
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {demoPromoCodes.map((offer, index) => {
            const eligible = subtotal >= offer.minimumOrder
            const isSelected = promoCode === offer.code

            return (
              <Card className="overflow-hidden" key={offer.code}>
                <div className={`flex min-h-32 items-center justify-between gap-4 p-5 ${index % 2 === 0 ? 'bg-orange-50' : 'bg-slate-50'}`}>
                  <div>
                    <Pill status={isSelected ? 'accepted' : 'pending'}>
                      {isSelected ? 'Selected' : 'Limited offer'}
                    </Pill>
                    <p className="mt-3 text-2xl font-extrabold text-dark">{offer.label}</p>
                  </div>
                  <span className="grid size-14 place-items-center rounded-2xl bg-white text-primary shadow-sm">
                    <Tag size={25} />
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-sm leading-6 text-muted">{offer.description}</p>
                  <p className="mt-3 text-xs font-medium text-muted">{offer.validity}</p>
                  {!eligible && (
                    <p className="mt-2 text-xs text-amber-700">
                      Add {formatMoney(offer.minimumOrder - subtotal)} more to meet the minimum.
                    </p>
                  )}
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <code className="rounded-lg border border-dashed border-orange-300 bg-orange-50 px-3 py-2 text-sm font-bold tracking-wider text-primary">
                      {offer.code}
                    </code>
                    <Button
                      className="min-h-10 px-4"
                      onClick={() => chooseOffer(offer.code)}
                      variant={isSelected ? 'subtle' : 'primary'}
                    >
                      {isSelected ? 'Selected' : 'Use offer'}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
        <Card className="mt-6 flex flex-wrap items-center justify-between gap-4 bg-dark p-5 text-white">
          <div>
            <p className="font-bold">Have a promo code?</p>
            <p className="mt-1 text-sm text-slate-300">Your selected code is {promoCode || 'none'}.</p>
          </div>
          <Button as={Link} to="/customer/cart" variant="subtle">Review cart</Button>
        </Card>
      </div>
    </div>
  )
}

export default Offers
