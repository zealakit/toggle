import { useState, type FormEvent } from "react";
import {
  Switch,
  ToggleButton,
  ToggleGroup,
  ToggleGroupItem,
} from "@zealakit/toggle-react";

export function App() {
  const [notifications, setNotifications] = useState(true);
  const [formResult, setFormResult] = useState(
    "Submit or reset the form to inspect FormData.",
  );
  const [pinned, setPinned] = useState(true);
  const [muted, setMuted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [view, setView] = useState<string | null>("board");
  const [filter, setFilter] = useState<string | null>("active");
  const [formats, setFormats] = useState<string[]>(["bold"]);
  const [section, setSection] = useState<string | null>("general");
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      setFormResult("Validation failed: terms switch is required.");
      return;
    }
    const entries = Array.from(new FormData(form).entries());
    setFormResult(
      entries.length > 0
        ? JSON.stringify(Object.fromEntries(entries))
        : "(empty FormData)",
    );
  }

  function handleReset() {
    setFormResult("Form reset to initial defaults.");
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">@zealakit/toggle-react</p>
        <h1>Toggle Primitives Showcase</h1>
        <p className="subtitle">
          Headless Switch, ToggleButton, and ToggleGroup styled solely via{" "}
          <code>data-*</code> attributes.
        </p>
      </header>

      <div className="grid">
        <section className="card">
          <h2>1. Instant Settings Switch</h2>
          <p className="caption">
            Controlled on/off switch with live announcement, plus read-only and
            disabled states.
          </p>

          <div className="stack">
            <label className="row" htmlFor="sw-notifications">
              <span>Desktop notifications</span>
              <Switch
                id="sw-notifications"
                checked={notifications}
                onCheckedChange={setNotifications}
                announce
              />
            </label>

            <label className="row" htmlFor="sw-readonly">
              <span>Audit log (read-only)</span>
              <Switch id="sw-readonly" defaultChecked readOnly />
            </label>

            <label className="row" htmlFor="sw-disabled">
              <span>Legacy sync (disabled)</span>
              <Switch id="sw-disabled" defaultChecked disabled />
            </label>
          </div>

          <p className="readout">
            Notifications: <strong>{notifications ? "on" : "off"}</strong>
          </p>
        </section>

        <section className="card">
          <h2>2. HTML Form Integration</h2>
          <p className="caption">
            Required constraint validation, hidden checkbox submission, and
            native <code>form.reset()</code>.
          </p>

          <form
            className="stack"
            noValidate
            onSubmit={handleSubmit}
            onReset={handleReset}
          >
            <label className="row" htmlFor="sw-terms">
              <span>Accept terms (required)</span>
              <Switch id="sw-terms" name="terms" value="accepted" required />
            </label>

            <label className="row" htmlFor="sw-digest">
              <span>Weekly digest</span>
              <Switch
                id="sw-digest"
                name="digest"
                value="weekly"
                defaultChecked
              />
            </label>

            <div className="actions">
              <button className="btn btn-primary" type="submit">
                Submit
              </button>
              <button className="btn" type="reset">
                Reset
              </button>
            </div>
          </form>

          <p className="readout">{formResult}</p>
        </section>

        <section className="card">
          <h2>3. ToggleButton Toolbar</h2>
          <p className="caption">
            Persistent <code>data-state=&quot;on&quot;|&quot;off&quot;</code>{" "}
            paired with transient hover, press, and focus-visible attributes.
          </p>

          <div className="toolbar">
            <ToggleButton pressed={pinned} onPressedChange={setPinned}>
              {pinned ? "Pinned" : "Pin"}
            </ToggleButton>
            <ToggleButton pressed={muted} onPressedChange={setMuted}>
              {muted ? "Muted" : "Mute"}
            </ToggleButton>
            <ToggleButton pressed={bookmarked} onPressedChange={setBookmarked}>
              {bookmarked ? "Saved" : "Save"}
            </ToggleButton>
            <ToggleButton disabled>Locked</ToggleButton>
          </div>

          <p className="readout">
            Pinned: <strong>{String(pinned)}</strong> · Muted:{" "}
            <strong>{String(muted)}</strong> · Saved:{" "}
            <strong>{String(bookmarked)}</strong>
          </p>
        </section>

        <section className="card">
          <h2>4. ToggleGroup (Single Mode)</h2>
          <p className="caption">
            Forced active selection (<code>deselectable=false</code>) vs.
            optional deselection (<code>deselectable=true</code>).
          </p>

          <div className="stack">
            <div>
              <p className="label">View Switcher (forced active)</p>
              <ToggleGroup
                type="single"
                value={view}
                onValueChange={setView}
                deselectable={false}
                aria-label="Workspace view"
              >
                <ToggleGroupItem value="list">List</ToggleGroupItem>
                <ToggleGroupItem value="board">Board</ToggleGroupItem>
                <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div>
              <p className="label">Status Filter (deselectable)</p>
              <ToggleGroup
                type="single"
                value={filter}
                onValueChange={setFilter}
                deselectable
                aria-label="Status filter"
              >
                <ToggleGroupItem value="active">Active</ToggleGroupItem>
                <ToggleGroupItem value="archived">Archived</ToggleGroupItem>
                <ToggleGroupItem value="draft">Draft</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>

          <p className="readout">
            View: <strong>{view ?? "none"}</strong> · Filter:{" "}
            <strong>{filter ?? "none"}</strong>
          </p>
        </section>

        <section className="card card-wide">
          <div className="card-header">
            <div>
              <h2>5. Multiple Selection &amp; Roving Navigation</h2>
              <p className="caption">
                Arrow keys skip disabled items; vertical group wraps at ends.
              </p>
            </div>
            <button
              className="btn"
              type="button"
              onClick={() => setDir((prev) => (prev === "ltr" ? "rtl" : "ltr"))}
            >
              Dir: {dir.toUpperCase()}
            </button>
          </div>

          <div className="split" dir={dir}>
            <div>
              <p className="label">Text Formatting (multiple)</p>
              <ToggleGroup
                type="multiple"
                value={formats}
                onValueChange={setFormats}
                dir={dir}
                aria-label="Text formatting"
              >
                <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
                <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
                <ToggleGroupItem value="underline" disabled>
                  Underline (disabled)
                </ToggleGroupItem>
                <ToggleGroupItem value="strike">Strike</ToggleGroupItem>
              </ToggleGroup>
              <p className="readout">
                Formats:{" "}
                <strong>
                  {formats.length > 0 ? formats.join(", ") : "none"}
                </strong>
              </p>
            </div>

            <div>
              <p className="label">Settings Rail (vertical + wrap)</p>
              <ToggleGroup
                type="single"
                orientation="vertical"
                wrap
                deselectable={false}
                value={section}
                onValueChange={setSection}
                dir={dir}
                aria-label="Settings section"
              >
                <ToggleGroupItem value="general">General</ToggleGroupItem>
                <ToggleGroupItem value="security">Security</ToggleGroupItem>
                <ToggleGroupItem value="billing" disabled>
                  Billing (disabled)
                </ToggleGroupItem>
                <ToggleGroupItem value="tokens">API Tokens</ToggleGroupItem>
              </ToggleGroup>
              <p className="readout">
                Section: <strong>{section ?? "none"}</strong>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
