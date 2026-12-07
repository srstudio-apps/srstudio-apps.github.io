(function () {
  "use strict";

  var motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  if (motionQuery && motionQuery.matches) {
    return;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var stage = document.querySelector("[data-sr-stage]");
    if (!stage) {
      return;
    }

    var targetRx = 0;
    var targetRy = 0;
    var targetTx = 0;
    var targetTy = 0;

    var currentRx = 0;
    var currentRy = 0;
    var currentTx = 0;
    var currentTy = 0;

    var rafId = null;

    function resetTarget() {
      targetRx = 0;
      targetRy = 0;
      targetTx = 0;
      targetTy = 0;
      scheduleFrame();
    }

    function tick() {
      rafId = null;
      var ease = 0.14;

      currentRx += (targetRx - currentRx) * ease;
      currentRy += (targetRy - currentRy) * ease;
      currentTx += (targetTx - currentTx) * ease;
      currentTy += (targetTy - currentTy) * ease;

      stage.style.setProperty("--rx", currentRx.toFixed(2) + "deg");
      stage.style.setProperty("--ry", currentRy.toFixed(2) + "deg");
      stage.style.setProperty("--tx", currentTx.toFixed(2) + "px");
      stage.style.setProperty("--ty", currentTy.toFixed(2) + "px");

      var isMoving =
        Math.abs(targetRx - currentRx) > 0.02 ||
        Math.abs(targetRy - currentRy) > 0.02 ||
        Math.abs(targetTx - currentTx) > 0.02 ||
        Math.abs(targetTy - currentTy) > 0.02;

      if (isMoving) {
        scheduleFrame();
      }
    }

    function scheduleFrame() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function updateFromPointer(clientX, clientY) {
      if (motionQuery && motionQuery.matches) {
        return;
      }

      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }

      var nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      var ny = ((clientY - rect.top) / rect.height) * 2 - 1;

      nx = Math.max(-1, Math.min(1, nx));
      ny = Math.max(-1, Math.min(1, ny));

      targetRx = -ny * 7;
      targetRy = nx * 7;
      targetTx = nx * 8;
      targetTy = ny * 8;
      scheduleFrame();
    }

    stage.addEventListener("pointermove", function (event) {
      updateFromPointer(event.clientX, event.clientY);
    });

    stage.addEventListener("pointerleave", resetTarget);
    stage.addEventListener("pointercancel", resetTarget);

    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener("change", function (event) {
        if (event.matches) {
          if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
          stage.style.removeProperty("--rx");
          stage.style.removeProperty("--ry");
          stage.style.removeProperty("--tx");
          stage.style.removeProperty("--ty");
        }
      });
    }
  });
})();
