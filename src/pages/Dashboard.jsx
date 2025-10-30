import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import { Wallet, PlusCircle, TrendingUp, TrendingDown, Calendar, Filter, Edit2, Trash2, LogOut, User as UserIcon } from 'lucide-react'
import '../App.css'

function Dashboard() {
  const { user, logout, getToken } = useAuth()
  const [expenses, setExpenses] = useState([])
  const [stats, setStats] = useState({ totalExpenses: 0, thisMonthTotal: 0, averageExpense: 0, totalTransactions: 0 })
  const [showModal, setShowModal] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [filter, setFilter] = useState({
    month: '',
    year: '',
    category: ''
  })
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  })

  // Load expenses from backend
  useEffect(() => {
    loadExpenses()
    loadStats()
  }, [])

  // Refresh stats when filter changes
  useEffect(() => {
    loadStats()
  }, [filter])

  const loadExpenses = async () => {
    try {
      setLoading(true)
      const token = getToken()
      const data = await api.getExpenses(token)
      setExpenses(data)
      const uniqueCategories = [...new Set(data.map(exp => exp.category))]
      setCategories(uniqueCategories)
    } catch (error) {
      console.error('Failed to load expenses:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const token = getToken()
      const month = filter.month ? parseInt(filter.month) + 1 : null
      const year = filter.year ? parseInt(filter.year) : null
      const category = filter.category || null
      const statsData = await api.getStats(token, month, year, category)
      setStats(statsData)
    } catch (error) {
      console.error('Failed to load stats:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title || !formData.amount || !formData.category) {
      return
    }

    try {
      const token = getToken()
      const expenseData = {
        title: formData.title,
        amount: parseFloat(formData.amount),
        category: formData.category,
        date: formData.date
      }

      if (editingExpense) {
        await api.updateExpense(editingExpense.id, expenseData, token)
      } else {
        await api.createExpense(expenseData, token)
      }

      await loadExpenses()
      await loadStats()

      // Reset form
      setFormData({
        title: '',
        amount: '',
        category: '',
        date: new Date().toISOString().split('T')[0]
      })
      setShowModal(false)
      setEditingExpense(null)
    } catch (error) {
      console.error('Failed to save expense:', error)
      alert('Failed to save expense')
    }
  }

  const handleEdit = (expense) => {
    setEditingExpense(expense)
    setFormData({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        const token = getToken()
        await api.deleteExpense(id, token)
        await loadExpenses()
        await loadStats()
      } catch (error) {
        console.error('Failed to delete expense:', error)
        alert('Failed to delete expense')
      }
    }
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilter(prev => ({ ...prev, [name]: value }))
  }

  const clearFilters = () => {
    setFilter({ month: '', year: '', category: '' })
  }

  const expenseCategories = [
    { name: 'Food', color: '#ef4444' },
    { name: 'Transport', color: '#3b82f6' },
    { name: 'Shopping', color: '#8b5cf6' },
    { name: 'Bills', color: '#f59e0b' },
    { name: 'Health', color: '#10b981' },
    { name: 'Entertainment', color: '#ec4899' },
    { name: 'Education', color: '#06b6d4' },
    { name: 'Other', color: '#64748b' }
  ]

  // Get current year and month options for filter
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
      }}>
        <div style={{ textAlign: 'center', color: '#cbd5e1' }}>
          <div style={{ 
            width: '50px', 
            height: '50px', 
            border: '4px solid #334155',
            borderTopColor: '#6366f1',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p>Loading expenses...</p>
        </div>
      </div>
    )
  }

  const filteredExpenses = expenses.filter(expense => {
    const date = new Date(expense.date)
    
    if (filter.month !== '') {
      if (date.getMonth() !== parseInt(filter.month)) return false
    }
    
    if (filter.year !== '') {
      if (date.getFullYear() !== parseInt(filter.year)) return false
    }
    
    if (filter.category !== '') {
      if (expense.category !== filter.category) return false
    }
    
    return true
  })

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <Wallet size={32} />
            <h1>Expense Tracker</h1>
          </div>
          <div className="header-actions">
            <div className="user-info">
              <UserIcon size={20} />
              <span>{user?.name}</span>
            </div>
            <button className="btn btn-primary" onClick={() => {
              setShowModal(true)
              setEditingExpense(null)
              setFormData({
                title: '',
                amount: '',
                category: '',
                date: new Date().toISOString().split('T')[0]
              })
            }}>
              <PlusCircle size={20} />
              Add Expense
            </button>
            <button className="btn btn-secondary" onClick={() => {
              if (window.confirm('Are you sure you want to logout?')) {
                logout()
              }
            }}>
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon income">
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-label">Total Expenses</p>
              <h2 className="stat-value">₹{stats.totalExpenses.toFixed(2)}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon expenses">
              <TrendingDown size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-label">This Month</p>
              <h2 className="stat-value">₹{stats.thisMonthTotal.toFixed(2)}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon avg">
              <Wallet size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-label">Average Expense</p>
              <h2 className="stat-value">₹{stats.averageExpense.toFixed(2)}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon count">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-label">Total Transactions</p>
              <h2 className="stat-value">{stats.totalTransactions}</h2>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-header">
            <h2>Expense History</h2>
            <div className="filter-buttons">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowFilterModal(true)}
              >
                <Filter size={18} />
                Filter
              </button>
              {(filter.month || filter.year || filter.category) && (
                <button 
                  className="btn btn-clear"
                  onClick={clearFilters}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Expense List */}
        <div className="expense-list">
          {filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <Wallet size={64} />
              <h3>No expenses found</h3>
              <p>Start by adding your first expense</p>
            </div>
          ) : (
            filteredExpenses.map(expense => {
              const categoryColor = expenseCategories.find(cat => cat.name === expense.category)?.color || '#64748b'
              const date = new Date(expense.date)
              
              return (
                <div key={expense.id} className="expense-item">
                  <div className="expense-indicator" style={{ backgroundColor: categoryColor }}></div>
                  <div className="expense-content">
                    <div className="expense-header">
                      <h3>{expense.title}</h3>
                      <span className="expense-amount">₹{expense.amount.toFixed(2)}</span>
                    </div>
                    <div className="expense-details">
                      <span className="expense-category" style={{ color: categoryColor }}>
                        {expense.category}
                      </span>
                      <span className="expense-date">
                        {date.toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="expense-actions">
                    <button 
                      className="btn-icon"
                      onClick={() => handleEdit(expense)}
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      className="btn-icon danger"
                      onClick={() => handleDelete(expense.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingExpense ? 'Edit Expense' : 'Add New Expense'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Expense Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Grocery Shopping"
                  required
                />
              </div>

              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="">Select a category</option>
                  {expenseCategories.map(cat => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingExpense ? 'Update' : 'Add'} Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="modal-overlay" onClick={() => setShowFilterModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Filter Expenses</h2>
            <div className="form-group">
              <label>Month</label>
              <select
                name="month"
                value={filter.month}
                onChange={handleFilterChange}
              >
                <option value="">All Months</option>
                <option value="0">January</option>
                <option value="1">February</option>
                <option value="2">March</option>
                <option value="3">April</option>
                <option value="4">May</option>
                <option value="5">June</option>
                <option value="6">July</option>
                <option value="7">August</option>
                <option value="8">September</option>
                <option value="9">October</option>
                <option value="10">November</option>
                <option value="11">December</option>
              </select>
            </div>

            <div className="form-group">
              <label>Year</label>
              <select
                name="year"
                value={filter.year}
                onChange={handleFilterChange}
              >
                <option value="">All Years</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={filter.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={clearFilters}
              >
                Clear Filters
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={() => setShowFilterModal(false)}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
