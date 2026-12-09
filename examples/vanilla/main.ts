import { createToggle } from "@zealakit/toggle-vanilla";

createToggle();

const notifButton = document.getElementById("vn-sw-notifications");
const notifOut = document.getElementById("vn-notifications-out");
notifButton?.addEventListener("click", () => {
  queueMicrotask(() => {
    if (notifOut) {
      notifOut.textContent =
        notifButton.getAttribute("aria-checked") === "true" ? "on" : "off";
    }
  });
});

const form = document.getElementById("vn-form") as HTMLFormElement | null;
const formOut = document.getElementById("vn-form-out");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.checkValidity()) {
    if (formOut) {
      formOut.textContent = "Validation failed: terms switch is required.";
    }
    return;
  }
  const entries = Array.from(new FormData(form).entries());
  if (formOut) {
    formOut.textContent =
      entries.length > 0
        ? JSON.stringify(Object.fromEntries(entries))
        : "(empty FormData)";
  }
});
form?.addEventListener("reset", () => {
  if (formOut) {
    formOut.textContent = "Form reset to initial defaults.";
  }
});

function bindSingleGroupReadout(groupId: string, outId: string): void {
  const group = document.getElementById(groupId);
  const out = document.getElementById(outId);
  group?.addEventListener("click", () => {
    queueMicrotask(() => {
      if (!out) return;
      const active = group.querySelector<HTMLElement>(
        '[data-slot="toggle-group-item"][data-state="on"]',
      );
      out.textContent = active?.getAttribute("data-value") ?? "none";
    });
  });
}

bindSingleGroupReadout("vn-group-view", "vn-view-out");
bindSingleGroupReadout("vn-group-filter", "vn-filter-out");

const dirBtn = document.getElementById("vn-dir-btn");
const split = document.getElementById("vn-split");
dirBtn?.addEventListener("click", () => {
  const next = split?.getAttribute("dir") === "rtl" ? "ltr" : "rtl";
  split?.setAttribute("dir", next);
  if (dirBtn) {
    dirBtn.textContent = `Dir: ${next.toUpperCase()}`;
  }
});
