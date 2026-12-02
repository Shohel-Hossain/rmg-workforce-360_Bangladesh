"use client";
import { useActionState, startTransition, type FormEvent } from "react";
import { replyEventAction } from "@/app/actions";

/** Worker's right of reply on a separation record. */
export function ReplyForm({ id }: { id: string }) {
  const [s, action, pending] = useActionState(replyEventAction, undefined);
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); };
  return (
    <form onSubmit={submit} className="mt-2 space-y-1">
      <input type="hidden" name="id" value={id} />
      <label className="block text-xs font-semibold" htmlFor={`reply-${id}`}>Your reply to this record</label>
      <textarea id={`reply-${id}`} name="reply" rows={2} maxLength={500} className="input" placeholder="Add your side. It is shown next to the factory's comment." />
      <div className="flex items-center gap-2"><button disabled={pending} className="btn text-xs">{pending ? "Saving…" : "Add reply"}</button>{s?.message && <span role="status" className="text-xs">{s.message}</span>}</div>
    </form>
  );
}
