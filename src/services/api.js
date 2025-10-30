const API_BASE_URL = 'http://localhost:8080/api'

const api = {
  // Auth endpoints
  signup: async (name, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || 'Signup failed')
    }

    return response.json()
  },

  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    if (!response.ok) {
      throw new Error('Invalid credentials')
    }

    return response.json()
  },

  // Expense endpoints
  getExpenses: async (token) => {
    const response = await fetch(`${API_BASE_URL}/expenses`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('Failed to fetch expenses')
    }

    return response.json()
  },

  createExpense: async (expense, token) => {
    const response = await fetch(`${API_BASE_URL}/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(expense),
    })

    if (!response.ok) {
      throw new Error('Failed to create expense')
    }

    return response.json()
  },

  updateExpense: async (id, expense, token) => {
    const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(expense),
    })

    if (!response.ok) {
      throw new Error('Failed to update expense')
    }

    return response.json()
  },

  deleteExpense: async (id, token) => {
    const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('Failed to delete expense')
    }
  },

  getStats: async (token, month = null, year = null, category = null) => {
    const params = new URLSearchParams()
    if (month !== null) params.append('month', month)
    if (year !== null) params.append('year', year)
    if (category !== null && category !== '') params.append('category', category)

    const response = await fetch(`${API_BASE_URL}/expenses/stats?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('Failed to fetch statistics')
    }

    return response.json()
  },
}

export default api



