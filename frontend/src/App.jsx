import { useEffect, useState } from 'react';

function App() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");

  // १. सर्व खर्च लोड करणे
  const fetchExpenses = () => {
    fetch('https://expense-tracker-fullstack-qgph.onrender.com/api/expenses')
      .then(res => res.json())
      .then(data => setExpenses(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // २. नवीन खर्च सबमिट करणे
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    fetch('https://expense-tracker-fullstack-qgph.onrender.com/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, amount })
    })
    .then(res => res.json())
    .then(() => {
      setTitle("");
      setAmount("");
      fetchExpenses(); // लिस्ट रीफ्रेश करणे
    })
    .catch(err => console.error(err));
  };

  // ३. खर्च डिलीट करणे
  const handleDelete = (id) => {
    fetch(`https://expense-tracker-fullstack-qgph.onrender.com/api/expenses/${id}`, { method: 'DELETE' })
      .then(() => fetchExpenses())
      .catch(err => console.error(err));
  };

  // ४. एकूण खर्चाची बेरीज करणे (Calculated by AI logic)
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', fontFamily: 'Arial, sans-serif', padding: '30px' }}>
      <div style={{ backgroundColor: '#fff', maxWidth: '500px', margin: '0 auto', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
        
        <h2 style={{ textAlign: 'center', color: '#1e293b' }}>💸 वैयक्तिक खर्च ट्रॅकर</h2>
        
        {/* Total Expense Box */}
        <div style={{ backgroundColor: '#ef4444', color: 'white', padding: '15px', borderRadius: '8px', textAlign: 'center', margin: '20px 0', fontSize: '20px', fontWeight: 'bold' }}>
          एकूण खर्च: ₹{totalExpense}
        </div>

        {/* Expense Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input 
            type="text" 
            placeholder="खर्चाचे नाव (उदा. पेट्रोल, जेवण)" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }}
          />
          <input 
            type="number" 
            placeholder="रक्कम (₹)" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)}
            style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }}
          />
          <button type="submit" style={{ padding: '12px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
            खर्च जोडा
          </button>
        </form>

        <hr style={{ margin: '25px 0', border: '0', borderTop: '1px solid #e2e8f0' }} />

        {/* Expenses List */}
        <h3>📋 खर्चाची यादी:</h3>
        <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
          {expenses.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#64748b' }}>अद्याप कोणताही खर्च जोडलेला नाही.</p>
          ) : (
            <ul style={{ listStyleType: 'none', padding: 0 }}>
              {expenses.map((item) => (
                <li key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '6px', marginBottom: '8px', borderLeft: '5px solid #ef4444' }}>
                  <div>
                    <strong style={{ fontSize: '16px' }}>{item.title}</strong>
                    <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '10px' }}>
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: 'bold', color: '#1e293b' }}>₹{item.amount}</span>
                    <button onClick={() => handleDelete(item._id)} style={{ backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                      X
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
