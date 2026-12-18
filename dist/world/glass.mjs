// A removable glass over the original print; no altered or generated image detail.
// `bounds` (spec 672) limits the pixels the glass samples: {width, height} of
// the original, x and y ranges in its pixels, and a cap on the sampled side.
export function attachGlass(frame, photo, onMove = () => {}, onChoose, {bounds, onSample} = {}) {
  const lens = document.createElement('div');
  lens.className = 'book-glass';
  lens.setAttribute('aria-hidden', 'true');
  lens.style.cssText = 'position:absolute;pointer-events:none;box-sizing:border-box;padding:6px;border-radius:50%;background:conic-gradient(from 30deg,#805323,#f6df9b 12%,#ad7837 25%,#66431f 45%,#edce80 64%,#fff0bd 72%,#996229 88%,#805323);box-shadow:0 5px 13px #261a124a,0 1px 3px #21170e80,inset 0 0 0 1px #63451f,inset 0 0 0 2px #fff0ba99;z-index:2;display:none;';
  const canvas = document.createElement('canvas');
  canvas.className = 'book-glass-view';
  canvas.style.cssText = 'display:block;border-radius:50%;width:100%;height:100%;box-shadow:0 0 0 1px #5d431e,inset 0 0 3px #302314;';
  const glint = document.createElement('div');
  glint.style.cssText = 'position:absolute;inset:1px;border-radius:50%;border:1px solid #fff2c15c;box-shadow:inset 0 1px 1px #fff8df99;pointer-events:none;';
  lens.append(canvas, glint);
  frame.append(lens);
  const context = canvas.getContext('2d');
  const previousTouchAction = frame.style.touchAction;
  frame.style.touchAction = 'none';
  let x = 0.5;
  let y = 0.5;
  let visible = false;
  let destroyed = false;
  let active = null;
  let blocked = false;
  const pointers = new Set();
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const unit = value => Number.isFinite(value) ? clamp(value, 0, 1) : 0.5;

  function paint() {
    if (destroyed) return;
    const {width, height} = photo.getBoundingClientRect();
    if (!visible || !context || !width || !height || !photo.naturalWidth || !photo.naturalHeight) {
      lens.style.display = 'none';
      return;
    }
    // Keep the whole rim inside the print, even in a small or narrow layout.
    const diameter = Math.min(186, Math.max(92, width * 0.36), width * 0.9, height * 0.9);
    const inside = Math.max(1, diameter - 12);
    const radius = diameter / 2;
    // One scale on both axes. Leave a little album paper outside the
    // print at the very edges so even the corners fit inside the circle.
    const zoom = 2.6;
    let sourceSide = Math.min(photo.naturalWidth, photo.naturalHeight,
      inside * photo.naturalWidth / width / zoom);
    const origin = (point, size) => clamp(point * size - sourceSide / 2, -sourceSide / 5, size - sourceSide * .8);
    let sourceX, sourceY;
    if (bounds) {
      // Sample only inside the region. Inset each edge by half the side and
      // keep the aim there, so the rim, words and choices all use one point.
      const scale = photo.naturalWidth / bounds.width, [x0, x1] = bounds.x, [y0, y1] = bounds.y;
      sourceSide = Math.min(sourceSide, bounds.cap * scale, (x1 - x0) * scale, (y1 - y0) * scale);
      const half = sourceSide / 2;
      const centreX = clamp(x * photo.naturalWidth, x0 * scale + half, x1 * scale - half);
      const centreY = clamp(y * photo.naturalHeight, y0 * scale + half, y1 * scale - half);
      x = centreX / photo.naturalWidth;
      y = centreY / photo.naturalHeight;
      sourceX = centreX - half;
      sourceY = centreY - half;
    } else {
      sourceX = origin(x, photo.naturalWidth);
      sourceY = origin(y, photo.naturalHeight);
    }
    lens.style.width = `${diameter}px`;
    lens.style.height = `${diameter}px`;
    lens.style.left = `${clamp(x * width, radius, width - radius) - radius}px`;
    lens.style.top = `${clamp(y * height, radius, height - radius) - radius}px`;
    lens.style.display = 'block';
    const density = Math.min(2, window.devicePixelRatio || 1);
    const pixels = Math.max(1, Math.round(inside * density));
    if (canvas.width !== pixels || canvas.height !== pixels) {
      canvas.width = pixels;
      canvas.height = pixels;
    }
    context.fillStyle = '#fffdf2';
    context.fillRect(0, 0, pixels, pixels);
    context.drawImage(photo, sourceX, sourceY, sourceSide, sourceSide, 0, 0, pixels, pixels);
    // Report the visible circle in image pixels, including after a resize.
    const half = sourceSide / 2;
    onSample?.(sourceX + half, sourceY + half, half);
  }

  function aim(nextX, nextY) {
    if (destroyed) return;
    x = unit(nextX);
    y = unit(nextY);
    visible = true;
    paint();
  }

  function directMove(event) {
    const rect = photo.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    aim((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
    onMove(x, y);
  }

  function cancel() {
    // Keep capture until release so a cancelled finger lifted outside the print
    // cannot leave the next gesture blocked forever.
    active = null;
    blocked = pointers.size > 0;
  }

  function down(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointers.add(event.pointerId);
    frame.setPointerCapture?.(event.pointerId);
    if (event.isPrimary === false || pointers.size > 1 || blocked) {
      cancel();
      return;
    }
    active = event.pointerId;
    frame.focus({ preventScroll: true });
    event.preventDefault();
    directMove(event);
  }

  function move(event) {
    if (active !== event.pointerId || blocked || pointers.size !== 1) return;
    event.preventDefault();
    directMove(event);
  }

  function finish(event) {
    pointers.delete(event.pointerId);
    if (active === event.pointerId) {
      cancel();
      // Moving the glass is exploration. Only a release on the print
      // can choose a detail, never a cancelled or competing touch.
      if (onChoose && event.type === 'pointerup') {
        const r = photo.getBoundingClientRect();
        if (event.clientX >= r.left && event.clientX < r.right &&
            event.clientY >= r.top && event.clientY < r.bottom) {
          directMove(event);
          onChoose(x, y);
        }
      }
    }
    if (frame.hasPointerCapture?.(event.pointerId)) frame.releasePointerCapture(event.pointerId);
    if (!pointers.size) blocked = false;
  }

  function lost(event) {
    pointers.delete(event.pointerId);
    if (active === event.pointerId) active = null;
    blocked = pointers.size > 0;
  }

  function blur() {
    cancel();
    for (const id of pointers) {
      if (frame.hasPointerCapture?.(id)) frame.releasePointerCapture(id);
    }
    pointers.clear();
    blocked = false;
  }

  function keyboard(event) {
    if (event.target !== frame || event.altKey || event.ctrlKey || event.metaKey) return;
    if (onChoose && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      if (!event.repeat && !pointers.size) onChoose(x, y);
      return;
    }
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!direction) return;
    event.preventDefault();
    const rect = photo.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // The same travel in CSS pixels in either direction; Shift takes a larger step.
    const step = event.shiftKey ? 28 : 10;
    aim(x + direction[0] * step / rect.width, y + direction[1] * step / rect.height);
    onMove(x, y);
  }

  frame.addEventListener('pointerdown', down);
  frame.addEventListener('pointermove', move);
  frame.addEventListener('pointerup', finish);
  frame.addEventListener('pointercancel', finish);
  frame.addEventListener('lostpointercapture', lost);
  frame.addEventListener('keydown', keyboard);
  const observer = new ResizeObserver(paint);
  observer.observe(photo);
  window.addEventListener('resize', paint);
  window.addEventListener('blur', blur);

  return {
    aim,
    show(nextVisible) {
      if (destroyed) return;
      visible = Boolean(nextVisible);
      if (!visible) cancel();
      paint();
    },
    cancel,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      blur();
      observer.disconnect();
      window.removeEventListener('resize', paint);
      window.removeEventListener('blur', blur);
      frame.removeEventListener('pointerdown', down);
      frame.removeEventListener('pointermove', move);
      frame.removeEventListener('pointerup', finish);
      frame.removeEventListener('pointercancel', finish);
      frame.removeEventListener('lostpointercapture', lost);
      frame.removeEventListener('keydown', keyboard);
      frame.style.touchAction = previousTouchAction;
      lens.remove();
      pointers.clear();
    },
  };
}
