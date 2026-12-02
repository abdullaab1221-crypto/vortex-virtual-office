import { useRef, useState } from 'react';
import { COMPANY_NAME, CONTACT_EMAIL } from '../data/config';
import { ROOM_MAP } from '../data/rooms';
import { useStore } from '../store';

const INTERESTS = ['Vortex Academy courses', 'Vortex AI Agent', 'Vortex Restaurant OS', 'Enterprise / ERP solutions', 'Custom software', 'Something else'];

export function GetStarted() {
  const view = useStore((s) => s.view);
  const initial = view === 'academy' ? INTERESTS[0] : view === 'ailab' ? INTERESTS[1] : view === 'enterprise' ? INTERESTS[3] : view === 'software' ? INTERESTS[4] : INTERESTS[5];
  const [form, setForm] = useState({ name: '', org: '', interest: initial, message: '' });
  const [summary, setSummary] = useState('');
  const [copied, setCopied] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = [
      `Enquiry for ${COMPANY_NAME}`, '', `Name: ${form.name}`, form.org && `Organisation: ${form.org}`,
      `Interested in: ${form.interest}`, view !== 'overview' && `Viewed from: ${ROOM_MAP[view].name}`, '', form.message,
    ].filter((l) => l !== false && l !== undefined).join('\n');
    setSummary(text);
    if (CONTACT_EMAIL) location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Enquiry: ${form.interest}`)}&body=${encodeURIComponent(text)}`;
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(summary); setCopied('Copied.'); }
    catch { box.current?.select(); setCopied('Text selected. Press Ctrl+C or use your device’s copy option.'); }
  };

  if (summary)
    return (
      <div className="form">
        <p>{CONTACT_EMAIL ? 'Your mail app should open with this enquiry. If it does not, copy the text below.' : 'Online sending is not set up yet, so nothing has been sent. Copy your enquiry and share it with the Vortex team.'}</p>
        <textarea ref={box} readOnly rows={10} value={summary} aria-label="Your enquiry" />
        <div className="cta-row"><button className="btn primary" onClick={copy}>Copy enquiry</button><button className="btn ghost" onClick={() => { setSummary(''); setCopied(''); }}>Edit</button></div>
        <p role="status" className="note">{copied}</p>
      </div>
    );

  return (
    <form className="form" onSubmit={submit}>
      <label>Your name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
      <label>Organisation <em>optional</em><input value={form.org} onChange={set('org')} autoComplete="organization" /></label>
      <label>I am interested in<select value={form.interest} onChange={set('interest')}>{INTERESTS.map((i) => <option key={i}>{i}</option>)}</select></label>
      <label>What would you like to do?<textarea required rows={4} value={form.message} onChange={set('message')} /></label>
      <button className="btn primary wide">{CONTACT_EMAIL ? 'Send enquiry' : 'Prepare my enquiry'}</button>
    </form>
  );
}
