import { deleteSubmissionAction, updateSubmissionStatusAction } from "@/app/admin/_actions";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { EmailLink, type EmailMenuLabels } from "@/components/ui/EmailLink";
import { submissionStatuses } from "@/content/schema";
import { listSubmissions } from "@/lib/cms/admin";
import { cn } from "@/lib/utils";

/** The admin is English-only; the menu the sender's address opens on a
 * computer (Gmail, Outlook, mail app, copy). */
const replyMenu: EmailMenuLabels = {
  label: "Ways to reply",
  mailApp: "Email app",
  copy: "Copy address",
  copied: "Copied",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

export async function SubmissionsTable() {
  const submissions = await listSubmissions();

  return (
    <div>
      <header>
        <p className="label text-ink-muted">Inbox</p>
        <h1 className="text-display-3 mt-1 text-ink">Contact</h1>
        <p className="mt-2 text-meta text-ink-muted">
          {submissions.length}{" "}
          {submissions.length === 1 ? "message" : "messages"} — not shown on the
          public site.
        </p>
      </header>

      <div className="mt-8 space-y-4">
        {submissions.map((s) => (
          <article
            key={s.id}
            className="rounded-md border border-line p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink">
                  {s.name}
                  {s.company ? (
                    <span className="font-normal text-ink-muted">
                      {" "}
                      · {s.company}
                    </span>
                  ) : null}
                </p>
                <p className="mt-1 text-meta text-ink-muted">
                  <EmailLink email={s.email} labels={replyMenu} className="hover:text-blue" />
                  {s.phone ? <> · {s.phone}</> : null}
                  {s.service ? <> · {s.service}</> : null}
                </p>
              </div>

              <form
                action={updateSubmissionStatusAction}
                className="flex items-center gap-2"
              >
                <input type="hidden" name="id" value={s.id} />
                <select
                  name="status"
                  defaultValue={s.status}
                  className="rounded-sm border border-line bg-canvas px-2 py-1 text-[0.8125rem] text-ink outline-none focus:border-blue"
                >
                  {submissionStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className={cn(
                    "rounded-sm border border-line px-2 py-1 text-[0.8125rem]",
                    "text-ink-muted transition-colors hover:border-ink/30 hover:text-ink",
                  )}
                >
                  Update
                </button>
              </form>
            </div>

            <p className="mt-4 whitespace-pre-wrap text-sm text-ink">
              {s.message}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-meta text-ink-faint">
                {formatDate(s.submittedAt)}
              </p>
              {/* For deletion requests: removes the message for good. */}
              <form action={deleteSubmissionAction}>
                <input type="hidden" name="id" value={s.id} />
                <ConfirmSubmit
                  message={`Permanently delete the message from ${s.name}? This can't be undone.`}
                  className="text-meta text-ink-muted transition-colors hover:text-danger"
                >
                  Delete forever
                </ConfirmSubmit>
              </form>
            </div>
          </article>
        ))}

        {submissions.length === 0 && (
          <p className="text-meta text-ink-muted">No messages yet.</p>
        )}
      </div>
    </div>
  );
}
