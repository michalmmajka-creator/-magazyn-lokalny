import { loadContactsFromFirebase, saveContactToFirebase } from './services/contactsService'

import { useEffect, useState } from 'react'

import './App.css'

import { defaultItems } from './data/items'

import type { Item } from './types/Item'

import type { Loan } from './types/Loan'

import { defaultContacts } from './data/contacts'

import type { Contact } from './types/Contact'

type View = 'home' | 'loan' | 'return' | 'edit' | 'history'

function App() {

  const [view, setView] = useState<View>('home')

  const [search, setSearch] = useState('')

  const [items, setItems] = useState<Item[]>(() => {

    const saved = localStorage.getItem('rzeczownik-items')

    return saved ? JSON.parse(saved) : defaultItems

  })

  const [contacts, setContacts] = useState<Contact[]>(() => {

  const saved = localStorage.getItem('rzeczownik-contacts')

  return saved ? JSON.parse(saved) : defaultContacts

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

  useEffect(() => {

  localStorage.setItem('rzeczownik-contacts', JSON.stringify(contacts))

}, [contacts])

useEffect(() => {

  loadContactsFromFirebase().then((firebaseContacts) => {

    if (firebaseContacts.length > 0) {

      setContacts(firebaseContacts)

    }

  })

}, [])

  const activeLoansCount = loans.filter((loan) => !loan.returned).length


  const borrowedQuantity = (itemId: string) =>

    loans

      .filter((loan) => !loan.returned)

      .flatMap((loan) => loan.lines)

      .filter((line) => line.itemId === itemId)

      .reduce((sum, line) => sum + line.quantity, 0)

  const availableQuantity = (item: Item) =>

    item.quantity - borrowedQuantity(item.id)

      const totalAvailable = items.reduce(

  (sum, item) => sum + availableQuantity(item),

  0

)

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

                🔵 Oddaj{activeLoansCount > 0 && ` (${activeLoansCount})`}

              </button>

            </div>

            <div className="stats">

  <div>

    <strong>{items.length}</strong>

    <span>rzeczy</span>

  </div>

  <div>

    <strong>{totalAvailable}</strong>

    <span>dostępne</span>

  </div>

  <div>

    <strong>{activeLoansCount}</strong>

    <span>wypożycz.</span>

  </div>

</div>

            <div className="items">

              {[...items]

                .sort((a, b) => {

                  const aRatio = availableQuantity(a) / a.quantity

                  const bRatio = availableQuantity(b) / b.quantity

                  return aRatio - bRatio

                })

                .map((item) => {

                  const available = availableQuantity(item)

                  const ratio = item.quantity === 0 ? 0 : available / item.quantity

                  const status = available === 0 ? '🔴' : ratio < 0.5 ? '🟡' : '🟢'

                  return (

                    <div className="item-card" key={item.id}>

                      <strong>{item.name}</strong>

                      <p>

                        {status} {available} / {item.quantity} {item.unit}

                      </p>

                    </div>

                  )

                })}

            </div>

            <div className="bottom-actions">

              <button className="ghost" onClick={() => setView('edit')}>

                ✏️ Edytuj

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

            contacts={contacts}

            setContacts={setContacts}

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

            {items.map((item) => (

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

            <input

              placeholder="Szukaj osoby lub wydarzenia"

              value={search}

              onChange={(e) => setSearch(e.target.value)}

            />

            {loans.length === 0 && <p>Brak historii.</p>}

            {loans

              .filter((loan) =>

                `${loan.person} ${loan.event}`

                  .toLowerCase()

                  .includes(search.toLowerCase())

              )

              .map((loan) => (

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

  contacts: Contact[]

  setContacts: React.Dispatch<React.SetStateAction<Contact[]>>

  availableQuantity: (item: Item) => number

  setLoans: React.Dispatch<React.SetStateAction<Loan[]>>

  setView: React.Dispatch<React.SetStateAction<View>>

}

function 
LoanView({

  items,

  loans,

  contacts,

  setContacts,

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

 const normalizedPerson = person.trim().toLowerCase()

const contactExists = contacts.some(

  (contact) => contact.name.trim().toLowerCase() === normalizedPerson

)

if (!contactExists) {

  const newContact = {

    id: crypto.randomUUID(),

    name: person.trim(),

  }

  setContacts([...contacts, newContact])

  saveContactToFirebase(newContact)

}

setLoans([

  ...loans,

  {

    id: crypto.randomUUID(),

    person: person.trim(),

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

  list="contacts"

  placeholder="Osoba / organizacja"

  value={person}

  onChange={(e) => setPerson(e.target.value)}

/>

<datalist id="contacts">

  {contacts.map((contact) => (

    <option key={contact.id} value={contact.name} />

  ))}

</datalist>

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