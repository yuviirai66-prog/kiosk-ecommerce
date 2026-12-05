import { LinkButton } from './Button.jsx';

export default function EmptyState({ face = '🫙', title, text, actionTo, actionLabel }) {
  return (
    <div className="empty">
      <span className="face" aria-hidden="true">{face}</span>
      <h3>{title}</h3>
      <p className="muted">{text}</p>
      {actionTo && <LinkButton to={actionTo}>{actionLabel}</LinkButton>}
    </div>
  );
}
