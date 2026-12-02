import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const STEPS = ['Understand the request', 'Look up records', 'Draft a response', 'Human approval'];

const TASKS = [
  {
    ask: 'Summarise today’s new enquiries',
    found: 'Read 3 sample enquiries from the demo inbox.',
    draft: '1) Website redesign, wants a proposal. 2) Restaurant system, asks for a demo. 3) Course enquiry, asks about the schedule.',
    action: 'Share summary with the team',
    done: 'Summary shared in the demo team channel.',
  },
  {
    ask: 'Draft a follow-up to a demo request',
    found: 'Found the sample contact and the product they asked about.',
    draft: 'Hello, thank you for your interest in Vortex Restaurant OS. Would a short walkthrough this week suit you? Please share a time that works.',
    action: 'Send this message',
    done: 'Message marked as sent (demo only, nothing left your device).',
  },
  {
    ask: 'Check the status of order A-104',
    found: 'Matched sample order A-104: packed, awaiting courier pickup.',
    draft: 'Your order A-104 is packed and waiting for courier pickup. We will message you when it is on the way.',
    action: 'Reply to the customer',
    done: 'Reply recorded in the demo conversation.',
  },
];

interface Msg { from: 'you' | 'agent'; text: string }

export function AgentDemo() {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'agent', text: 'Hello. Choose a task and watch how I work through it. Anything that sends or changes data waits for your approval.' }]);
  const [task, setTask] = useState<number | null>(null);
  const [step, setStep] = useState(-1);
  const [input, setInput] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const busy = task !== null;

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' }); }, [msgs, step]);

  useEffect(() => {
    if (task === null || step < 0 || step >= 3) return;
    const t = TASKS[task];
    const id = setTimeout(() => {
      if (step === 1) setMsgs((m) => [...m, { from: 'agent', text: t.found }]);
      if (step === 2) setMsgs((m) => [...m, { from: 'agent', text: `Draft: ${t.draft}` }]);
      setStep(step + 1);
    }, 950);
    return () => clearTimeout(id);
  }, [task, step]);

  const run = (i: number) => { setMsgs((m) => [...m, { from: 'you', text: TASKS[i].ask }]); setTask(i); setStep(0); };
  const decide = (ok: boolean) => {
    setMsgs((m) => [...m, { from: 'agent', text: ok ? TASKS[task!].done : 'Understood. I cancelled that action and nothing was changed.' }]);
    setTask(null); setStep(ok ? 4 : -1);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || busy) return;
    setInput('');
    const l = q.toLowerCase();
    const i = /order|status/.test(l) ? 2 : /follow|draft|reply|demo/.test(l) ? 1 : /summar|enquir|inquir|today/.test(l) ? 0 : -1;
    if (i >= 0) { setMsgs((m) => [...m, { from: 'you', text: q }]); setTask(i); setStep(0); }
    else setMsgs((m) => [...m, { from: 'you', text: q }, { from: 'agent', text: 'This is a scripted demonstration, so I can only run the three sample tasks: enquiry summary, follow-up draft and order status.' }]);
  };

  return (
    <div className="agent">
      <div className="agent-chat">
        <div className="agent-log" ref={log} aria-live="polite">
          {msgs.map((m, i) => <motion.p key={i} className={m.from} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{m.text}</motion.p>)}
          {busy && step < 3 && <p className="agent typing"><i /><i /><i /></p>}
          {busy && step === 3 && (
            <div className="approval">
              <b>Approval needed: {TASKS[task].action}</b>
              <div><button className="btn primary" onClick={() => decide(true)}>Approve</button><button className="btn ghost" onClick={() => decide(false)}>Reject</button></div>
            </div>
          )}
        </div>
        <div className="chips">{TASKS.map((t, i) => <button key={t.ask} disabled={busy} onClick={() => run(i)}>{t.ask}</button>)}</div>
        <form onSubmit={submit}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a request…" aria-label="Message the demo agent" />
          <button className="btn primary" disabled={busy || !input.trim()}>Send</button>
        </form>
      </div>
      <ol className="agent-steps">
        {STEPS.map((s, i) => <li key={s} className={step > i || step === 4 ? 'done' : step === i ? 'now' : ''}><span>{i + 1}</span>{s}</li>)}
      </ol>
    </div>
  );
}
