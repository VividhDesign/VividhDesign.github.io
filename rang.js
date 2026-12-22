// Runs before first paint so a saved colour never flashes.
try { const r = localStorage.getItem('rang'); if (['rani', 'mor', 'neel', 'raat'].includes(r)) document.documentElement.dataset.rang = r; } catch { /* storage blocked */ }
