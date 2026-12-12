
'use client';

import { useEffect, useState } from 'react';

type Application = {
  id: string;
  user_id: string;
  display_name: string;
  headline: string;
  bio: string;
  expertise: string[];
  status: string;
  identity_verified: boolean;
  safeguarding_verified: boolean;
  created_at: string;
};

export default function AdminMentorsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function loadApplications() {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/mentors');
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Could not load applications.');
      }

      setApplications(result.data || []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  return (
    <main className="site-shell container" style={{ paddingTop: 60, paddingBottom: 80 }}>
      <div className="section-kicker">AVENTIQ ADMINISTRATION</div>
      <h1>Mentor application review</h1>
      <p>Review applications and safeguarding checks before any mentor profile is approved.</p>

      {loading && <p>Loading applications...</p>}
      {message && <p role="status">{message}</p>}

      {!loading && applications.length === 0 && !message && (
        <p>No pending mentor applications found.</p>
      )}

      <div style={{ display: 'grid', gap: 20, marginTop: 30 }}>
        {applications.map(application => (
          <article
            key={application.id}
            style={{ border: '1px solid #ddd', borderRadius: 14, padding: 24 }}
          >
            <h2>{application.display_name}</h2>
            <h3>{application.headline}</h3>
            <p>{application.bio}</p>
            <p><strong>Expertise:</strong> {(application.expertise || []).join(', ')}</p>
            <p><strong>Status:</strong> {application.status}</p>
            <p><strong>Identity check:</strong> {application.identity_verified ? 'Verified' : 'Not verified'}</p>
            <p><strong>Safeguarding check:</strong> {application.safeguarding_verified ? 'Verified' : 'Not verified'}</p>
            <p>Submitted: {new Date(application.created_at).toLocaleDateString()}</p>
            <p>Approval requires appropriate adult eligibility and safeguarding checks.</p>
          </article>
        ))}
      </div>

      <button className="secondary" onClick={loadApplications} style={{ marginTop: 24 }}>
        Refresh applications
      </button>
    </main>
  );
}
