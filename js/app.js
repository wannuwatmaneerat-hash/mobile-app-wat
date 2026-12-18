/* =========================================================
   App Entry Point: เริ่มต้นระบบ นำทาง และเหตุการณ์ส่วนกลาง
   ========================================================= */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var router = global.ShopApp.router;
    var backdrop = document.getElementById('drawer-backdrop');
    var modalRoot = document.getElementById('modal-root');

    if (backdrop) {
      backdrop.addEventListener('click', function () {
        router.toggleDrawer(false);
      });
    }

    if (modalRoot) {
      modalRoot.addEventListener('click', function (e) {
        if (e.target === modalRoot) {
          router.closeModal();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        router.toggleDrawer(false);
        router.closeModal();
      }
    });

    global.addEventListener('hashchange', function () {
      router.toggleDrawer(false);
      router.closeModal();
      router.renderCurrentRoute();
    });

    if (!global.location.hash) {
      global.location.replace('#/');
    }
    router.renderCurrentRoute();
  });
})(window);
