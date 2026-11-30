import { useEffect, useState } from 'react';
import api from '../../api';
import Navbar from '../../components/Navbar';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/owner/dashboard')
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load dashboard')
      );
  }, []);

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-head">
          <h2>Your store</h2>
          <p>See how people rated your shop and who left feedback.</p>
        </div>
        {error && <div className="err">{error}</div>}
        {data && (
          <>
            {data.store ? (
              <div className="stat-row">
                <div className="stat">
                  <span>Store name</span>
                  <strong className="store-name">{data.store.name}</strong>
                </div>
                <div className="stat">
                  <span>Average rating</span>
                  <strong>{data.averageRating}</strong>
                </div>
              </div>
            ) : (
              <p className="muted">{data.message}</p>
            )}

            <h3 className="section-title">People who rated you</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.raters || []).map((r) => (
                    <tr key={r.ratingId}>
                      <td>{r.user?.name}</td>
                      <td>{r.user?.email}</td>
                      <td>{r.user?.address}</td>
                      <td>
                        <span className="rating-pill">{r.rating}</span>
                      </td>
                    </tr>
                  ))}
                  {!data.raters?.length && (
                    <tr className="empty-row">
                      <td colSpan={4}>No ratings yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
