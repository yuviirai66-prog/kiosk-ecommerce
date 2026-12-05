export default function StatusBadge({ status }) {
  return <span className={`pill st-${status}`}>{status}</span>;
}
