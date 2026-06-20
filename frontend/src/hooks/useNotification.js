import { useState, useCallback } from 'react';

export function useNotification(durationMs = 3200) {
  const [notification, setNotification] = useState(null); // { msg, type }

  const notify = useCallback(
    (msg, type = 'success') => {
      setNotification({ msg, type });
      setTimeout(() => setNotification(null), durationMs);
    },
    [durationMs]
  );

  return { notification, notify };
}
