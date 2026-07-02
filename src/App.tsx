import { useEffect, useState } from 'react'

import './App.css'

import { defaultItems } from './data/items'

import type { Item } from './types/Item'

import type { Loan } from './types/Loan'

type View = 'home' | 'loan' | 'return' | 'edit' | 'history'

function App() {

  const [view, setView] = useState<View>('home')

  const [items, setItems] = useState<Item[]>(() => {

    const saved = localStorage.getItem('rzeczownik-items')

    return saved ? JSON.parse(saved) : defaultItems

  })

  const [loans, setLoans] = useState<Loan[]>(() => {

    const saved = localStorage.getItem('rzeczownik-loans')

    return saved ? JSON.parse(saved) : []

  })

  useEffect(() => {

    localStorage.setItem('rzeczownik-items', JSON.stringify(items))

  }, [items])

  useEffect(() => {

    localStorage.setItem('rzeczownik-loans', JSON.stringify(loans))

  }, [loans])

  const borrowedQuantity = (itemId: string) =>

    loans

      .filter((loan) => !loan.returned)

      .flatMap((loan) => loan.lines)

      .filter((line) => line.itemId === itemId)

      .reduce((sum, line) => sum + line.quantity, 0)

  const availableQuantity = (item: Item) =>

    item.quantity - borrowedQuantity(item.id)

const returnLoan = (id: string) => {

  setLoans(

    loans.map((loan) =>

      loan.id === id ? { ...loan, returned: true } : loan

    )

  )

  setView('home')

}

  const addItem = () => {

    setItems([

      ...items,

      {

        id: crypto.randomUUID(),

        name: 'Nowa rzecz',

        quantity: 1,

        unit: 'szt.',

      },

    ])

  }

  const updateItem = (id: string, field: keyof Item, value: string | number) => {

    setItems(

      items.map((item) =>

        item.id === id ? { ...item, [field]: value } : item

      )

    )

  }

  const deleteItem = (id: string) => {

    setItems(items.filter((item) => item.id !== id))

  }

  return (

    <main className="app">

      <section className="card">

        <header className="header">

          <h1>📦 Rzeczownik</h1>

        </header>

{view === 'home' && (

  <>

    <div className="main-actions">

      <button className="primary" onClick={() => setView('loan')}>

        🟢 Wypożycz

      </button>

<button className="secondary" onClick={() => setView('return')}>

  🔵 Oddaj

  {loans.filter((loan) => !loan.returned).length > 0 &&

    ` (${loans.filter((loan) => !loan.returned).length})`}

</button>

    </div>

    <div className="items">

      {items.map((item) => (

        <div className="item-card" key={item.id}>

          <strong>{item.name}</strong>

<p>

  {availableQuantity(item) === 0

    ? '🔴'

    : availableQuantity(item) / item.quantity < 0.5

    ? '🟡'

    : '🟢'}{" "}

  {availableQuantity(item)} / {item.quantity} {item.unit}

</p>
        </div>

      ))}

    </div>

    <div className="bottom-actions">

      <button className="ghost" onClick={() => setView('edit')}>

        ✏️ Edytuj sprzęt

      </button>

      <button className="ghost" onClick={() => setView('history')}>

        📜 Historia

      </button>

    </div>

  </>

        )}

        {view === 'loan' && (

          <LoanView

            items={items}

            loans={loans}

            availableQuantity={availableQuantity}

            setLoans={setLoans}

            setView={setView}

          />

        )}

        {view === 'return' && (

          <>

            <button className="ghost" onClick={() => setView('home')}>

              ← Wróć

            </button>

            <h2>Oddaj</h2>

            {loans.filter((loan) => !loan.returned).length === 0 && (

              <p>Brak aktywnych wypożyczeń.</p>

            )}

            {loans

              .filter((loan) => !loan.returned)

              .map((loan) => (

                <div className="item-card" key={loan.id}>

                  <strong>{loan.person}</strong>

                  <p>{loan.event || 'Bez wydarzenia'}</p>

                  <ul>

                    {loan.lines.map((line) => {

                      const item = items.find((item) => item.id === line.itemId)

                      return (

                        <li key={line.itemId}>

                          {item?.name}: {line.quantity} {item?.unit}

                        </li>

                      )

                    })}

                  </ul>

                  <button

                    className="secondary"

                    onClick={() => returnLoan(loan.id)}

                  >

                    Oddaj

                  </button>

                </div>

              ))}

          </>

        )}

        {view === 'edit' && (

          <>

            <button className="ghost" onClick={() => setView('home')}>

              ← Wróć

            </button>

            <h2>Edytuj sprzęt</h2>

{[...items]

  .sort((a, b) => {

    const aRatio = availableQuantity(a) / a.quantity

    const bRatio = availableQuantity(b) / b.quantity

    return aRatio - bRatio

  })

  .map((item) => (

              <div className="item-card" key={item.id}>

                <input

                  value={item.name}

                  onChange={(e) => updateItem(item.id, 'name', e.target.value)}

                />

                <input

                  type="number"

                  min="0"

                  value={item.quantity}

                  onChange={(e) =>

                    updateItem(item.id, 'quantity', Number(e.target.value))

                  }

                />

                <input

                  value={item.unit}

                  onChange={(e) => updateItem(item.id, 'unit', e.target.value)}

                />

                <button className="danger" onClick={() => deleteItem(item.id)}>

                  Usuń

                </button>

              </div>

            ))}

            <button className="primary" onClick={addItem}>

              ➕ Dodaj rzecz

            </button>

          </>

        )}

        {view === 'history' && (

          <>

            <button className="ghost" onClick={() => setView('home')}>

              ← Wróć

            </button>

            <h2>Historia</h2>

            {loans.length === 0 && <p>Brak historii.</p>}

            {loans.map((loan) => (

              <div className="item-card" key={loan.id}>

                <strong>{loan.person}</strong>

                <p>{loan.event || 'Bez wydarzenia'}</p>

                <p>Zwrot: {loan.dueDate || 'brak daty'}</p>

                <ul>

                  {loan.lines.map((line) => {

                    const item = items.find((item) => item.id === line.itemId)

                    return (

                      <li key={line.itemId}>

                        {item?.name}: {line.quantity} {item?.unit}

                      </li>

                    )

                  })}

                </ul>

                <p>{loan.returned ? '✅ Zwrócone' : '🟡 Wypożyczone'}</p>

              </div>

            ))}

          </>

        )}

      </section>

    </main>

  )

}

