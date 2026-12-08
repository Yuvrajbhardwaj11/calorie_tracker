import { useState } from 'react';
import { estimateOnDevice } from './localFoodEstimate';

export default function AIFoodLookup({ onAdd }) {
  const [dish, setDish] = useState('');
  const [portion, setPortion] = useState('');
  const [result, setResult] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('local');

  async function lookup(event) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    setFeedback('');
    try {
      if (mode === 'local') {
        setFeedback('Loading or running the on-device model. The first download can take several minutes.');
        const item = await estimateOnDevice(dish.trim(), portion.trim());
        setResult(item);
        setFeedback('');
        return;
      }
      const response = await fetch('/api/estimate-food', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dish, portion }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setResult(data);
    } catch (error) {
      setFeedback(error.message || 'Could not estimate this food.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details style={{ margin: '12px 0' }}>
      <summary>Estimate a food with AI</summary>
      <form onSubmit={lookup} style={{ display: 'grid', gap: 8 }}>
        <label>Food or drink <input required maxLength={120} placeholder="e.g. Mexican street corn" value={dish} onChange={e => { setDish(e.target.value); setResult(null); }} disabled={busy} /></label>
        <label>Portion <input required maxLength={80} placeholder="e.g. 1 cob, about 170 g" value={portion} onChange={e => { setPortion(e.target.value); setResult(null); }} disabled={busy} /></label>
        <button type="button" disabled={busy || !dish.trim() || !portion.trim()} onClick={() => { setFeedback('Enter kcal and protein per stated portion from a label or another verified source.'); setResult({ name: dish.trim(), portion: portion.trim(), cal: '', protein: '', carbs: 0, fat: 0, fiber: 0, source: 'manual' }); }}>Enter nutrition manually</button>
        <label>AI mode <select value={mode} disabled={busy} onChange={e => { setMode(e.target.value); setResult(null); setFeedback(''); }}>
          <option value="local">On this device</option>
          <option value="cloud">Cloud AI</option>
        </select></label>
        {mode === 'local' && <p>Uses WebGPU. The first run downloads a large model. Review all estimates before logging.</p>}
        <button type="submit" disabled={busy}>{busy ? 'Estimating…' : 'Get estimate'}</button>
      </form>
      {feedback && <p role="alert">{feedback}</p>}
      {result && <div aria-live="polite">
        <p>{result.name} · {result.portion} · {result.source === 'manual' ? 'Manual entry' : 'AI estimate'}</p>
        <label>Calories (kcal) <input type="number" min="0" max="10000" value={result.cal}
          onChange={e => setResult({ ...result, cal: e.target.value })} /></label>
        {result.source === 'manual' ? <label>Protein (g) <input type="number" min="0" max="1000" step="any" value={result.protein} onChange={e => setResult({ ...result, protein: e.target.value })} /></label> : <p>Approx. {result.protein} g protein · {result.carbs} g carbs · {result.fat} g fat</p>}
        <button type="button" disabled={result.cal === '' || +result.cal < 0 || +result.cal > 10000 || result.protein === '' || +result.protein < 0 || +result.protein > 1000}
          onClick={() => { onAdd({ ...result, name: result.name + (result.source === 'manual' ? ' · Manual entry' : ' · AI estimate'), cal: +result.cal, protein: +result.protein, quantity: 1 }); setResult(null); }}>
          Add reviewed food
        </button>
      </div>}
    </details>
  );
}
