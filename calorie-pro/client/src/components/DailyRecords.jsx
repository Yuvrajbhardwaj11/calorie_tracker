import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const supabase = url && key ? createClient(url, key) : null;
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function DailyRecords({ snapshot, onRestore, onSignOut, showLogin, onContinue }) {
  const [email, setEmail] = useState('');
  const [session, setSession] = useState(null);
  const currentUser = useRef(null);
  const clearTracker = useRef(onSignOut);
  useEffect(() => { clearTracker.current = onSignOut; }, [onSignOut]);
  const [date, setDate] = useState(today);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const deviceKey = 'nutritrack-day:' + date;

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      const id = next?.user?.id ?? null;
      if (currentUser.current && currentUser.current !== id) clearTracker.current();
      currentUser.current = id;
      setSession(next);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function act(action) {
    setBusy(true);
    setMessage('');
    try {
      if (action === 'signin') {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: window.location.origin + '/' },
        });
        if (error) throw error;
        setMessage('Check your email for your secure sign-in link.');
      } else if (action === 'signout') {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        setMessage('Signed out.');
      } else if (action === 'save') {
        const { error } = await supabase.from('daily_records').upsert(
          { user_id: session.user.id, day: date, snapshot }, { onConflict: 'user_id,day' },
        );
        if (error) throw error;
        setMessage('Saved the record for ' + date + '.');
      } else {
        const { data, error } = await supabase.from('daily_records').select('snapshot')
          .eq('user_id', session.user.id).eq('day', date).maybeSingle();
        if (error) throw error;
        if (data?.snapshot) onRestore(data.snapshot);
        setMessage(data ? 'Loaded the record for ' + date + '.' : 'No saved record for ' + date + '.');
      }
    } catch (error) {
      setMessage(error.message || 'Unable to complete the request.');
    } finally {
      setBusy(false);
    }
  }

  function deviceRecord(action) {
    setMessage('');
    try {
      if (action === 'save') {
        localStorage.setItem(deviceKey, JSON.stringify(snapshot));
        setMessage('Saved on this device for ' + date + '.');
      } else {
        const raw = localStorage.getItem(deviceKey);
        if (!raw) {
          setMessage('No record on this device for ' + date + '.');
          return;
        }
        onRestore(JSON.parse(raw));
        setMessage('Loaded the record for ' + date + '.');
      }
    } catch {
      setMessage('Browser storage is unavailable for this record.');
    }
  }
  if (showLogin) {
    return (
      <section className="card" style={{ maxWidth: 520, margin: '30px auto', padding: 24 }}>
        <h1>Your NutriTrack account</h1>
        {session ? (
          <>
            <p>Signed in as {session.user.email}. Your saved days are private to this account.</p>
            <button type="button" disabled={busy} onClick={() => act('signout')}>Sign out</button>
          </>
        ) : supabase ? (
          <form onSubmit={event => { event.preventDefault(); act('signin'); }}>
            <p>Use your own email address to sign in and reopen your saved days on another device.</p>
            <label>Email <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
            <button type="submit" disabled={busy}>Email me a sign-in link</button>
          </form>
        ) : <p>Email sign-in is unavailable until the account service is configured. You can save records on this device.</p>}
        <p aria-live="polite">{message}</p>
        <button type="button" onClick={onContinue}>{session ? 'Go to my records' : 'Continue to tracker'}</button>
      </section>
    );
  }
  return (
    <section className="card" style={{ marginBottom: 16 }}>
      <h2>Daily records</h2>
      {session ? (
        <>
          <p>Signed in as {session.user.email}</p>
          <label>Date <input type="date" value={date} onChange={e => setDate(e.target.value)} disabled={busy} /></label>
          <button type="button" disabled={busy || !date} onClick={() => act('load')}>Load day</button>
          <button type="button" disabled={busy || !date || !snapshot.bmiData} onClick={() => act('save')}>Save or replace day</button>
          <button type="button" disabled={busy} onClick={() => act('signout')}>Sign out</button>
        </>
      ) : (
        <>
        <p>Save a dated record on this device.</p>
        <label>Date <input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
        <button type="button" disabled={!date} onClick={() => deviceRecord('load')}>Load device record</button>
        <button type="button" disabled={!date || !snapshot.bmiData} onClick={() => deviceRecord('save')}>Save or replace device record</button>
        </>
      )}
      <p aria-live="polite">{message}</p>
    </section>
  );
}