type LoanViewProps = {

  items: Item[]

  loans: Loan[]

  availableQuantity: (item: Item) => number

  setLoans: React.Dispatch<React.SetStateAction<Loan[]>>

  setView: React.Dispatch<React.SetStateAction<View>>

}

function LoanView({

  items,

  loans,

  availableQuantity,

  setLoans,

  setView,

}: LoanViewProps) {

  const [person, setPerson] = useState('')

  const [event, setEvent] = useState('')

  const [dueDate, setDueDate] = useState('')

  const [loanLines, setLoanLines] = useState<Record<string, number>>({})

  const changeLoanQuantity = (item: Item, change: number) => {

    const current = loanLines[item.id] || 0

    const max = availableQuantity(item)

    const next = Math.max(0, Math.min(max, current + change))

    setLoanLines({

      ...loanLines,

      [item.id]: next,

    })

  }

  const saveLoan = () => {

    const lines = Object.entries(loanLines)

      .filter(([, quantity]) => quantity > 0)

      .map(([itemId, quantity]) => ({ itemId, quantity }))

    if (!person.trim()) {

      alert('Wpisz osobę lub organizację.')

      return

    }

    if (lines.length === 0) {

      alert('Wybierz przynajmniej jedną rzecz.')

      return

    }

    setLoans([

      ...loans,

      {

        id: crypto.randomUUID(),

        person,

        event,

        dueDate,

        lines,

        returned: false,

      },

    ])

    setView('home')

  }

  return (

    <>

      <button className="ghost" onClick={() => setView('home')}>

        ← Wróć

      </button>

      <h2>Wypożycz</h2>

      <input

        placeholder="Osoba / organizacja"

        value={person}

        onChange={(e) => setPerson(e.target.value)}

      />

      <input

        placeholder="Wydarzenie"

        value={event}

        onChange={(e) => setEvent(e.target.value)}

      />

      <input

        type="date"

        value={dueDate}

        onChange={(e) => setDueDate(e.target.value)}

      />

      <div className="items">

        {items.map((item) => {

          const selected = loanLines[item.id] || 0

          const available = availableQuantity(item)

          return (

            <div className="item-card" key={item.id}>

              <strong>{item.name}</strong>

              <p>Dostępne: {available} {item.unit}</p>

              <div className="counter">

                <button onClick={() => changeLoanQuantity(item, -1)}>−</button>

                <span>{selected}</span>

                <button onClick={() => changeLoanQuantity(item, 1)}>+</button>

              </div>

            </div>

          )

        })}

      </div>

      <button className="primary" onClick={saveLoan}>

        Zapisz wypożyczenie

      </button>

    </>

  )

}

export default App