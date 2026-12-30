import { useEffect, useRef, useState } from 'react';
import FormError from '../components/FormError.jsx';
import { PageError, PageLoader } from '../components/PageState.jsx';
import { APP_NAME } from '../config.js';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

const STARTERS = [
  'Which career fits my skills best, and why?',
  'Mere resume ke liye ek accha project batao.',
  'How do I prepare for a first technical interview?',
];

/** Shows plain text, and turns lines that start with "- " into a list. */
function Answer({ text }) {
  const blocks = [];
  for (const raw of text.replace(/\*\*/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const item = /^[-*]\s+(.*)/.exec(line)?.[1];
    const lastBlock = blocks.at(-1);
    if (item && lastBlock?.items) lastBlock.items.push(item);
    else blocks.push(item ? { items: [item] } : { line });
  }
  return (
    <div className="grid gap-2.5">
      {blocks.map((b, i) =>
        b.items ? (
          <ul key={i} className="grid list-disc gap-1 pl-5 marker:text-amber">
            {b.items.map((t, n) => (
              <li key={n}>{t}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.line}</p>
        ),
      )}
    </div>
  );
}

export default function Chat() {
  const { data, error, status, reload, setData } = useLoad('/chat');
  const [text, setText] = useState('');
  const [pending, setPending] = useState(null);
  const [sendError, setSendError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const end = useRef(null);
  const messages = data?.messages;

  useEffect(() => {
    if (messages?.length || pending) end.current?.scrollIntoView({ block: 'end' });
  }, [messages, pending]);

  if (status === 'loading') return <PageLoader label="Loading your chat" />;
  if (status === 'error') return <PageError error={error} onRetry={reload} />;

  const send = async (question) => {
    const message = question.trim();
    if (!message || pending) return;
    setSendError('');
    setConfirmClear(false);
    setPending(message);
    setText('');
    try {
      const res = await api('/chat', { method: 'POST', body: { message } });
      setData({ messages: [...messages, ...res.messages] });
    } catch (err) {
      setText(message); // give the question back so it can be sent again
      setSendError(err.fields?.message ?? err.message);
    } finally {
      setPending(null);
    }
  };

  const clear = async () => {
    setSendError('');
    try {
      await api('/chat', { method: 'DELETE' });
      setData({ messages: [] });
    } catch (err) {
      setSendError(`The chat was not deleted. ${err.message}`);
    }
    setConfirmClear(false);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-11rem)] max-w-3xl flex-col">
      <title>{`Ask | ${APP_NAME}`}</title>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="page-title">Ask about your career</h1>
        {messages.length > 0 &&
          (confirmClear ? (
            <div className="flex gap-2">
              <button type="button" className="btn-quiet text-coral" onClick={clear}>
                Delete all messages
              </button>
              <button type="button" className="btn-quiet" onClick={() => setConfirmClear(false)}>
                Keep
              </button>
            </div>
          ) : (
            <button type="button" className="btn-quiet" disabled={Boolean(pending)} onClick={() => setConfirmClear(true)}>
              Delete chat
            </button>
          ))}
      </div>
      <p className="mt-3 max-w-[60ch] text-mist">
        English, Hindi or Hinglish. The AI sees your skills and matches, not your name or email. It can be wrong, so check important facts.
      </p>

      <div className="flex-1 py-8" role="log" aria-label="Conversation">
        {messages.length === 0 && !pending && (
          <ul className="grid gap-3">
            {STARTERS.map((s) => (
              <li key={s}>
                <button type="button" className="w-full border-l-4 border-track py-2 pl-5 text-left text-lg hover:border-amber" onClick={() => send(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
        <ul className="grid gap-7">
          {[...messages, ...(pending ? [{ id: 'pending', from: 'student', text: pending }] : [])].map((m) =>
            m.from === 'student' ? (
              <li key={m.id} className="ml-auto max-w-[85%] rounded-xl rounded-br-none bg-raised px-4 py-3 break-words whitespace-pre-wrap">
                <span className="sr-only">You: </span>
                {m.text}
              </li>
            ) : (
              <li key={m.id} className="border-l-4 border-amber pl-5 break-words">
                <span className="sr-only">Guide: </span>
                <Answer text={m.text} />
              </li>
            ),
          )}
          {pending && (
            <li className="border-l-4 border-track pl-5 text-mist" role="status">
              Thinking about your question
            </li>
          )}
        </ul>
        <div ref={end} className="h-24" />
      </div>

      <form
        className="glass sticky bottom-3 rounded-xl p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <div className={sendError ? 'mb-3' : ''}>
          <FormError>{sendError}</FormError>
        </div>
        <div className="flex items-end gap-2">
          <textarea
            className="field-input max-h-40 resize-none [field-sizing:content]"
            rows={1}
            maxLength={1000}
            aria-label="Your question"
            placeholder="Your question"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(text);
              }
            }}
          />
          <button type="submit" className="btn-primary" disabled={Boolean(pending)}>
            Ask
          </button>
        </div>
      </form>
    </div>
  );
}
