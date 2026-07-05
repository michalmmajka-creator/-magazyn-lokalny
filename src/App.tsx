import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

import './App.css'

import type { Item } from './types/Item'

import type { Loan } from './types/Loan'

import type { Contact } from './types/Contact'

import {

  subscribeItems,

  saveItemToFirebase,

  deleteItemFromFirebase,

} from './services/itemsService'

import {

  subscribeLoans,

  saveLoanToFirebase,

} from './services/loansService'

import {

  subscribeContacts,

  saveContactToFirebase,

} from './services/contactsService'

type View = 'home' | 'loan' | 'return' | 'edit' | 'history'

function App() {

  const [view, setView] = useState<View>('home')

  const [search, setSearch] = useState('')

  const [items, setItems] = useState<Item[]>([])

  const [loans, setLoans] = useState<Loan[]>([])

  const [contacts, setContacts] = useState<Contact[]>([])

  useEffect(() => {

    const unsubscribeItems = subscribeItems(setItems)

    const unsubscribeLoans = subscribeLoans(setLoans)

    const unsubscribeContacts = subscribeContacts(setContacts)

    return () => {

      unsubscribeItems()

      unsubscribeLoans()

      unsubscribeContacts()

    }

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

  const returnLoan = (loan: Loan) => {

    saveLoanToFirebase({

      ...loan,

      returned: true,

    })

    setView('home')

  }

  const addItem = () => {

    const newItem: Item = {

      id: crypto.randomUUID(),

      name: 'Nowa rzecz',

      quantity: 1,

      unit: 'szt.',

    }

    saveItemToFirebase(newItem)

  }

  const updateItem = (id: string, field: keyof Item, value: string | number) => {

    const item = items.find((item) => item.id === id)

    if (!item) return

    const updatedItem = {

      ...item,

      [field]: value,

    }

    saveItemToFirebase(updatedItem)

  }

  const deleteItem = (id: string) => {

    deleteItemFromFirebase(id)

  }

  return (

    <main className="app">

      <section className="card">

<header className="header">

  <h1>📦 Rzeczownik</h1>

  <p className="organization-name">

    Rada Osiedla Święta Katarzyna

  </p>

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

            <div className="items">

              {[...items]

                .sort((a, b) => {

                  const aRatio = a.quantity === 0 ? 0 : availableQuantity(a) / a.quantity

                  const bRatio = b.quantity === 0 ? 0 : availableQuantity(b) / b.quantity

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

            availableQuantity={availableQuantity}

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

                  <button className="secondary" onClick={() => returnLoan(loan)}>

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

  <footer className="app-footer">

    Rzeczownik v1.0    kontakt@domoffon.pl

  </footer>

</section>

</main>

  )

}

type LoanViewProps = {

  items: Item[]

  loans: Loan[]

  contacts: Contact[]

  availableQuantity: (item: Item) => number

  setView: Dispatch<SetStateAction<View>>

}

function LoanView({

  items,

  contacts,

  availableQuantity,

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

      saveContactToFirebase({

        id: crypto.randomUUID(),

        name: person.trim(),

      })

    }

    const newLoan: Loan = {

      id: crypto.randomUUID(),

      person: person.trim(),

      event,

      dueDate,

      lines,

      returned: false,

    }

    saveLoanToFirebase(newLoan)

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