import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { SystemusersService } from './generated/services/SystemusersService';
import type { Systemusers } from './generated/models/SystemusersModel';
import { Cree0_superheroes_testsService } from './generated/services/Cree0_superheroes_testsService';
import type { Cree0_superheroes_tests } from './generated/models/Cree0_superheroes_testsModel';

interface SuperheroFormData {
  cree0_heroname: string;
  cree0_realname: string;
  cree0_superpower: string;
  cree0_origin: string;
  cree0_firstappearanceyear: string;
}

function App() {
  const [count, setCount] = useState(0);
  const [users, setUsers] = useState<Systemusers[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [superheroes, setSuperheroes] = useState<Cree0_superheroes_tests[]>([])
  const [superheroesLoading, setSuperheroesLoading] = useState<boolean>(false)
  const [superheroesError, setSuperheroesError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
   const [formData, setFormData] = useState<SuperheroFormData>({
    cree0_heroname: '',
    cree0_realname: '',
    cree0_superpower: '',
    cree0_origin: '',
    cree0_firstappearanceyear: '',
  })
   const [formLoading, setFormLoading] = useState<boolean>(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState<boolean>(false)

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({
      cree0_heroname: '',
      cree0_realname: '',
      cree0_superpower: '',
      cree0_origin: '',
      cree0_firstappearanceyear: '',
    })
    setFormError(null)
  }

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await SystemusersService.getAll()
        if (result.data) {
          const users = result.data
          console.log(`Retrieved ${users.length} accounts`)
          setUsers(users);
        }
      } catch (err) {
        console.error('Failed to retrieve users:', err)
        setError('Failed to retrieve users')
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

    useEffect(() => {
    const fetchSuperheroes = async () => {
      setSuperheroesLoading(true)
      setSuperheroesError(null)
      try {
        const result = await Cree0_superheroes_testsService.getAll()
        if (result.data) {
          console.log(`Retrieved ${result.data.length} superheroes`)
          setSuperheroes(result.data)
        }
      } catch (err) {
        console.error('Failed to retrieve superheroes:', err)
        setSuperheroesError('Failed to retrieve superheroes')
      } finally {
        setSuperheroesLoading(false)
      }
    }
    fetchSuperheroes()
  }, [])

   const handleOpenForm = (hero?: Cree0_superheroes_tests) => {
    if (hero) {
      setEditingId(hero.cree0_superheroes_testid)
      setFormData({
        cree0_heroname: hero.cree0_heroname || '',
        cree0_realname: hero.cree0_realname || '',
        cree0_superpower: hero.cree0_superpower || '',
        cree0_origin: hero.cree0_origin || '',
        cree0_firstappearanceyear: hero.cree0_firstappearanceyear || '',
      })
    } else {
      setEditingId(null)
      setFormData({
        cree0_heroname: '',
        cree0_realname: '',
        cree0_superpower: '',
        cree0_origin: '',
        cree0_firstappearanceyear: '',
      })
    }
    setShowForm(true)
    setFormError(null)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this superhero?')) {
      return
    }

    try {
      await Cree0_superheroes_testsService.delete(id)
      console.log('Superhero deleted successfully')
      setSuperheroes(superheroes.filter((hero) => hero.cree0_superheroes_testid !== id))
    } catch (err) {
      console.error('Failed to delete superhero:', err)
      alert('Failed to delete superhero')
    }
  }
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.cree0_heroname.trim()) {
      setFormError('Name is required')
      return
    }

    setFormLoading(true)
    setFormError(null)

    try {
      if (editingId) {
        // Update
        const result = await Cree0_superheroes_testsService.update(editingId, formData)
        if (result.success || !result.error) {
          console.log('Superhero updated successfully')
          const updatedSuperheroes = superheroes.map((hero) =>
            hero.cree0_superheroes_testid === editingId
              ? { ...hero, ...formData }
              : hero
          )
          setSuperheroes(updatedSuperheroes)
          handleCloseForm()
        }
      } else {
        // Create
        const result = await Cree0_superheroes_testsService.create(formData as any)
        if (result.data) {
          console.log('Superhero created successfully')
          setSuperheroes([...superheroes, result.data])
          handleCloseForm()
        }
      }
    } catch (err) {
      console.error('Failed to save superhero:', err)
      setFormError('Failed to save superhero')
    } finally {
      setFormLoading(false)
    }
  }

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }


  return (
    <>
      <div>
        <div style={{display:"none"}}>
        <h2>System Users</h2>
        {loading && <p>Loading users…</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {!loading && !error && (
          <ul>
            {users.map((u) => (
              <li key={u.systemuserid}>
                {u.fullname || u.identityid || 'Unknown User'}
              </li>
            ))}
          </ul>
        )}
      </div>
 <div>
        <h2 style={{ color: 'black' }}>Superheroes</h2>
        <button onClick={() => handleOpenForm()} style={{ marginBottom: '16px', padding: '8px 16px' }}>
          + Create Superhero
        </button>
        {superheroesLoading && <p>Loading superheroes…</p>}
        {superheroesError && <p style={{ color: 'red' }}>{superheroesError}</p>}
        {!superheroesLoading && !superheroesError && superheroes.length > 0 && (
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr style={{ backgroundColor: '#f0f0f0', borderBottom: '2px solid #333' }}>
                <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left', color: 'black' }}>Name</th>
                <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left', color: 'black' }}>Real Name</th>
                <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left', color: 'black' }}>Power</th>
                <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left', color: 'black' }}>Origin</th>
                <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left', color: 'black' }}>First Appear Year</th>
                <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center', color: 'black' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {superheroes.map((hero) => (
                <tr key={hero.cree0_superheroes_testid} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{hero.cree0_heroname}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{hero.cree0_realname || '-'}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{hero.cree0_superpower || '-'}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{hero.cree0_origin || '-'}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{hero.cree0_firstappearanceyear || '-'}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>
                    <button
                      onClick={() => handleOpenForm(hero)}
                      style={{
                        marginRight: '8px',
                        padding: '4px 12px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(hero.cree0_superheroes_testid)}
                      style={{
                        padding: '4px 12px',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!superheroesLoading && !superheroesError && superheroes.length === 0 && (
          <p>No superheroes found.</p>
        )}

        {showForm && (
          <div
            style={{
              marginTop: '24px',
              padding: '16px',
              backgroundColor: '#f9f9f9',
              border: '1px solid #ddd',
              borderRadius: '4px',
            }}
          >
            <h3 style={{ color: 'black' }}>{editingId ? 'Edit Superhero' : 'Create Superhero'}</h3>
            {formError && <p style={{ color: 'red' }}>{formError}</p>}
            <form onSubmit={handleSubmitForm}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', color: 'black' }}>
                  Name <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="text"
                  name="cree0_heroname"
                  value={formData.cree0_heroname}
                  onChange={handleFormChange}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', color: 'black' }}>Real Name</label>
                <input
                  type="text"
                  name="cree0_realname"
                  value={formData.cree0_realname}
                  onChange={handleFormChange}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', color: 'black' }}>Power</label>
                <input
                  type="text"
                  name="cree0_superpower"
                  value={formData.cree0_superpower}
                  onChange={handleFormChange}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', color: 'black' }}>Origin</label>
                <input
                  type="text"
                  name="cree0_origin"
                  value={formData.cree0_origin}
                  onChange={handleFormChange}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', color: 'black' }}>First Appear Year</label>
                <input
                  type="text"
                  name="cree0_firstappearanceyear"
                  value={formData.cree0_firstappearanceyear}
                  onChange={handleFormChange}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <button
                  type="submit"
                  disabled={formLoading}
                  style={{
                    marginRight: '8px',
                    padding: '8px 16px',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: formLoading ? 'not-allowed' : 'pointer',
                    opacity: formLoading ? 0.6 : 1,
                  }}
                >
                  {formLoading ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={formLoading}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

        </div>
    </>
  )
}

export default App
