import { ElementHandle } from 'playwright';

function clean(text?: string | null) {
  return text?.replace(/\s+/g, ' ').trim() ?? '';
}

export async function deriveLabel(element: ElementHandle<HTMLElement>) {
  return element.evaluate((el) => {
    const getText = (node: Element | null) => node?.textContent?.replace(/\s+/g, ' ').trim();

    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel;

    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
      const ids = labelledBy.split(' ');
      for (const id of ids) {
        const target = document.getElementById(id);
        const txt = getText(target || undefined as unknown as Element);
        if (txt) return txt;
      }
    }

    if (el.id) {
      const forLabel = document.querySelector(`label[for="${el.id}"]`);
      const txt = getText(forLabel);
      if (txt) return txt;
    }

    const closestLabel = el.closest('label');
    if (closestLabel) {
      const txt = getText(closestLabel);
      if (txt) return txt;
    }

    const previousText = el.previousElementSibling?.textContent;
    if (previousText) return previousText.replace(/\s+/g, ' ').trim();

    const placeholder = el.getAttribute('placeholder');
    if (placeholder) return placeholder;

    const name = (el as HTMLInputElement).name;
    if (name) return name;

    return '';
  });
}

export function normalizeLabel(label: string) {
  return clean(label).toLowerCase();
}
