interface PlateItem {
  code: string;
  title: string;
  drawingType: string;
  ratio: string;
  scale: string;
  src: string;
  width: number;
  height: number;
  caption: string;
  alt: string;
}

const dialog = document.getElementById('plate-lightbox') as HTMLDialogElement | null;
const dataNode = document.getElementById('project-plates-data');

if (dialog && dataNode?.textContent) {
  let plates: PlateItem[] = [];
  try {
    plates = JSON.parse(dataNode.textContent) as PlateItem[];
  } catch {
    plates = [];
  }

  const titleEl = document.getElementById('lightbox-title');
  const counterEl = document.getElementById('lightbox-counter');
  const imgEl = document.getElementById('lightbox-image') as HTMLImageElement | null;
  const stageEl = document.getElementById('lightbox-stage');
  const captionEl = document.getElementById('lightbox-caption');
  const metaEl = document.getElementById('lightbox-meta');
  const prevBtn = document.getElementById('lightbox-prev') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('lightbox-next') as HTMLButtonElement | null;
  const zoomBtn = document.getElementById('lightbox-zoom') as HTMLButtonElement | null;
  const closeBtn = document.getElementById('lightbox-close') as HTMLButtonElement | null;

  let currentIndex = 0;
  let zoomed = false;

  const setZoom = (nextZoom: boolean) => {
    zoomed = nextZoom;
    dialog.classList.toggle('is-zoomed', zoomed);
    if (zoomBtn) {
      zoomBtn.setAttribute('aria-pressed', String(zoomed));
      zoomBtn.textContent = zoomed ? 'Fit' : 'Zoom 2×';
    }
    if (stageEl) {
      stageEl.scrollTo({ top: 0, left: 0 });
    }
  };

  const renderSlide = (index: number) => {
    if (!plates.length) return;
    currentIndex = ((index % plates.length) + plates.length) % plates.length;
    const plate = plates[currentIndex];
    if (!plate) return;

    setZoom(false);

    if (titleEl) {
      titleEl.textContent = `${plate.code} — ${plate.title}`;
    }
    if (counterEl) {
      const idx = String(currentIndex + 1).padStart(2, '0');
      const total = String(plates.length).padStart(2, '0');
      counterEl.textContent = `${idx} / ${total}`;
    }
    if (imgEl) {
      imgEl.src = plate.src;
      imgEl.alt = plate.alt;
      imgEl.width = plate.width;
      imgEl.height = plate.height;
    }
    if (captionEl) {
      captionEl.textContent = plate.caption;
    }
    if (metaEl) {
      metaEl.textContent = `${plate.drawingType} · Ratio ${plate.ratio} · Scale ${plate.scale}`;
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-lightbox-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = Number.parseInt(trigger.dataset.lightboxTrigger ?? '0', 10);
      renderSlide(Number.isNaN(idx) ? 0 : idx);
      if (!dialog.open) {
        dialog.showModal();
      }
    });
  });

  prevBtn?.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener('click', () => renderSlide(currentIndex + 1));
  zoomBtn?.addEventListener('click', () => setZoom(!zoomed));
  closeBtn?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderSlide(currentIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderSlide(currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      renderSlide(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      renderSlide(plates.length - 1);
    } else if (event.key === 'z' || event.key === 'Z') {
      event.preventDefault();
      setZoom(!zoomed);
    }
    // Let native <dialog> handle Escape dismissal.
  });

  dialog.addEventListener('close', () => {
    setZoom(false);
    dialog.returnValue = '';
  });

  // Fallback light-dismiss for browsers lacking HTMLDialogElement closedby support.
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    });
  }
}
