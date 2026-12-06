/**
 * Dynamic HTML partial loader for view placeholders ([data-view]).
 */

export async function loadViewPartials() {
  const placeholders = Array.from(document.querySelectorAll('[data-view]'));
  await Promise.all(
    placeholders.map(async (placeholder) => {
      const path = placeholder.getAttribute('data-view');
      const response = await fetch(path, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Gagal memuat tampilan: ${path} (${response.status})`);
      }
      placeholder.outerHTML = await response.text();
    })
  );
}
