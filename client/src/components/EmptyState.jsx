// Friendly message (with a tiny cat) when the list has nothing to show.
const COPY = {
  none: { mood: 'sleepy', title: 'Nothing here yet', text: 'Add your first todo above to get started.' },
  active: { mood: 'happy', title: 'All done!', text: 'You finished everything. Nice work!' },
  completed: { mood: 'sleepy', title: 'Nothing completed yet', text: 'Tick a todo off and it will show up here.' },
  search: { mood: 'curious', title: 'No matches', text: 'Try a different word.' },
};

function CatFace({ mood }) {
  return (
    <svg className="empty-cat" viewBox="0 0 64 56" aria-hidden="true">
      <path d="M12 24 L15 6 L28 16 Z" fill="#ff9f43" />
      <path d="M52 24 L49 6 L36 16 Z" fill="#ff9f43" />
      <path d="M16 19 L17 11 L23 16 Z" fill="#ff9fb8" />
      <path d="M48 19 L47 11 L41 16 Z" fill="#ff9fb8" />
      <ellipse cx="32" cy="32" rx="22" ry="18" fill="#ff9f43" />
      <ellipse cx="32" cy="40" rx="9" ry="6.5" fill="#ffe8c8" />
      <circle cx="19" cy="38" r="3.4" fill="#ff7a9c" opacity="0.4" />
      <circle cx="45" cy="38" r="3.4" fill="#ff7a9c" opacity="0.4" />
      {mood === 'sleepy' && (
        <path d="M20 31 Q24 35 28 31 M36 31 Q40 35 44 31" fill="none" stroke="#2d3436" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'happy' && (
        <path d="M20 33 Q24 27 28 33 M36 33 Q40 27 44 33" fill="none" stroke="#2d3436" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'curious' && (
        <>
          <ellipse cx="24" cy="31" rx="3" ry="3.6" fill="#2d3436" />
          <ellipse cx="40" cy="31" rx="3" ry="3.6" fill="#2d3436" />
          <circle cx="25" cy="29.8" r="1.1" fill="#fff" />
          <circle cx="41" cy="29.8" r="1.1" fill="#fff" />
        </>
      )}
      <path d="M32 38 L29.5 36 L34.5 36 Z" fill="#ff6b8b" />
      <path d="M32 38 Q29.5 41.5 27 39.8 M32 38 Q34.5 41.5 37 39.8" fill="none" stroke="#6b3e1f" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

export default function EmptyState({ kind, query }) {
  const { mood, title, text } = COPY[kind];
  return (
    <div className="empty-state">
      <CatFace mood={mood} />
      <p className="empty-title">{title}</p>
      <p className="empty-text">{kind === 'search' ? `Nothing found for “${query}”. ${text}` : text}</p>
    </div>
  );
}
