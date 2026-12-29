'use client';

import { useEffect, useState } from 'react';
import {
  Search,
  Star,
  UserRound,
  ShieldCheck
} from 'lucide-react';

type Mentor = {
  id: string;
  display_name: string;
  headline: string | null;
  bio: string | null;
  expertise: string[] | null;
  languages: string[] | null;
  status: string;
  identity_verified: boolean;
  safeguarding_verified: boolean;
};

type Review = {
  id: string;
  rating: number;
  body: string;
  created_at: string;
  profiles: {
    id: string;
    display_name: string;
    avatar_url: string | null;
    country: string | null;
  } | null;
};

export default function MentorMarketplace() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Mentor | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState<number | null>(null);
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(
    pageNum = 1,
    append = false
  ) {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/mentor?page=${pageNum}&limit=20`,
        { cache: 'no-store' }
      );

      const result = await response.json();

      if (!response.ok) {
        setError(
          result.error || 'Could not load mentors.'
        );
        return;
      }

      const found: Mentor[] = result.data || [];

      setMentors(previous =>
        append
          ? [...previous, ...found]
          : found
      );

      setPage(pageNum);
      setHasMore(
        Boolean(result.pagination?.has_more)
      );
    } catch {
      setError('Could not connect to the mentor network.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!selected) return;

    setReviews([]);
    setRating(null);
    setCount(0);
    setMessage('');

    let active = true;

    async function loadReviews() {
      try {
        const response = await fetch(
          `/api/reviews?mentor_id=${selected?.id}`
        );

        const result = await response.json();

        if (active && response.ok) {
          setReviews(result.data || []);
          setRating(result.average_rating ?? null);
          setCount(result.review_count || 0);
        }
      } catch {
        // Keep the mentor profile available.
      }
    }

    void loadReviews();

    return () => {
      active = false;
    };
  }, [selected]);

  async function reportReview(id: string) {
    const reason = window.prompt(
      'Why are you reporting this review?'
    );

    if (!reason) return;

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          target_type: 'review',
          target_id: id,
          reason
        })
      });

      const result = await response.json();

      setMessage(
        response.ok
          ? 'Review reported for moderation.'
          : result.error || 'Could not report review.'
      );
    } catch {
      setMessage('Could not connect to the report service.');
    }
  }

  const normalizedQuery = query.trim().toLowerCase();

  const filteredMentors = mentors.filter(mentor => {
    const searchable = [
      mentor.display_name,
      mentor.headline,
      mentor.bio,
      ...(mentor.expertise || []),
      ...(mentor.languages || [])
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });

  return (
    <section
      className="section container"
      id="mentors"
    >
      <div className="section-head">
        <div>
          <div className="section-kicker">
            People to learn from
          </div>

          <h2>Find your mentor</h2>
        </div>

        <p>
          Explore verified public mentor profiles
          from the worldwide AventIQ network.
          Profiles appear only after approval
          and safeguarding checks.
        </p>
      </div>

      <div className="mentor-layout">
        <div className="mentor-discover">
          <div className="mentor-search">
            <Search size={17} />

            <input
              value={query}
              onChange={event =>
                setQuery(event.target.value)
              }
              placeholder="Search mentors, skills or languages"
            />
          </div>

          {error && (
            <div className="empty" role="alert">
              {error}

              <button
                type="button"
                className="secondary"
                onClick={() => void load()}
              >
                Retry
              </button>
            </div>
          )}

          <div className="mentor-cards">
            {filteredMentors.map(mentor => (
              <article
                className="mentor-card"
                key={mentor.id}
              >
                <div className="mentor-card-top">
                  <div className="mentor-avatar">
                    <UserRound />
                  </div>

                  <div className="mentor-price">
                    <strong>Verified mentor</strong>
                    <small>Public profile</small>
                  </div>
                </div>

                <h3>{mentor.display_name}</h3>

                <p className="mentor-headline">
                  {mentor.headline || 'Mentor'}
                </p>

                <p className="mentor-bio">
                  {mentor.bio ||
                    'No introduction available yet.'}
                </p>

                <div className="tags">
                  {(mentor.expertise || [])
                    .slice(0, 5)
                    .map(skill => (
                      <span
                        className="tag"
                        key={skill}
                      >
                        {skill}
                      </span>
                    ))}
                </div>

                <div className="mentor-guidance">
                  <ShieldCheck size={14} />
                  Identity and safeguarding verified
                </div>

                <button
                  className="primary mentor-book"
                  type="button"
                  onClick={() =>
                    setSelected(mentor)
                  }
                >
                  View mentor profile
                </button>
              </article>
            ))}

            {loading && (
              <div className="empty">
                Loading mentors...
              </div>
            )}

            {!loading &&
              !error &&
              filteredMentors.length === 0 && (
                <div className="empty">
                  {query
                    ? 'No matching mentors on this page.'
                    : 'No approved and verified mentors are available yet.'}
                </div>
              )}

            {hasMore && !loading && (
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  void load(page + 1, true)
                }
              >
                Load more mentors
              </button>
            )}
          </div>
        </div>

        <aside className="profile-panel">
          <div className="profile-panel-title">
            <ShieldCheck size={19} />

            <div>
              <h3>Public mentor network</h3>

              <p>
                Only approved, verified profiles
                appear here.
              </p>
            </div>
          </div>

          {selected ? (
            <>
              <div className="mentor-avatar">
                <UserRound size={32} />
              </div>

              <h3>{selected.display_name}</h3>

              <p>{selected.headline}</p>
              <p>{selected.bio}</p>

              <h4>Expertise</h4>

              <div className="tags">
                {(selected.expertise || []).map(
                  skill => (
                    <span
                      className="tag"
                      key={skill}
                    >
                      {skill}
                    </span>
                  )
                )}
              </div>

              <h4>Languages</h4>

              <p>
                {selected.languages?.length
                  ? selected.languages.join(', ')
                  : 'Not specified'}
              </p>

              <div className="mentor-guidance">
                <ShieldCheck size={16} />
                Identity verified · Safeguarding verified
              </div>

              <div className="review-average">
                <Star size={15} />

                {rating === null
                  ? 'No ratings yet'
                  : `${rating.toFixed(1)} / 5`}

                {' · '}
                {count} approved reviews
              </div>

              {reviews.map(review => (
                <article
                  className="review"
                  key={review.id}
                >
                  <div className="review-head">
                    <strong>
                      {review.profiles ? (
                        <a
                          href={`/members/${review.profiles.id}`}
                        >
                          {review.profiles.display_name}
                        </a>
                      ) : (
                        'AventIQ member'
                      )}
                    </strong>

                    <span>
                      {'★'.repeat(review.rating)}
                      {' · '}
                      {new Date(
                        review.created_at
                      ).toLocaleDateString()}
                    </span>
                  </div>

                  <p>{review.body}</p>

                  <button
                    type="button"
                    className="report-link"
                    onClick={() =>
                      void reportReview(review.id)
                    }
                  >
                    Report review
                  </button>
                </article>
              ))}

              <p>
                Guidance should take place through
                approved, supervised programs.
                Private individual sessions are
                not available here.
              </p>

              {message && (
                <small role="status">
                  {message}
                </small>
              )}

              <button
                type="button"
                className="secondary"
                onClick={() => setSelected(null)}
              >
                Back to mentors
              </button>
            </>
          ) : (
            <a className="primary" href="/profile">
              Edit your profile
            </a>
          )}
        </aside>
      </div>
    </section>
  );
}
