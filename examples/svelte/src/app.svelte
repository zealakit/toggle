<script lang="ts">
  import {
    Switch,
    ToggleButton,
    ToggleGroup,
    ToggleGroupItem,
  } from "@zealakit/toggle-svelte";

  let notifications = $state(true);
  let formResult = $state("Submit or reset the form to inspect FormData.");
  let pinned = $state(true);
  let muted = $state(false);
  let bookmarked = $state(false);
  let view = $state<string | null>("board");
  let filter = $state<string | null>("active");
  let formats = $state<string[]>(["bold"]);
  let section = $state<string | null>("general");
  let dir = $state<"ltr" | "rtl">("ltr");

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      formResult = "Validation failed: terms switch is required.";
      return;
    }
    const entries = Array.from(new FormData(form).entries());
    formResult =
      entries.length > 0
        ? JSON.stringify(Object.fromEntries(entries))
        : "(empty FormData)";
  }

  function handleReset() {
    formResult = "Form reset to initial defaults.";
  }

  function toggleDir() {
    dir = dir === "ltr" ? "rtl" : "ltr";
  }
</script>

<main class="page">
  <header class="hero">
    <p class="eyebrow">@zealakit/toggle-svelte</p>
    <h1>Toggle Primitives Showcase</h1>
    <p class="subtitle">
      Headless Switch, ToggleButton, and ToggleGroup styled solely via
      <code>data-*</code> attributes.
    </p>
  </header>

  <div class="grid">
    <section class="card">
      <h2>1. Instant Settings Switch</h2>
      <p class="caption">
        Controlled on/off switch with live announcement, plus read-only and
        disabled states.
      </p>

      <div class="stack">
        <label class="row" for="sv-sw-notifications">
          <span>Desktop notifications</span>
          <Switch
            id="sv-sw-notifications"
            bind:checked={notifications}
            announce
          />
        </label>

        <label class="row" for="sv-sw-readonly">
          <span>Audit log (read-only)</span>
          <Switch id="sv-sw-readonly" defaultChecked readOnly />
        </label>

        <label class="row" for="sv-sw-disabled">
          <span>Legacy sync (disabled)</span>
          <Switch id="sv-sw-disabled" defaultChecked disabled />
        </label>
      </div>

      <p class="readout">
        Notifications: <strong>{notifications ? "on" : "off"}</strong>
      </p>
    </section>

    <section class="card">
      <h2>2. HTML Form Integration</h2>
      <p class="caption">
        Required constraint validation, hidden checkbox submission, and native
        <code>form.reset()</code>.
      </p>

      <form
        class="stack"
        novalidate
        onsubmit={handleSubmit}
        onreset={handleReset}
      >
        <label class="row" for="sv-sw-terms">
          <span>Accept terms (required)</span>
          <Switch id="sv-sw-terms" name="terms" value="accepted" required />
        </label>

        <label class="row" for="sv-sw-digest">
          <span>Weekly digest</span>
          <Switch
            id="sv-sw-digest"
            name="digest"
            value="weekly"
            defaultChecked
          />
        </label>

        <div class="actions">
          <button class="btn btn-primary" type="submit">Submit</button>
          <button class="btn" type="reset">Reset</button>
        </div>
      </form>

      <p class="readout">{formResult}</p>
    </section>

    <section class="card">
      <h2>3. ToggleButton Toolbar</h2>
      <p class="caption">
        Persistent <code>data-state="on"|"off"</code> paired with transient
        hover, press, and focus-visible attributes.
      </p>

      <div class="toolbar">
        <ToggleButton bind:pressed={pinned}>
          {pinned ? "Pinned" : "Pin"}
        </ToggleButton>
        <ToggleButton bind:pressed={muted}>
          {muted ? "Muted" : "Mute"}
        </ToggleButton>
        <ToggleButton bind:pressed={bookmarked}>
          {bookmarked ? "Saved" : "Save"}
        </ToggleButton>
        <ToggleButton disabled>Locked</ToggleButton>
      </div>

      <p class="readout">
        Pinned: <strong>{pinned}</strong> · Muted: <strong>{muted}</strong> ·
        Saved: <strong>{bookmarked}</strong>
      </p>
    </section>

    <section class="card">
      <h2>4. ToggleGroup (Single Mode)</h2>
      <p class="caption">
        Forced active selection (<code>deselectable=false</code>) vs. optional
        deselection (<code>deselectable=true</code>).
      </p>

      <div class="stack">
        <div>
          <p class="label">View Switcher (forced active)</p>
          <ToggleGroup
            type="single"
            bind:value={view}
            deselectable={false}
            aria-label="Workspace view"
          >
            <ToggleGroupItem value="list">List</ToggleGroupItem>
            <ToggleGroupItem value="board">Board</ToggleGroupItem>
            <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div>
          <p class="label">Status Filter (deselectable)</p>
          <ToggleGroup
            type="single"
            bind:value={filter}
            deselectable
            aria-label="Status filter"
          >
            <ToggleGroupItem value="active">Active</ToggleGroupItem>
            <ToggleGroupItem value="archived">Archived</ToggleGroupItem>
            <ToggleGroupItem value="draft">Draft</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <p class="readout">
        View: <strong>{view ?? "none"}</strong> · Filter:
        <strong>{filter ?? "none"}</strong>
      </p>
    </section>

    <section class="card card-wide">
      <div class="card-header">
        <div>
          <h2>5. Multiple Selection &amp; Roving Navigation</h2>
          <p class="caption">
            Arrow keys skip disabled items; vertical group wraps at ends.
          </p>
        </div>
        <button class="btn" type="button" onclick={toggleDir}>
          Dir: {dir.toUpperCase()}
        </button>
      </div>

      <div class="split" {dir}>
        <div>
          <p class="label">Text Formatting (multiple)</p>
          <ToggleGroup
            type="multiple"
            bind:value={formats}
            {dir}
            aria-label="Text formatting"
          >
            <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
            <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
            <ToggleGroupItem value="underline" disabled>
              Underline (disabled)
            </ToggleGroupItem>
            <ToggleGroupItem value="strike">Strike</ToggleGroupItem>
          </ToggleGroup>
          <p class="readout">
            Formats:
            <strong>{formats.length > 0 ? formats.join(", ") : "none"}</strong>
          </p>
        </div>

        <div>
          <p class="label">Settings Rail (vertical + wrap)</p>
          <ToggleGroup
            type="single"
            orientation="vertical"
            wrap
            deselectable={false}
            bind:value={section}
            {dir}
            aria-label="Settings section"
          >
            <ToggleGroupItem value="general">General</ToggleGroupItem>
            <ToggleGroupItem value="security">Security</ToggleGroupItem>
            <ToggleGroupItem value="billing" disabled>
              Billing (disabled)
            </ToggleGroupItem>
            <ToggleGroupItem value="tokens">API Tokens</ToggleGroupItem>
          </ToggleGroup>
          <p class="readout">
            Section: <strong>{section ?? "none"}</strong>
          </p>
        </div>
      </div>
    </section>
  </div>
</main>
