import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  await p.goto("http://127.0.0.1:4175");
  await p.waitForSelector("canvas");
  await p.click("#play");
  await p.waitForTimeout(1700);
  console.log(
    await p.evaluate(async () => {
      const gl = document.querySelector("canvas").getContext("webgl2");
      let start = performance.now(),
        frames = 0;
      while (performance.now() - start < 3500) {
        await new Promise(requestAnimationFrame);
        frames++;
      }
      return {
        renderer: gl.getParameter(
          gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
        ),
        fps: (frames * 1000) / (performance.now() - start),
        width: gl.drawingBufferWidth,
      };
    }),
  );
} finally {
  await browser.close();
}
