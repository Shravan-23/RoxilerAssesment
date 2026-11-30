import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import Navbar from '../../components/Navbar';

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/admin/users/${id}`)
      .then((res) => setUser(res.data.user))
      .catch((err) =>
        setError(err.response?.data?.message || 'User not found')
      );
  }, [id]);

  return (
    <>
      <Navbar />
      <div className="page narrow">
        <p style={{ marginBottom: 10 }}>
          <Link to="/admin/users">← Back to users</Link>
        </p>
        <div className="page-head">
          <h2>User details</h2>
          <p>Full profile for this account.</p>
        </div>
        {error && <div className="err">{error}</div>}
        {user && (
          <div className="panel">
            <p>
              <strong>Name:</strong> {user.name}
            </p>
            <p>
              <strong>Email:</strong> {user.email}
            </p>
            <p>
              <strong>Address:</strong> {user.address}
            </p>
            <p>
              <strong>Role:</strong>{' '}
              <span className="role-tag">{user.role}</span>
            </p>
            {user.role === 'STORE_OWNER' && (
              <p>
                <strong>Rating:</strong>{' '}
                <span className="rating-pill">{user.rating ?? 0}</span>
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
