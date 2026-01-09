import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [totalInvestment, setTotalInvestment] = useState(1000);
  const [companies, setCompanies] = useState([
    { id: 1, symbol: 'AAPL', price: 185.50 },
    { id: 2, symbol: 'GOOGL', price: 140.20 },
    { id: 3, symbol: 'TSLA', price: 235.40 }
  ]);
  const [allowFractional, setAllowFractional] = useState(true);

  // Helper to format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const handleAddCompany = () => {
    const newId = Date.now();
    setCompanies([...companies, { id: newId, symbol: '', price: 0 }]);
  };

  const handleRemoveCompany = (id) => {
    setCompanies(companies.filter(c => c.id !== id));
  };

  const handleUpdateCompany = (id, field, value) => {
    setCompanies(companies.map(c =>
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  // Calculation Logic
  const allocatedAmountPerCompany = companies.length > 0 ? totalInvestment / companies.length : 0;

  const results = companies.map(company => {
    const price = parseFloat(company.price) || 0;
    if (price <= 0) return { ...company, shares: 0, cost: 0, remainder: 0 };

    let shares = 0;
    let cost = 0;

    if (allowFractional) {
      shares = allocatedAmountPerCompany / price;
      cost = allocatedAmountPerCompany;
    } else {
      shares = Math.floor(allocatedAmountPerCompany / price);
      cost = shares * price;
    }

    return {
      ...company,
      shares: shares,
      cost: cost,
      remainder: allocatedAmountPerCompany - cost
    };
  });

  const totalUsed = results.reduce((acc, curr) => acc + curr.cost, 0);
  const totalRemaining = totalInvestment - totalUsed;

  return (
    <div className="app-container">
      <header className="app-header animate-fade-in">
        <h1 className="gradient-text">Portfolio Allocator</h1>
        <p className="subtitle">Smartly distribute your capital across your favorite stocks.</p>
      </header>

      <main className="main-grid animate-fade-in">
        {/* Controls Section */}
        <section className="glass-panel inputs-section">
          <h2>1. Investment Settings</h2>

          <div className="input-group">
            <label>Total Investment ($)</label>
            <input
              type="number"
              className="input-field big-input"
              value={totalInvestment}
              onChange={(e) => setTotalInvestment(parseFloat(e.target.value) || 0)}
              min="0"
            />
          </div>

          <div className="toggles">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={allowFractional}
                onChange={(e) => setAllowFractional(e.target.checked)}
              />
              <span className="checkmark"></span>
              Allow Fractional Shares
            </label>
          </div>

          <div className="divider"></div>

          <h2>2. Companies</h2>
          <div className="companies-list">
            {companies.map((company, index) => (
              <div key={company.id} className="company-row">
                <div className="row-number">{index + 1}</div>
                <input
                  type="text"
                  placeholder="Symbol (e.g. AAPL)"
                  className="input-field symbol-input"
                  value={company.symbol}
                  onChange={(e) => handleUpdateCompany(company.id, 'symbol', e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Price ($)"
                  className="input-field price-input"
                  value={company.price}
                  onChange={(e) => handleUpdateCompany(company.id, 'price', e.target.value)}
                />
                <button
                  className="btn-icon"
                  onClick={() => handleRemoveCompany(company.id)}
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button className="btn-secondary full-width" onClick={handleAddCompany}>
            + Add Company
          </button>
        </section>

        {/* Results Section */}
        <section className="glass-panel results-section">
          <h2>3. Allocation Strategy</h2>
          <p className="info-text">
            Distributing <strong>{formatCurrency(totalInvestment)}</strong> equally across {companies.length} companies.
            Each gets target: <strong>{formatCurrency(allocatedAmountPerCompany)}</strong>.
          </p>

          <div className="results-list">
            {results.map((r) => (
              <div key={r.id} className="result-card">
                <div className="result-header">
                  <span className="stock-symbol">{r.symbol || '---'}</span>
                  <span className="stock-price">@ {r.price ? formatCurrency(r.price) : '$0.00'}</span>
                </div>
                <div className="result-body">
                  <div className="metric">
                    <span className="label">Shares to Buy</span>
                    <span className="value highlight">
                      {allowFractional ? r.shares.toFixed(4) : r.shares}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="label">Cost</span>
                    <span className="value">{formatCurrency(r.cost)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="summary-footer">
            <div className="summary-item">
              <span>Total Invested</span>
              <span className="success">{formatCurrency(totalUsed)}</span>
            </div>
            <div className="summary-item">
              <span>Uninvested Cash</span>
              <span className="warning">{formatCurrency(totalRemaining)}</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
