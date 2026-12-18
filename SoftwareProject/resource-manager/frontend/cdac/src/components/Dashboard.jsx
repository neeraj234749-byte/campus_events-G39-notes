import { useState, useEffect } from 'react';

export default function Dashboard({ token, userid, onLogout }) {
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState('ALL'); // 'ALL', 'AVAILABLE', 'UNAVAILABLE'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchResources = async () => {
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/resources', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401 || response.status === 403) {
        onLogout(); // Force logout if token is invalid/expired
        return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setResources(data);
    } catch (err) {
      setError(err.message || 'Failed to load resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleToggleStatus = async (resourceId, currentAvailability) => {
    setError('');
    const newStatus = !currentAvailability;

    try {
      const response = await fetch(`http://localhost:5000/api/resources/${resourceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ availability: newStatus }),
      });

      if (response.status === 401 || response.status === 403) {
        onLogout();
        return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      // Update state locally to reflect change immediately
      setResources((prev) =>
        prev.map((item) =>
          item.resourceId === resourceId ? { ...item, availability: newStatus } : item
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update resource status.');
    }
  };

  // Filter logic
  const filteredResources = resources.filter((res) => {
    if (filter === 'AVAILABLE') return res.availability === true;
    if (filter === 'UNAVAILABLE') return res.availability === false;
    return true;
  });

  return (
    <div style={{ maxWidth: '650px', margin: '40px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ddd', paddingBottom: '10px' }}>
        <h2>Resource Management</h2>
        <div>
          <span style={{ marginRight: '15px' }}>Logged in as: <strong>{userid}</strong></span>
          <button onClick={onLogout} style={{ padding: '6px 12px', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      {error && <div style={{ color: 'red', marginTop: '15px', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '4px' }}>{error}</div>}

      {/* Filter Section */}
      <div style={{ margin: '20px 0' }}>
        <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Filter by Availability:</label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ padding: '6px' }}>
          <option value="ALL">All Resources</option>
          <option value="AVAILABLE">Available (True)</option>
          <option value="UNAVAILABLE">Unavailable (False)</option>
        </select>
      </div>

      {/* Resource Table */}
      {loading ? (
        <p>Loading resources...</p>
      ) : filteredResources.length === 0 ? (
        <p style={{ color: '#666' }}>No resources match the selected filter.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f4f4f4', borderBottom: '2px solid #ddd' }}>
              <th style={{ padding: '10px' }}>ID</th>
              <th style={{ padding: '10px' }}>Resource Name</th>
              <th style={{ padding: '10px' }}>Status</th>
              <th style={{ padding: '10px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredResources.map((res) => (
              <tr key={res.resourceId} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>{res.resourceId}</td>
                <td style={{ padding: '10px' }}>{res.resourcename}</td>
                <td style={{ padding: '10px', color: res.availability ? 'green' : 'red', fontWeight: 'bold' }}>
                  {res.availability ? 'Available (true)' : 'Unavailable (false)'}
                </td>
                <td style={{ padding: '10px' }}>
                  <button
                    onClick={() => handleToggleStatus(res.resourceId, res.availability)}
                    style={{ padding: '6px 12px', cursor: 'pointer' }}
                  >
                    Set to {res.availability ? 'False' : 'True'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
