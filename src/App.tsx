import './App.css'

const items = [
  { name: 'Stoły + ławki', quantity: 20 },
  { name: 'Nagłośnienie', quantity: 1 },
  { name: 'Maszyna do popcornu', quantity: 1 },
  { name: 'Maszyna do waty cukrowej', quantity: 1 },
  { name: 'Namiot 3×3', quantity: 2 },
  { name: 'Warnik', quantity: 2 },
]

function App() {
  return (
    <main className="app">
      <section className="card">
        <h1>📦 Rzeczownik</h1>
        <p className="subtitle">Wiesz, gdzie są Twoje rzeczy.</p>

        <div className="items">
          {items.map((item) => (
            <div className="item" key={item.name}>
              <span>{item.name}</span>
              <strong>{item.quantity}</strong>
            </div>
          ))}
        </div>

        <button className="primary">➕ Wypożycz</button>
        <button className="secondary">🔵 Zwroty</button>
        <button className="ghost">📜 Historia</button>
      </section>
    </main>
  )
}

export default App