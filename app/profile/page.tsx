
'use client';

import { useState } from 'react';

export default function ProfilePage() {
  const [form, setForm] = useState({
    display_name: '',
    headline: '',
    bio: '',
    country: '',
    avatar_url: '',
    portfolio_url: '',
    skills: '',
    guidance_topics: '',
    is_public: false
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  function update(field: string, value: string) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          is_public: false,
          skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
          guidance_topics: form.guidance_topics
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Could not save profile.');
      }

      setMessage('Profile saved successfully!');
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="site-shell container" style={{ paddingTop: 60, paddingBottom: 80 }}>
      <div className="section-head">
        <div>
          <div className="section-kicker">YOUR AVENTIQ ACCOUNT</div>
          <h1>Edit your profile</h1>
        </div>
        <p>Share your interests, experience and professional background.</p>
      </div>

      <form
        onSubmit={saveProfile}
        className="profile-form"
        style={{ maxWidth: 650, margin: '35px auto' }}
      >
        <label>
          Display name
          <input
            required
            minLength={2}
            maxLength={80}
            value={form.display_name}
            onChange={e => update('display_name', e.target.value)}
            placeholder="Your name"
          />
        </label>

        <label>
          Headline
          <input
            maxLength={140}
            value={form.headline}
            onChange={e => update('headline', e.target.value)}
            placeholder="Student interested in technology"
          />
        </label>

        <label>
          About you
          <textarea
            maxLength={2000}
            rows={5}
            value={form.bio}
            onChange={e => update('bio', e.target.value)}
            placeholder="Tell us about your interests and goals..."
          />
        </label>

        <label>
          Country
          <input
            maxLength={80}
            value={form.country}
            onChange={e => update('country', e.target.value)}
            placeholder="Your country"
          />
        </label>

        <label>
          Skills (comma separated)
          <input
            value={form.skills}
            onChange={e => update('skills', e.target.value)}
            placeholder="Research, Python, Writing"
          />
        </label>

        <label>
          Guidance interests (comma separated)
          <input
            value={form.guidance_topics}
            onChange={e => update('guidance_topics', e.target.value)}
            placeholder="Scholarships, Research, Career planning"
          />
        </label>

        <label>
          Avatar image URL (optional)
          <input
            type="url"
            value={form.avatar_url}
            onChange={e => update('avatar_url', e.target.value)}
            placeholder="https://example.com/image.jpg"
          />
        </label>

        <label>
          Portfolio URL (optional)
          <input
            type="url"
            value={form.portfolio_url}
            onChange={e => update('portfolio_url', e.target.value)}
            placeholder="https://example.com"
          />
        </label>

        <button className="primary" type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Profile'}
        </button>

        {message && <p role="status">{message}</p>}

        <p>
          Your profile is saved privately. Public mentor profiles require
          eligibility checks and approval.
        </p>
      </form>

      <a href="/#mentors" className="secondary">
        ← Back to mentors
      </a>
    </main>
  );
}
