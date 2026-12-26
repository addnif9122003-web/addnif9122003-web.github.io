const filterButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-filter-category]'),
);
const indexRows = Array.from(document.querySelectorAll<HTMLLIElement>('[data-index-row]'));
const previewFrames = Array.from(
  document.querySelectorAll<HTMLElement>('[data-preview-id]'),
);
const statusEl = document.getElementById('index-filter-status');
const previewCaptionEl = document.getElementById('preview-caption');
const previewMetaEl = document.getElementById('preview-meta');

function activatePreview(projectId: string): void {
  let activeCaption = '';
  let activeMeta = '';

  previewFrames.forEach((frame) => {
    const isMatch = frame.dataset.previewId === projectId;
    frame.classList.toggle('is-active', isMatch);
    frame.setAttribute('aria-hidden', String(!isMatch));
    if (isMatch) {
      activeCaption = frame.dataset.previewTitle ?? '';
      activeMeta = frame.dataset.previewMeta ?? '';
    }
  });

  indexRows.forEach((row) => {
    row.classList.toggle('is-active', row.dataset.projectId === projectId);
  });

  if (previewCaptionEl && activeCaption) {
    previewCaptionEl.textContent = activeCaption;
  }
  if (previewMetaEl && activeMeta) {
    previewMetaEl.textContent = activeMeta;
  }
}

function applyFilter(category: string): void {
  let visibleCount = 0;
  let firstVisibleId = '';

  indexRows.forEach((row) => {
    const rowCategory = row.dataset.category ?? '';
    const match = category === 'All' || rowCategory === category;
    row.hidden = !match;
    if (match) {
      visibleCount += 1;
      if (!firstVisibleId && row.dataset.projectId) {
        firstVisibleId = row.dataset.projectId;
      }
    }
  });

  filterButtons.forEach((btn) => {
    const isSelected = btn.dataset.filterCategory === category;
    btn.setAttribute('aria-pressed', String(isSelected));
  });

  if (statusEl) {
    statusEl.textContent = `Showing ${visibleCount} of ${indexRows.length}`;
  }

  if (firstVisibleId) {
    activatePreview(firstVisibleId);
  }
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const category = btn.dataset.filterCategory ?? 'All';
    applyFilter(category);
  });
});

indexRows.forEach((row) => {
  const projectId = row.dataset.projectId;
  if (!projectId) return;

  row.addEventListener('pointerenter', () => {
    if (!row.hidden) activatePreview(projectId);
  });

  row.addEventListener('focusin', () => {
    if (!row.hidden) activatePreview(projectId);
  });
});

// Ensure initial preview matches first row
if (indexRows[0]?.dataset.projectId) {
  activatePreview(indexRows[0].dataset.projectId);
}
