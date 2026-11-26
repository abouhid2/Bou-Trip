// =====================================================================
// hanzi-drag.mjs: browser code for dragging pieces with a finger or mouse.
// A piece lifts as a ghost that follows the pointer; the drop zone opens
// a gap where it would land and the neighbours slide out of the way.
// A press that never moves stays a plain click, so tapping keeps working.
// =====================================================================
export const HANZI_DRAG_SCRIPT = `
  // ---------- Hanzi tab: drag and drop ----------
  var HZ_DRAG_START = 6, HZ_DROP_PAD_X = 20, HZ_DROP_PAD_Y = 36, HZ_FLIP_MS = 130, HZ_SETTLE_MS = 150, HZ_FLY_MS = 190, HZ_CLICK_GUARD_MS = 350;
  var hzDragS = null, hzDragEnded = 0;

  // spec: zone() the row that receives pieces, area() the box that counts as "over it",
  // items the selector of the pieces already there, tail() the node new pieces go before,
  // sortable when the piece already lives in the zone, full() when the zone takes no more,
  // onDrop(index) with -1 for "dropped outside", onCancel().
  function hzDragBind(node, spec) {
    node.addEventListener("pointerdown", function (ev) {
      if (hzDragS || (ev.pointerType === "mouse" && ev.button !== 0)) return;
      hzDragS = { node: node, spec: spec, id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, live: false, over: false, index: -1, lock: 0 };
      document.addEventListener("pointermove", hzDragMove, { passive: false });
      document.addEventListener("pointerup", hzDragUp);
      document.addEventListener("pointercancel", hzDragCancel);
    });
  }
  function hzDragJustEnded() { return Date.now() - hzDragEnded < HZ_CLICK_GUARD_MS; }
  function hzDragUnlisten() {
    document.removeEventListener("pointermove", hzDragMove, { passive: false });
    document.removeEventListener("pointerup", hzDragUp);
    document.removeEventListener("pointercancel", hzDragCancel);
  }
  // Slides the children of a box from where they were to where a change left them.
  function hzFlip(host, change) {
    var nodes = Array.prototype.slice.call(host.children), zoom = hzZoom();
    var before = nodes.map(function (node) { return node.getBoundingClientRect(); });
    change();
    nodes.forEach(function (node, pos) {
      if (!node.parentNode || !before[pos].width) return;
      var after = node.getBoundingClientRect();
      var dx = (before[pos].left - after.left) / zoom, dy = (before[pos].top - after.top) / zoom;
      if (!after.width || (!dx && !dy)) return;
      node.style.transition = "none";
      node.style.transform = "translate(" + dx + "px," + dy + "px)";
      node.getBoundingClientRect();
      node.style.transition = "transform " + HZ_FLIP_MS + "ms var(--ease)";
      node.style.transform = "";
    });
  }
  // Makes a freshly drawn node arrive from where its source was.
  function hzFlyFrom(node, from) {
    if (!node || !from) return;
    var rect = node.getBoundingClientRect(), zoom = hzZoom();
    node.style.transition = "none";
    node.style.transform = "translate(" + ((from.left - rect.left) / zoom) + "px," + ((from.top - rect.top) / zoom) + "px)";
    node.getBoundingClientRect();
    node.style.transition = "transform " + HZ_FLY_MS + "ms var(--ease)";
    node.style.transform = "";
  }
  function hzDragLift(drag) {
    var rect = drag.node.getBoundingClientRect(), zoom = hzZoom(), ghost = hzEl("div", "hz-ghost"), copy = drag.node.cloneNode(true);
    drag.live = true;
    drag.zone = drag.spec.zone();
    drag.area = drag.spec.area ? drag.spec.area() : drag.zone;
    drag.grabX = drag.x0 - rect.left;
    drag.grabY = drag.y0 - rect.top;
    copy.classList.remove("is-hint", "is-used");
    copy.style.width = (rect.width / zoom) + "px";
    copy.style.height = (rect.height / zoom) + "px";
    copy.style.zoom = zoom;
    ghost.appendChild(copy);
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    if (drag.spec.sortable) {
      drag.hole = drag.node;
      drag.node.classList.add("is-hole");
      drag.over = true;
      drag.index = drag.spec.index;
    } else {
      drag.hole = hzEl("span", "hz-slot is-hole");
      drag.node.classList.add("is-lifted");
    }
    document.body.classList.add("hz-dragging");
    hzBuzz(8);
  }
  function hzDragPlace(drag, x, y) {
    drag.ghost.style.transform = "translate3d(" + (x - drag.grabX) + "px," + (y - drag.grabY) + "px,0)";
  }
  // index -1 closes the gap: the piece is outside the zone.
  function hzDragShift(drag, index, others) {
    var hole = drag.hole, zone = drag.zone;
    hzFlip(zone, function () {
      if (index >= 0) {
        hole.classList.remove("is-out");
        zone.insertBefore(hole, others[index] || drag.spec.tail());
      } else if (drag.spec.sortable) hole.classList.add("is-out");
      else if (hole.parentNode) hole.parentNode.removeChild(hole);
    });
    drag.over = index >= 0;
    drag.index = index;
    drag.lock = Date.now() + HZ_FLIP_MS;
    if (index >= 0) hzBuzz(4);
  }
  function hzDragOver(drag, x, y) {
    var spec = drag.spec, box = drag.area.getBoundingClientRect();
    var inside = x > box.left - HZ_DROP_PAD_X && x < box.right + HZ_DROP_PAD_X && y > box.top - HZ_DROP_PAD_Y && y < box.bottom + HZ_DROP_PAD_Y;
    var blocked = !spec.sortable && spec.full();
    drag.area.classList.toggle("is-over", inside && !blocked);
    drag.area.classList.toggle("is-full", inside && blocked);
    drag.ghost.classList.toggle("is-leaving", !!spec.sortable && !inside);
    // While the neighbours are still sliding their boxes lie about where they are.
    if (Date.now() < drag.lock) return;
    if (!inside || blocked) {
      if (drag.over) hzDragShift(drag, -1);
      return;
    }
    var others = q(spec.items, drag.zone).filter(function (node) { return node !== drag.hole; }), index = 0;
    others.forEach(function (node) {
      var rect = node.getBoundingClientRect();
      if (x > rect.left + rect.width / 2) index++;
    });
    if (!drag.over || index !== drag.index) hzDragShift(drag, index, others);
  }
  function hzDragMove(ev) {
    var drag = hzDragS;
    if (!drag || drag.done || ev.pointerId !== drag.id) return;
    var dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
    if (!drag.live) {
      if (dx * dx + dy * dy < HZ_DRAG_START * HZ_DRAG_START) return;
      hzDragLift(drag);
    }
    ev.preventDefault();
    hzDragPlace(drag, ev.clientX, ev.clientY);
    hzDragOver(drag, ev.clientX, ev.clientY);
  }
  function hzDragClear(drag) {
    if (drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
    if (!drag.spec.sortable && drag.hole.parentNode) drag.hole.parentNode.removeChild(drag.hole);
    drag.node.classList.remove("is-hole", "is-lifted", "is-out");
    drag.area.classList.remove("is-over", "is-full");
    document.body.classList.remove("hz-dragging");
    hzDragS = null;
  }
  function hzDragUp(ev) {
    var drag = hzDragS;
    if (!drag || drag.done || ev.pointerId !== drag.id) return;
    hzDragUnlisten();
    if (!drag.live) { hzDragS = null; return; }
    // The ghost flies to the gap (or back to the tray) before the board redraws.
    var index = drag.over ? drag.index : -1, home = index >= 0 ? drag.hole : (drag.spec.sortable ? null : drag.node);
    drag.done = true;
    hzDragEnded = Date.now();
    drag.ghost.classList.add("is-settling");
    if (home) {
      var rect = home.getBoundingClientRect();
      drag.ghost.style.transform = "translate3d(" + rect.left + "px," + rect.top + "px,0)";
    } else drag.ghost.classList.add("is-gone");
    setTimeout(function () {
      hzDragClear(drag);
      drag.spec.onDrop(index);
    }, HZ_SETTLE_MS);
  }
  function hzDragCancel(ev) {
    var drag = hzDragS;
    if (!drag || drag.done || ev.pointerId !== drag.id) return;
    hzDragUnlisten();
    if (!drag.live) { hzDragS = null; return; }
    hzDragEnded = Date.now();
    hzDragClear(drag);
    drag.spec.onCancel();
  }
`;
