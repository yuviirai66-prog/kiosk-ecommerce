import { ORDER_STEPS } from '../utils/format.js';
import { CheckIcon } from './Icons.jsx';

export default function OrderTimeline({ status }) {
  if (status === 'Cancelled') {
    return <div className="alert">This order was cancelled.</div>;
  }
  const idx = ORDER_STEPS.indexOf(status);
  return (
    <div className="timeline">
      {ORDER_STEPS.map((s, i) => (
        <div key={s} className={`t-step ${i < idx || status === 'Delivered' ? 'done' : ''} ${i === idx && status !== 'Delivered' ? 'now' : ''}`}>
          <div className="t-dot">{i <= idx && <CheckIcon />}</div>
          {s}
        </div>
      ))}
    </div>
  );
}
