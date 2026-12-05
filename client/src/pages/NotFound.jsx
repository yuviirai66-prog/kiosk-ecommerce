import { LinkButton } from '../components/Button.jsx';

export default function NotFound() {
  return (
    <div className="page container nf">
      <div className="big">404</div>
      <h2 style={{ margin: '1rem 0 .6rem' }}>This aisle doesn’t exist.</h2>
      <p className="muted" style={{ margin: '0 auto 1.6rem' }}>The page you’re looking for moved, or the link has a typo.</p>
      <LinkButton to="/" size="lg">Back to the shop</LinkButton>
    </div>
  );
}
