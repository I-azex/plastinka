const fs = require("fs"),
  { execFileSync } = require("child_process");
fs.mkdirSync("public/sound", { recursive: true });
const rate = 32000,
  tau = Math.PI * 2,
  S = (x) => Math.sin(tau * x);
for (const a of require("./public/catalog.json"))
  for (let b = 0; b < 2; b++) {
    const d = 60 / (a.bpm + b * 4),
      root = a.root * (b ? 1.12246 : 1),
      ambient = a.genre === "Ambient",
      tech = a.genre === "Techno";
    const out = Buffer.alloc(Math.round(rate * d * 64) * 2);
    let seed = a.id + 52 + b;
    for (let i = 0; i < out.length / 2; i++) {
      const t = i / rate,
        q = t / d,
        k = Math.floor(q),
        x = t % d,
        y = t % (d / 2),
        bar = Math.floor(k / 4),
        z = t % (d * 4);
      let f = root * 2 ** ((b ? [3, 0, -2, -5] : [0, -4, 3, -2])[bar % 4] / 12);
      let n = (seed = (seed * 16807) % 2147483647) / 1073741824 - 1;
      let v =
        0.25 * S(f * t + 0.21 * S(f * t)) * Math.sin((Math.PI * x) / d) ** 0.6;
      if (!ambient) {
        if (tech || a.genre === "House" || k % 2 === 0)
          v +=
            0.72 *
            S(49 * x + 2.7 * (1 - Math.exp(-45 * x))) *
            Math.exp(-14 * x);
        if (k % 2) v += 0.21 * n * Math.exp(-19 * x);
        v += n * (x > d / 2 ? 0.13 : 0.052) * Math.exp(-60 * y);
      }
      for (let h of [2, 2.3784, 3, 4.49])
        v +=
          0.105 *
          S(f * h * t + 0.1 * S(t * 0.5)) *
          Math.sin((Math.PI * z) / (d * 4)) ** 0.7;
      for (let j = 0; j < 3; j++) {
        let p = q - j * 0.75,
          l = Math.floor(p * 2),
          u = ((p * 2 - l) * d) / 2;
        if ((l * 7 + a.id) % 5 < 3)
          v +=
            0.16 *
            0.46 ** j *
            S(
              root *
                4 *
                2 **
                  ([0, 3, 7, 10, 12, 15, 7, 5][
                    (l * (b ? 3 : 5) + a.id + 16) % 8
                  ] /
                    12) *
                u,
            ) *
            Math.sin((Math.PI * u * 2) / d) *
            Math.exp(-6 * u);
      }
      out.writeInt16LE(
        26000 * Math.tanh(v) * Math.min(1, t * 5, (64 * d - t) * 2),
        2 * i,
      );
    }
    execFileSync(
      process.env.FFMPEG || "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "s16le",
        "-ar",
        String(rate),
        "-i",
        "pipe:0",
        "-b:a",
        "96k",
        "public/sound/" + a.id + "-" + b + ".mp3",
      ],
      { input: out },
    );
  }
