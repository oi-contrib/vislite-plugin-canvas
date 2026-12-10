/* 本地没有 dist 时的 CDN 回退加载器 */
/* dist 被 gitignore，GitHub Pages 上没有构建产物，这里按版本降级回退 */
window.__loadCanvas = function (cb) {
  if (window.Canvas) return cb();

  var versions = ["1.2.0", "1.1.0"];
  var index = 0;
  var done = false;

  var finish = function () {
    if (done) return;
    done = true;
    cb();
  };

  var next = function () {
    if (done) return;
    if (index >= versions.length) return finish();

    var s = document.createElement("script");
    s.src = "https://unpkg.com/@vislite/canvas@" + versions[index++] + "/dist/canvas.min.js";
    s.onload = finish;
    s.onerror = next;
    document.head.appendChild(s);
  };

  next();
};
