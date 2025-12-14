import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { SystemusersService } from './generated/services/SystemusersService';
import type { Systemusers } from './generated/models/SystemusersModel';

function App() {
  const [count, setCount] = useState(0);
  const [users, setUsers] = useState<Systemusers[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <>
      <div>
         <div>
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
        </div>
    </>
  )
}

export default App
