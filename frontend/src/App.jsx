import { useEffect, useState } from 'react';

function App() {
  const API_URL = 'https://expense-tracker-fullstack-qgph.onrender.com';

  // Authentication States
  const [token, setToken] = useState(localStorage.getItem('token') || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [isRegister, setIsRegister] = useState(false);

  // Login / Register Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Expense, Category & Edit States
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("जेवण");
  const [filterCategory, setFilterCategory] = useState("सर्व");
  const [editId, setEditId] = useState(null);

  const categories = ["जेवण", "प्रवास", "खरेदी", "बिल", "आरोग्य", "इतर"];

  // १. खर्च लोड करणे
  const fetchExpenses = () => {
    if (!token) return;
    fetch(`${API_URL}/api/expenses`, {
      headers: { 'Authorization': token }
    })
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          handleLogout();
          return [];
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setExpenses(data);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    if (token) fetchExpenses();
  }, [token]);

  // २. Login / Register
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    const endpoint = isRegister ? '/api/register' : '/api/login';
    const bodyData = isRegister ? { name, email, password } : { email, password };

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "काहीतरी चूक झाली!");
        return;
      }

      if (isRegister) {
        alert("नोंदणी यशस्वी झाली! आता कृपया लॉगिन करा.");
        setIsRegister(false);
        setPassword("");
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
      }
    } catch (err) {
      setAuthError("सर्व्हरशी संपर्क होऊ शकला नाही.");
    }
  };

  // ३. Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken("");
    setUser(null);
    setExpenses([]);
  };

  // ४. नवीन खर्च जोडणे किंवा Edit केलेला अपडेट करणे
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    const url = editId 
      ? `${API_URL}/api/expenses/${editId}` 
      : `${API_URL}/api/expenses`;
    const method = editId ? 'PUT' : 'POST';

    fetch(url, {
      method: method,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify({ title, amount, category })
    })
    .then(res => res.json())
    .then(() => {
      setTitle("");
      setAmount("");
      setCategory("जेवण");
      setEditId(null);
      fetchExpenses();
    })
    .catch(err => console.error(err));
  };

  // ५. Edit बटण दाबल्यावर माहिती फॉर्ममध्ये भरणे
  const handleEdit = (item) => {
    setEditId(item._id);
    setTitle(item.title);
    setAmount(item.amount);
    setCategory(item.category || "इतर");
  };

  // ६. Edit रद्द करणे
  const cancelEdit = () => {
    setEditId(null);
    setTitle("");
    setAmount("");
    setCategory("जेवण");
  };

  // ७. खर्च डिलीट करणे
  const handleDelete = (id) => {
    fetch(`${API_URL}/api/expenses/${id}`, { 
      method: 'DELETE',
      headers: { 'Authorization': token }
    })
      .then(() => fetchExpenses())
      .catch(err => console.error(err));
  };

  // Login / Register स्क्रीन
  if (!token) {
    return (
      <div style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', fontFamily: 'Arial, sans-serif', padding: '30px' }}>
        <div style={{ backgroundColor: '#fff', maxWidth: '400px', margin: '40px auto', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
          <h2 style={{ textAlign: 'center', color: '#1e293b' }}>
            💸 {isRegister ? 'नवीन अकाउंट बनवा' : 'वैयक्तिक खर्च ट्रॅकर'}
          </h2>
          {authError && (
            <p style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '6px', textAlign: 'center', fontSize: '14px' }}>
              {authError}
            </p>
          )}
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {isRegister && (
              <input type="text" placeholder="तुमचे पूर्ण नाव" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }} />
            )}
            <input type="email" placeholder="ईमेल (Email)" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }} />
            <input type="password" placeholder="पासवर्ड (Password)" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }} />
            <button type="submit" style={{ padding: '12px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
              {isRegister ? 'नोंदणी करा (Register)' : 'लॉगिन करा (Login)'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px', color: '#475569' }}>
            {isRegister ? 'आधीच अकाउंट आहे का?' : 'नवीन युजर आहात का?'}{' '}
            <span onClick={() => { setIsRegister(!isRegister); setAuthError(""); }} style={{ color: '#2563eb', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>
              {isRegister ? 'लॉगिन करा' : 'नवीन अकाउंट बनवा'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // निवडलेल्या कॅटेगरीनुसार खर्च फिल्टर करणे
  const filteredExpenses = filterCategory === "सर्व"
    ? expenses
    : expenses.filter(item => (item.category || "इतर") === filterCategory);

  const totalExpense = Array.isArray(filteredExpenses) 
    ? filteredExpenses.reduce((sum, item) => sum + item.amount, 0) 
    : 0;

  return (
    <div style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', fontFamily: 'Arial, sans-serif', padding: '20px' }}>
      <div style={{ backgroundColor: '#fff', maxWidth: '520px', margin: '0 auto', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
          <span style={{ fontWeight: 'bold', color: '#334155' }}>नमस्कार, {user?.name || 'User'} 👋</span>
          <button onClick={handleLogout} style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>
            Logout
          </button>
        </div>

        <h2 style={{ textAlign: 'center', color: '#1e293b' }}>💸 वैयक्तिक खर्च ट्रॅकर</h2>
        
        {/* Total Box */}
        <div style={{ backgroundColor: '#ef4444', color: 'white', padding: '15px', borderRadius: '8px', textAlign: 'center', margin: '15px 0', fontSize: '20px', fontWeight: 'bold' }}>
          {filterCategory === "सर्व" ? "एकूण खर्च" : `${filterCategory} खर्च`}: ₹{totalExpense}
        </div>

        {/* Expense Form (Add / Edit) */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input type="text" placeholder="खर्चाचे नाव (उदा. पेट्रोल, जेवण)" value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }} />
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <input type="number" placeholder="रक्कम (₹)" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ flex: 1, padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px', backgroundColor: '#fff' }}>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" style={{ flex: 1, padding: '12px', backgroundColor: editId ? '#16a34a' : '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
              {editId ? 'बदल सेव्ह करा (Update)' : 'खर्च जोडा'}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit} style={{ padding: '12px', backgroundColor: '#64748b', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer' }}>
                रद्द करा
              </button>
            )}
          </div>
        </form>

        <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #e2e8f0' }} />

        {/* Filter Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ margin: 0 }}>📋 खर्चाची यादी:</h3>
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', backgroundColor: '#f8fafc' }}>
            <option value="सर्व">सर्व कॅटेगरी</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        {/* Expenses List */}
        <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
          {filteredExpenses.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#64748b' }}>या कॅटेगरीमध्ये कोणताही खर्च नाही.</p>
          ) : (
            <ul style={{ listStyleType: 'none', padding: 0 }}>
              {filteredExpenses.map((item) => (
                <li key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '6px', marginBottom: '8px', borderLeft: '5px solid #ef4444' }}>
                  <div>
                    <strong style={{ fontSize: '16px' }}>{item.title}</strong>
                    <span style={{ fontSize: '11px', backgroundColor: '#e0e7ff', color: '#3730a3', padding: '2px 6px', borderRadius: '4px', marginLeft: '8px' }}>
                      {item.category || "इतर"}
                    </span>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>
                      {new Date(item.date).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: '#1e293b' }}>₹{item.amount}</span>
                    <button onClick={() => handleEdit(item)} style={{ backgroundColor: '#fef3c7', color: '#d97706', border: 'none', padding: '5px 8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(item._id)} style={{ backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', padding: '5px 8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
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