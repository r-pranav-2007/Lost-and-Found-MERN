import { useEffect } from 'react';

// Sets the browser tab title, e.g. "Dashboard · FindIt"
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · FindIt` : 'FindIt – Campus Lost & Found Hub';
  }, [title]);
}
