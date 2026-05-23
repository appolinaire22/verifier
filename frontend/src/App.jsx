import { useState, useEffect } from 'react'
import axios from 'axios'

const initialFormState = {
  full_name: '',
  location: '',
  email: '',
}

export default function App() {
  const [formData, setFormData] = useState(initialFormState)
  const [users, setUsers] = useState([]) // Stores list of users
  const [editingId, setEditingId] = useState(null) // Tracks if we are editing
  const [status, setStatus] = useState({ type: '', message: '' })
  const [isLoading, setIsLoading] = useState(false)

  // Fetch users when component mounts
  useEffect(() => {
    fetchUsers()
  }, [])

  // Auto-hide status message
  useEffect(() => {
    if (status.message) {
      const timer = setTimeout(() => setStatus({ type: '', message: '' }), 5000)
      return () => clearTimeout(timer)
    }
  }, [status.message])

  // --- API FUNCTIONS ---

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:3001/users')
      setUsers(response.data)
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsLoading(true)
    setStatus({ type: '', message: '' })

    try {
      if (editingId) {
        // UPDATE EXISTING USER
        await axios.put(`http://localhost:3001/users/${editingId}`, formData)
        setStatus({ type: 'success', message: 'User updated successfully!' })
      } else {
        // CREATE NEW USER
        await axios.post('http://localhost:3001/users', formData)
        setStatus({ type: 'success', message: 'User created successfully!' })
      }
      
      resetForm()
      fetchUsers() // Refresh the list
    } catch (error) {
      const message = error.response?.data?.error || 'Something went wrong.'
      setStatus({ type: 'error', message })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (user) => {
    setFormData({
      full_name: user.full_name,
      location: user.location,
      email: user.email
    })
    setEditingId(user.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return

    try {
      await axios.delete(`http://localhost:3001/users/${id}`)
      setStatus({ type: 'success', message: 'User deleted.' })
      fetchUsers() // Refresh the list
    } catch (error) {
      setStatus({ type: 'error', message: 'Could not delete user.' })
    }
  }

  const resetForm = () => {
    setFormData(initialFormState)
    setEditingId(null)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  return (
    <main className="min-h-screen bg-stone-100 px-4 py-10 text-stone-900 font-sans">
      <section className="mx-auto w-full max-w-4xl">
        
        {/* --- FORM SECTION --- */}
        <div className="rounded-[2rem] border-4 border-black bg-amber-50 p-6 shadow-[10px_10px_0_0_#000] mb-12 sm:p-8">
          <div className="mb-8 space-y-3 text-left">
            <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
              {editingId ? 'Edit User' : 'User Registration'}
            </h1>
            <p className="text-stone-700">
              {editingId ? 'Update the details below.' : 'Enter details to create a new record.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            {['full_name', 'location', 'email'].map((field) => (
              <div key={field} className="space-y-2">
                <label htmlFor={field} className="text-sm font-bold uppercase tracking-wide capitalize">
                  {field.replace('_', ' ')}
                </label>
                <input
                  id={field}
                  name={field}
                  type={field === 'email' ? 'email' : 'text'}
                  value={formData[field]}
                  onChange={handleChange}
                  placeholder={`Enter ${field.replace('_', ' ')}`}
                  className="w-full rounded-2xl border-4 border-black bg-white px-4 py-3 text-base font-medium outline-none transition-transform focus:-translate-y-1 focus:shadow-[6px_6px_0_0_#000]"
                />
              </div>
            ))}

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 rounded-2xl border-4 border-black bg-fuchsia-400 px-5 py-4 text-lg font-black uppercase tracking-wider text-black shadow-[6px_6px_0_0_#000] transition-transform hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? 'Saving...' : (editingId ? 'Update User' : 'Create User')}
              </button>
              
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-2xl border-4 border-black bg-stone-300 px-6 py-4 text-lg font-bold uppercase tracking-wider text-black shadow-[4px_4px_0_0_#000] hover:bg-stone-400"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {status.message && (
            <div className={`mt-6 rounded-2xl border-4 border-black px-4 py-3 text-left text-sm font-bold ${status.type === 'success' ? 'bg-lime-300' : 'bg-red-300'}`}>
              {status.message}
            </div>
          )}
        </div>

        {/* --- LIST SECTION --- */}
        <div>
          <h2 className="mb-6 text-2xl font-black uppercase tracking-widest text-stone-800">
            User List ({users.length})
          </h2>
          
          <div className="grid gap-4 md:grid-cols-2">
            {users.map((user) => (
              <div 
                key={user.id} 
                className="flex flex-col justify-between rounded-2xl border-4 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] transition-transform hover:-translate-y-1"
              >
                <div className="mb-4">
                  <h3 className="text-xl font-bold">{user.full_name}</h3>
                  <p className="text-stone-500 font-medium">{user.location}</p>
                  <p className="text-sm text-stone-400 mt-1">{user.email}</p>
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(user)}
                    className="flex-1 rounded-xl border-2 border-black bg-yellow-300 py-2 font-bold uppercase text-sm shadow-[3px_3px_0_0_#000] hover:bg-yellow-400 active:translate-y-1 active:shadow-none"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="flex-1 rounded-xl border-2 border-black bg-red-300 py-2 font-bold uppercase text-sm shadow-[3px_3px_0_0_#000] hover:bg-red-400 active:translate-y-1 active:shadow-none"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            
            {users.length === 0 && (
              <div className="col-span-2 rounded-2xl border-4 border-dashed border-stone-400 bg-stone-50 p-10 text-center font-bold text-stone-500">
                No users found. Add one above!
              </div>
            )}
          </div>
        </div>

      </section>
    </main>
  )
}