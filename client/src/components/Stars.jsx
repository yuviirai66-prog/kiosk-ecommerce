import { StarShape } from './Icons.jsx';

export default function Stars({ value = 0, count }) {
  const full = Math.round(value);
  return (
    <span className="row" style={{ gap: '.4rem' }} aria-label={`${value} out of 5 stars`}>
      <span className="stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <StarShape key={n} className={n <= full ? '' : 'off'} />
        ))}
      </span>
      {count !== undefined && <small className="muted">({count})</small>}
    </span>
  );
}
