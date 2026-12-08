import { useState } from 'react';

export default function PhotoMealLog({ onConfirm }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function scan(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setItems([]);
    setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1200000) {
      setError('Choose a JPEG, PNG, or WebP image under 1.2 MB.');
      return;
    }
    setBusy(true);
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const response = await fetch('/api/scan-meal', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Scan failed.');
      setItems(data.items);
      if (!data.items.length) setError('No foods matched the catalog. Add them using food search.');
    } catch (failure) {
      setError(failure.message || 'Could not read this photo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details style={{ margin: '12px 0' }}>
      <summary>Capture or upload a meal photo</summary>
      <p>The photo is sent to the vision model. Check food names and estimated portions before logging.</p>
      <label>Meal photo <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={scan} disabled={busy} /></label>
      <div aria-live="polite">{busy && <p>Analyzing meal photo…</p>}{error && <p role="alert">{error}</p>}</div>
      {items.map((item, index) => (
        <div key={item.name} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '6px 0' }}>
          <span>{item.name} · {Math.round(item.cal * item.quantity)} kcal · {(item.protein * item.quantity).toFixed(1)} g protein</span>
          <label>Servings <input type="number" min="0.25" max="5" step="0.25" value={item.quantity}
            onChange={event => {
              const quantity = event.target.valueAsNumber;
              if (Number.isFinite(quantity) && quantity >= 0.25 && quantity <= 5) {
                setItems(previous => previous.map((food, i) => i === index ? { ...food, quantity } : food));
              }
            }} /></label>
          <button type="button" onClick={() => setItems(previous => previous.filter((_, i) => i !== index))}>Remove</button>
        </div>
      ))}
      {items.length > 0 && <button type="button" onClick={() => { onConfirm(items); setItems([]); }}>Log reviewed foods</button>}
    </details>
  );
}
