<script setup lang="ts">
import { ref } from "vue";
import {
  Switch,
  ToggleButton,
  ToggleGroup,
  ToggleGroupItem,
} from "@zealakit/toggle-vue";

const notifications = ref(true);
const formResult = ref("Submit or reset the form to inspect FormData.");
const pinned = ref(true);
const muted = ref(false);
const bookmarked = ref(false);
const view = ref<string | null>("board");
const filter = ref<string | null>("active");
const formats = ref<string[]>(["bold"]);
const section = ref<string | null>("general");
const dir = ref<"ltr" | "rtl">("ltr");

function handleSubmit(event: Event) {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  if (!form.checkValidity()) {
    formResult.value = "Validation failed: terms switch is required.";
    return;
  }
  const entries = Array.from(new FormData(form).entries());
  formResult.value =
    entries.length > 0
      ? JSON.stringify(Object.fromEntries(entries))
      : "(empty FormData)";
}

function handleReset() {
  formResult.value = "Form reset to initial defaults.";
}

function toggleDir() {
  dir.value = dir.value === "ltr" ? "rtl" : "ltr";
}
</script>

<template>
  <main class="page">
    <header class="hero">
      <p class="eyebrow">@zealakit/toggle-vue</p>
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
          <label class="row" for="vue-sw-notifications">
            <span>Desktop notifications</span>
            <Switch
              id="vue-sw-notifications"
              v-model:checked="notifications"
              announce
            />
          </label>

          <label class="row" for="vue-sw-readonly">
            <span>Audit log (read-only)</span>
            <Switch id="vue-sw-readonly" default-checked read-only />
          </label>

          <label class="row" for="vue-sw-disabled">
            <span>Legacy sync (disabled)</span>
            <Switch id="vue-sw-disabled" default-checked disabled />
          </label>
        </div>

        <p class="readout">
          Notifications: <strong>{{ notifications ? "on" : "off" }}</strong>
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
          @submit="handleSubmit"
          @reset="handleReset"
        >
          <label class="row" for="vue-sw-terms">
            <span>Accept terms (required)</span>
            <Switch id="vue-sw-terms" name="terms" value="accepted" required />
          </label>

          <label class="row" for="vue-sw-digest">
            <span>Weekly digest</span>
            <Switch
              id="vue-sw-digest"
              name="digest"
              value="weekly"
              default-checked
            />
          </label>

          <div class="actions">
            <button class="btn btn-primary" type="submit">Submit</button>
            <button class="btn" type="reset">Reset</button>
          </div>
        </form>

        <p class="readout">{{ formResult }}</p>
      </section>

      <section class="card">
        <h2>3. ToggleButton Toolbar</h2>
        <p class="caption">
          Persistent <code>data-state="on"|"off"</code> paired with transient
          hover, press, and focus-visible attributes.
        </p>

        <div class="toolbar">
          <ToggleButton v-model:pressed="pinned">
            {{ pinned ? "Pinned" : "Pin" }}
          </ToggleButton>
          <ToggleButton v-model:pressed="muted">
            {{ muted ? "Muted" : "Mute" }}
          </ToggleButton>
          <ToggleButton v-model:pressed="bookmarked">
            {{ bookmarked ? "Saved" : "Save" }}
          </ToggleButton>
          <ToggleButton disabled>Locked</ToggleButton>
        </div>

        <p class="readout">
          Pinned: <strong>{{ pinned }}</strong> · Muted:
          <strong>{{ muted }}</strong> · Saved:
          <strong>{{ bookmarked }}</strong>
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
              v-model:value="view"
              type="single"
              :deselectable="false"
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
              v-model:value="filter"
              type="single"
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
          View: <strong>{{ view ?? "none" }}</strong> · Filter:
          <strong>{{ filter ?? "none" }}</strong>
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
          <button class="btn" type="button" @click="toggleDir">
            Dir: {{ dir.toUpperCase() }}
          </button>
        </div>

        <div class="split" :dir="dir">
          <div>
            <p class="label">Text Formatting (multiple)</p>
            <ToggleGroup
              v-model:value="formats"
              type="multiple"
              :dir="dir"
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
              <strong>{{
                formats.length > 0 ? formats.join(", ") : "none"
              }}</strong>
            </p>
          </div>

          <div>
            <p class="label">Settings Rail (vertical + wrap)</p>
            <ToggleGroup
              v-model:value="section"
              type="single"
              orientation="vertical"
              wrap
              :deselectable="false"
              :dir="dir"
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
              Section: <strong>{{ section ?? "none" }}</strong>
            </p>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>
