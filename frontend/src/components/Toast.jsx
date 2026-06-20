import Icon from './Icon';
import { G } from '../lib/constants';

export default function Toast({ notification }) {
  if (!notification) return null;
  const isError = notification.type === 'error';

  return (
    <div className="fade-in" style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
      background: isError ? '#1a0a0a' : G.surface,
      border: `1px solid ${isError ? G.red : G.accent}`,
      borderRadius: 10, padding: '12px 18px',
      display: 'flex', alignItems: 'center', gap: 10,
      boxShadow: '0 8px 32px rgba(0,0,0,.5)',
      color: G.textPrimary, maxWidth: 380, fontSize: 13, fontWeight: 500,
    }}>
      <Icon name={isError ? 'info' : 'check'} size={14} color={isError ? G.red : G.green} />
      {notification.msg}
    </div>
  );
}
