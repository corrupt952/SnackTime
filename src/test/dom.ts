import { render, type ComponentChild } from "preact";
import { act } from "preact/test-utils";

const { setImmediate } = globalThis;

export const run = async (callback: () => void) => {
  await act(async () => callback());
  await act(() => new Promise<void>((resolve) => setImmediate(resolve)));
};

type Listener = (this: FakeNode, event: FakeEvent) => void;

interface FakeEvent {
  type: string;
  target: FakeNode;
  currentTarget: FakeNode;
}

class FakeStyle {
  [name: string]: unknown;

  setProperty(name: string, value: string) {
    this[name] = value;
  }
}

class FakeNode {
  parentNode: FakeNode | null = null;
  childNodes: FakeNode[] = [];
  data = "";
  private listeners = new Map<string, Set<Listener>>();

  constructor(readonly nodeType: number) {}

  get ownerDocument() {
    return globalThis.document;
  }

  get firstChild(): FakeNode | null {
    return this.childNodes[0] ?? null;
  }

  get nextSibling(): FakeNode | null {
    const siblings = this.parentNode?.childNodes ?? [];
    return siblings[siblings.indexOf(this) + 1] ?? null;
  }

  get textContent(): string {
    return this.nodeType === 3 ? this.data : this.childNodes.map((child) => child.textContent).join("");
  }

  insertBefore(node: FakeNode, reference: FakeNode | null) {
    node.remove();
    const index = reference ? this.childNodes.indexOf(reference) : this.childNodes.length;
    this.childNodes.splice(index, 0, node);
    node.parentNode = this;
    return node;
  }

  appendChild(node: FakeNode) {
    return this.insertBefore(node, null);
  }

  removeChild(node: FakeNode) {
    this.childNodes.splice(this.childNodes.indexOf(node), 1);
    node.parentNode = null;
    return node;
  }

  remove() {
    this.parentNode?.removeChild(this);
  }

  addEventListener(type: string, listener: Listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? new Set()).add(listener));
  }

  removeEventListener(type: string, listener: Listener) {
    this.listeners.get(type)?.delete(listener);
  }

  listenerCount(type: string) {
    return this.listeners.get(type)?.size ?? 0;
  }

  dispatch(type: string) {
    const event = { type, target: this, currentTarget: this } as FakeEvent;
    for (let node: FakeNode | null = this; node; node = node.parentNode) {
      event.currentTarget = node;
      [...(node.listeners.get(type) ?? [])].forEach((listener) => listener.call(event.currentTarget, event));
    }
  }
}

export class FakeElement extends FakeNode {
  readonly style = new FakeStyle();
  readonly localName: string;
  private readonly attributeMap = new Map<string, string>();
  private currentValue = "";
  checked = false;
  disabled = false;
  requestFullscreen?: () => Promise<void>;

  constructor(
    name: string,
    readonly namespaceURI = "http://www.w3.org/1999/xhtml",
  ) {
    super(1);
    this.localName = name;
  }

  get attributes() {
    return [...this.attributeMap].map(([name, value]) => ({ name, value }));
  }

  get className() {
    return this.getAttribute("class") ?? "";
  }

  set className(value: string) {
    this.setAttribute("class", value);
  }

  get id() {
    return this.getAttribute("id") ?? "";
  }

  set id(value: string) {
    this.setAttribute("id", value);
  }

  get htmlFor() {
    return this.getAttribute("for") ?? "";
  }

  set htmlFor(value: string) {
    this.setAttribute("for", value);
  }

  get value() {
    return this.currentValue;
  }

  set value(value: string) {
    this.currentValue = String(value);
  }

  get valueAsNumber() {
    return Number(this.currentValue);
  }

  get classList() {
    const names = () => new Set(this.className.split(/\s+/).filter(Boolean));
    return {
      add: (name: string) => {
        this.className = [...names().add(name)].join(" ");
      },
      remove: (...removed: string[]) => {
        this.className = [...names()].filter((name) => !removed.includes(name)).join(" ");
      },
      contains: (name: string) => names().has(name),
    };
  }

  setAttribute(name: string, value: unknown) {
    this.attributeMap.set(name, String(value));
  }

  getAttribute(name: string) {
    return this.attributeMap.get(name) ?? null;
  }

  removeAttribute(name: string) {
    this.attributeMap.delete(name);
  }

  private matches(selector: string) {
    const parts = selector.match(/[.#]?[\w-]+/g) ?? [];
    return parts.every((part) => {
      if (part.startsWith(".")) return this.classList.contains(part.slice(1));
      if (part.startsWith("#")) return this.id === part.slice(1);
      return this.localName === part;
    });
  }

  findAll(selector: string): FakeElement[] {
    const [first = "", ...rest] = selector.split(" ");
    const descendants = this.childNodes
      .filter((child) => child instanceof FakeElement)
      .flatMap((child): FakeElement[] => [child, ...child.findAll("")]);
    const matched = descendants.filter((element) => element.matches(first));
    return rest.length === 0 ? matched : [...new Set(matched.flatMap((element) => element.findAll(rest.join(" "))))];
  }

  find(selector: string): FakeElement {
    const [element] = this.findAll(selector);
    if (!element) {
      throw new Error(`No element matches "${selector}"`);
    }
    return element;
  }

  button(text: string): FakeElement {
    const button = this.findAll("button").find((element) => element.textContent === text);
    if (!button) {
      throw new Error(`No button has the text "${text}"`);
    }
    return button;
  }

  async click() {
    if (this.disabled) return;
    await run(() => this.dispatch("click"));
  }

  async input(value: string) {
    this.value = value;
    await run(() => this.dispatch("input"));
  }

  async change() {
    if (this.disabled) return;
    await run(() => this.dispatch("change"));
  }
}

class FakeDocument extends FakeNode {
  readonly documentElement = new FakeElement("html");
  readonly body = new FakeElement("body");
  fullscreenElement: FakeElement | null = null;
  exitFullscreen = async () => {};

  createElement = (name: string) => new FakeElement(name);
  createElementNS = (namespace: string, name: string) => new FakeElement(name, namespace);
  createTextNode = createText;
}

function createText(data: string) {
  const node = new FakeNode(3);
  node.data = String(data);
  return node;
}

export function installDom() {
  const fakeDocument = new FakeDocument(9);
  Object.assign(globalThis, { document: fakeDocument });
  Object.assign(window, {
    setInterval: (...args: Parameters<typeof setInterval>) => setInterval(...args),
    clearInterval: (id: number) => clearInterval(id),
    matchMedia: () => ({ matches: false }),
  });
  return fakeDocument;
}

export async function mount(element: ComponentChild) {
  const container = new FakeElement("div");
  const update = (next: ComponentChild) => run(() => render(next, container as unknown as Element));
  await update(element);
  return { container, update, unmount: () => update(null) };
}
