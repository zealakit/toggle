import { initSwitch, type SwitchInstance } from "./switch.js";
import {
  initToggleButton,
  type ToggleButtonInstance,
} from "./toggle-button.js";
import { initToggleGroup, type ToggleGroupInstance } from "./toggle-group.js";

export type CreateToggleOptions = {
  /** Scope initialization to this subtree. Defaults to `document`. */
  readonly root?: ParentNode | null;
};

export type ToggleController = {
  readonly destroy: () => void;
  readonly refresh: () => void;
};

const initializedRoots = new WeakSet<Element>();

function resolveRoot(
  input?: CreateToggleOptions | ParentNode | null,
): ParentNode | null {
  if (input == null) {
    return typeof document !== "undefined" ? document : null;
  }
  if (typeof input === "object" && "nodeType" in input) {
    return input;
  }
  return input.root ?? (typeof document !== "undefined" ? document : null);
}

function depthOf(element: Element): number {
  let depth = 0;
  let current: Element | null = element;
  while (current) {
    depth += 1;
    current = current.parentElement;
  }
  return depth;
}

function collectRoots(scope: ParentNode, selector: string): HTMLElement[] {
  const descendants = Array.from(scope.querySelectorAll<HTMLElement>(selector));
  const roots =
    scope instanceof Element && scope.matches(selector)
      ? [scope as HTMLElement, ...descendants]
      : descendants;
  const depths = new Map<HTMLElement, number>();
  for (const el of roots) {
    depths.set(el, depthOf(el));
  }
  return roots.sort((a, b) => (depths.get(b) ?? 0) - (depths.get(a) ?? 0));
}

export function createToggle(
  options?: CreateToggleOptions | ParentNode | null,
): ToggleController {
  const scope = resolveRoot(options);
  let switches: SwitchInstance[] = [];
  let buttons: ToggleButtonInstance[] = [];
  let groups: ToggleGroupInstance[] = [];
  let destroyed = false;

  const mount = (): void => {
    if (scope === null) {
      return;
    }
    for (const root of collectRoots(scope, "[data-toggle-switch]")) {
      if (initializedRoots.has(root)) continue;
      initializedRoots.add(root);
      switches.push(initSwitch(root));
    }
    for (const root of collectRoots(scope, "[data-toggle-button]")) {
      if (initializedRoots.has(root)) continue;
      initializedRoots.add(root);
      buttons.push(initToggleButton(root as HTMLButtonElement));
    }
    for (const root of collectRoots(scope, "[data-toggle-group]")) {
      if (initializedRoots.has(root)) continue;
      initializedRoots.add(root);
      groups.push(initToggleGroup(root));
    }
  };

  const teardown = (): void => {
    for (const inst of switches) {
      initializedRoots.delete(inst.root);
      inst.destroy();
    }
    for (const inst of buttons) {
      initializedRoots.delete(inst.root);
      inst.destroy();
    }
    for (const inst of groups) {
      initializedRoots.delete(inst.root);
      inst.destroy();
    }
    switches = [];
    buttons = [];
    groups = [];
  };

  mount();

  return {
    refresh() {
      if (destroyed) return;
      switches = switches.filter((inst) => {
        if (!inst.root.isConnected) {
          initializedRoots.delete(inst.root);
          inst.destroy();
          return false;
        }
        return true;
      });
      buttons = buttons.filter((inst) => {
        if (!inst.root.isConnected) {
          initializedRoots.delete(inst.root);
          inst.destroy();
          return false;
        }
        return true;
      });
      groups = groups.filter((inst) => {
        if (!inst.root.isConnected) {
          initializedRoots.delete(inst.root);
          inst.destroy();
          return false;
        }
        inst.refresh();
        return true;
      });
      mount();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      teardown();
    },
  };
}
