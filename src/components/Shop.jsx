import Decor from './Decor.jsx'
import Modal from './Modal.jsx'
import { ITEMS } from '../game/shop.js'

export default function Shop({ money, owned, onBuy, onClose }) {
  return (
    <Modal label="Shop" onClose={onClose}>
      <div className="shop-head">
        <h2>Shop</h2>
        <p>You have <strong>${money}</strong>. Rushes pay the most, and you can replay them.</p>
      </div>
      <ul className="shelf">
        {ITEMS.map((item) => {
          const mine = owned.includes(item.id)
          return (
            <li key={item.id}>
              <div className="display"><Decor id={item.id} shelf /></div>
              <h3>{item.name}</h3>
              <p>{item.about}</p>
              <button type="button" className={mine ? 'owned' : 'next'} disabled={mine || money < item.price} onClick={() => onBuy(item)} aria-label={mine ? `${item.name}: yours` : `Buy ${item.name} for $${item.price}`}>
                {mine ? 'Yours' : money < item.price ? `$${item.price - money} short` : `Buy for $${item.price}`}
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" className="main" onClick={onClose}>Back to the hotel</button>
    </Modal>
  )
}
