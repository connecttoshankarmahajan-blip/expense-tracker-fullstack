import { useEffect, useState } from 'react';

function App() {
  const API_URL = 'https://expense-tracker-fullstack-qsph.onrender.com';

  // Authentication States
  const [token, setToken] = useState(localStorage.getItem('token') || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [isRegister, setIsRegister] = useState(false);

  // Login / Register Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Expense States
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");

  // १. लॉगिन केलेल्या युजरचे सर्व खर्च लोड करणे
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
    if (token) {
      fetchExpenses();
    }
  }, [token]);

  // २. Login किंवा Register सबमिट करणे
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

  // ३. Logout करणे
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken("");
    setUser(null);
    setExpenses([]);
  };

  // ४. नवीन खर्च सबमिट करणे
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    fetch(`${API_URL}/api/expenses`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify({ title, amount })
    })
    .then(res => res.json())
    .then(() => {
      setTitle("");
      setAmount("");
      fetchExpenses();
    })
    .catch(err => console.error(err));
  };

  // ५. खर्च डिलीट करणे
  const handleDelete = (id) => {
    fetch(`${API_URL}/api/expenses/${id}`, { 
      method: 'DELETE',
      headers: { 'Authorization': token }
    })
      .then(() => fetchExpenses())
      .catch(err => console.error(err));
  };

  // जर युजर लॉगिन नसेल तर Login / Register स्क्रीन दाखवा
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
              <input
                type="text"
                placeholder="तुमचे पूर्ण नाव"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }}
              />
            )}
            <input
              type="email"
              placeholder="ईमेल (Email)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }}
            />
            <input
              type="password"
              placeholder="पासवर्ड (Password)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '16px' }}
            />
            <button
              type="submit"
              style={{ padding: '12px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              {isRegister ? 'नोंदणी करा (Register)' : 'लॉगिन करा (Login)'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px', color: '#475569' }}>
            {isRegister ? 'आधीच अकाउंट आहे का?' : 'नवीन युजर आहात का?'}{' '}
            <span
              onClick={() => {
                setIsRegister(!isRegister);
                setAuthError("");
              }}
              style={{ color: '#2563eb', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}
            >
              {isRegister ? 'लॉगिन करा' : 'नवीन अकाउंट बनवा'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // ६. एकूण खर्चाची बेरीज करणे
  const totalExpense = Array.isArray(expenses) 
    ? expenses.reduce((sum, item) => sum + item.amount, 0) 
    : 0;

  return (
    <div style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', fontFamily: 'Arial, sans-serif', padding: '30px' }}>
      <div style={{ backgroundColor: '#fff', maxWidth: '500px', margin: '0 auto', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
        
        {/* युजरचे नाव आणि Logout बटण */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
          <span style={{ fontWeight: 'bold', color: '#334155' }}>नमस्कार, {user?.name || 'User'} 👋</span>
          <button
            onClick={handleLogout}
            style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
          >
            Logout
          </button>
        </div>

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
                    <span style={{ fontWeight: 'bold', color: '#1e293b' }}>₹{item.amount}</span><button onClick={() => handleDelete(item._id)} style={{ backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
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