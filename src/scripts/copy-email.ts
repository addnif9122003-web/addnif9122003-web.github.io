const timers = new WeakMap<HTMLButtonElement, number>();
let lastMessage = '';

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function report(button: HTMLButtonElement, ok: boolean): void {
  const statusEl = button.nextElementSibling as HTMLElement | null;
  const prevTimer = timers.get(button);
  if (prevTimer !== undefined) {
    window.clearTimeout(prevTimer);
  }
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'Copied' : 'Copy failed';
  // Prevent VoiceOver skipping repeated identical live-region text.
  if (message === lastMessage) {
    message += '\u00A0';
  }
  lastMessage = message;

  if (statusEl) {
    statusEl.textContent = '';
  }
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => {
    if (statusEl) {
      statusEl.textContent = message;
    }
  });

  const timerId = window.setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    if (statusEl) {
      statusEl.textContent = '';
    }
  }, 2000);
  timers.set(button, timerId);
}

async function copyFromTarget(button: HTMLButtonElement, target: HTMLElement): Promise<void> {
  const text =
    target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
      ? target.value
      : target.innerText.trim();
  if (!text) return;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else if (!legacyCopy(text)) {
      throw new Error('Copy unavailable');
    }
    report(button, true);
  } catch {
    const fallbackOk = legacyCopy(text);
    report(button, fallbackOk);
  }
}

// Register exactly one activation path (Invoker Commands when supported, click fallback otherwise).
const globalKey = '__copyEmailInitialized';
if (!(window as unknown as Record<string, boolean>)[globalKey]) {
  (window as unknown as Record<string, boolean>)[globalKey] = true;

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        const cmdEvent = event as Event & {
          command?: string;
          source?: Element | null;
          target?: EventTarget | null;
        };
        if (
          cmdEvent.command === '--copy' &&
          cmdEvent.source instanceof HTMLButtonElement &&
          cmdEvent.target instanceof HTMLElement
        ) {
          void copyFromTarget(cmdEvent.source, cmdEvent.target);
        }
      },
      true,
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      const button = target?.closest('button[command="--copy"]');
      if (!(button instanceof HTMLButtonElement)) return;
      const commandFor = button.getAttribute('commandfor');
      if (!commandFor) return;
      const copyTarget = document.getElementById(commandFor);
      if (copyTarget) {
        void copyFromTarget(button, copyTarget);
      }
    });
  }
}
