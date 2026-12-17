import "./style.css";
import { init } from "./deck.js";
import albums from "../public/catalog.json";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)],
  dialog = $("dialog"),
  body = $("#body"),
  audio = new Audio();
const paths = {
  heart: "M12 21 3 12C-3 5 7 -1 12 6C17 -1 27 5 21 12Z",
  bag: "M4 7H20L21 22H3ZM8 9V6A4 4 0 0 1 16 6V9",
  play: "M6 3L21 12 6 21Z",
  pause: "M6 4H9V20H6ZM15 4H18V20H15Z",
  next: "M4 5L15 12 4 19ZM18 5H19V19H18Z",
  prev: "M20 5L9 12 20 19ZM6 5H5V19H6Z",
  volume: "M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18",
  mute: "M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15",
  search: "M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22",
};
const icon = (n, f = false) =>
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="' +
  (f ? "currentColor" : "none") +
  '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
  paths[n] +
  '"/></svg>';
const btn = (a, t, i = "", cls = "", label = "") =>
  '<button data-a="' +
  a +
  '" data-i="' +
  i +
  '" class="' +
  cls +
  '" ' +
  (label ? 'aria-label="' + label + '"' : "") +
  ">" +
  t +
  "</button>";
const money = (n) => n.toLocaleString("ru-RU") + " ₽",
  cover = (a) => '<img alt="" src="assets/' + a.id + '.webp">',
  info = (a) =>
    "<span><b>" +
    a.artist +
    " — " +
    a.title +
    "</b><sub>" +
    a.genre +
    " · 12″ · " +
    a.year +
    "</sub></span>";
let { likes = [], bag = {} } = JSON.parse(
  localStorage.getItem("plastinka-v1") || "{}",
);
const s = {
  id: 0,
  side: 0,
  fast: false,
  playing: false,
  progress: 0,
  crate: false,
  pick: 0,
  out: false,
};
let genre = "Все",
  scene,
  mode,
  timer;
function note(t) {
  const el = $(dialog.open ? "#toast" : "#note");
  clearTimeout(timer);
  $("#toast").textContent = $("#note").textContent = "";
  el.textContent = t;
  timer = setTimeout(() => (el.textContent = ""), 2100);
}
const action = (a) => $('[data-a="' + a + '"]');
for (let n of ["next", "prev"]) action(n).innerHTML = icon(n, true);
$("#find").insertAdjacentHTML("afterbegin", icon("search"));
function sync() {
  localStorage.setItem("plastinka-v1", JSON.stringify({ likes, bag }));
  $("#likes").innerHTML = icon("heart", likes.length > 0);
  $("#cart").innerHTML =
    icon("bag") +
    "<span>Корзина</span> (" +
    Object.values(bag).reduce((a, b) => a + b, 0) +
    ")";
  all("[data-a=like]").forEach((b) => {
    let v = likes.includes(+b.dataset.i);
    b.innerHTML = icon("heart", v);
    b.setAttribute("aria-pressed", v);
  });
}
const time = (x) =>
  Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0");
function range(el) {
  el.style.setProperty("--pos", (el.value * 100) / el.max + "%");
}
function tick() {
  s.progress = audio.currentTime / (audio.duration || 1);
  $("#seek").value = 1000 * s.progress;
  range($("#seek"));
  $("#time").textContent = time(audio.currentTime);
  $("#duration").textContent = time(audio.duration || 0);
}
audio.ontimeupdate = audio.onloadedmetadata = tick;
function update() {
  const a = albums[s.id];
  s.playing = !audio.paused;
  scene?.wake();
  $("#play").innerHTML = icon(s.playing ? "pause" : "play", true);
  $("#play").ariaLabel = s.playing ? "Пауза" : "Играть";
  $("#current").innerHTML =
    cover(a) +
    "<span><b>" +
    a.artist +
    " — " +
    a.title +
    "</b><sub>" +
    ["A", "B"][s.side] +
    "1 &nbsp; " +
    a.tracks[s.side] +
    "</sub></span>";
  $("#current").dataset.a = "detail";
  $("#current").dataset.i = s.id;
  for (let k of ["side", "speed"])
    all("[data-a=" + k + "]").forEach((el) =>
      el.setAttribute(
        "aria-pressed",
        +el.dataset.i === (k === "side" ? s.side : +s.fast),
      ),
    );
  action("mute").innerHTML = icon(
    audio.muted || !audio.volume ? "mute" : "volume",
  );
}
function speed() {
  audio.preservesPitch = false;
  audio.playbackRate = s.fast ? 1.35 : 1;
  update();
}
function play() {
  audio.play().catch((e) => {
    if (e.name !== "AbortError")
      note("Не удалось включить звук. Попробуйте ещё раз.");
  });
}
function load(i, b = 0, start = true) {
  s.id = (i + albums.length) % albums.length;
  s.side = b;
  audio.src = "sound/" + s.id + "-" + b + ".mp3";
  audio.load();
  speed();
  tick();
  if (start) play();
}
audio.onplay = audio.onpause = update;
audio.onended = () => (s.side ? load(s.id + 1) : load(s.id, 1));
$("#seek").oninput = (e) => {
  if (audio.duration)
    audio.currentTime = (e.target.value * audio.duration) / 1000;
  tick();
};
$("#volume").max = 100;
$("#volume").oninput = (e) => {
  audio.muted = false;
  audio.volume = e.target.value / 100;
  range(e.target);
  update();
};
$("#volume").dispatchEvent(new Event("input"));
function grid() {
  const search = $("#find input").value.trim().toLowerCase();
  let list = albums.filter(
    (a) =>
      (genre === "Все" || genre === a.genre) &&
      [a.artist, a.title, a.genre, ...a.tracks]
        .join(" ")
        .toLowerCase()
        .includes(search),
  );
  const sort = $("select").selectedIndex;
  if (sort)
    list.sort(
      (a, b) =>
        [0, a.price - b.price, b.price - a.price, b.year - a.year][sort],
    );
  $("#total").textContent = "(" + String(list.length).padStart(2, "0") + ")";
  $("#genres").innerHTML = ["Все", ...new Set(albums.map((a) => a.genre))]
    .map((g) => btn("genre", g, g, g === genre ? "active" : ""))
    .join("");
  $("#grid").innerHTML =
    list
      .map(
        (a) =>
          "<article>" +
          btn("detail", cover(a) + info(a), a.id, "album") +
          btn("like", "", a.id, "heart", "В избранное") +
          btn(
            "listen",
            icon("play", true),
            a.id,
            "round listen",
            "Слушать " + a.title,
          ) +
          btn(
            "add",
            money(a.price) + " &nbsp; +",
            a.id,
            "price",
            "В корзину за " + money(a.price),
          ) +
          "</article>",
      )
      .join("") ||
    "<p>Ничего не найдено. " +
      btn("reset", "Сбросить фильтры", "", "under") +
      "</p>";
  sync();
}
$("#find input").oninput = $("select").onchange = grid;
function leave() {
  if (s.crate) {
    s.crate = false;
    scene?.move($("#deck"));
  }
  $("#toast").textContent = "";
}
function close() {
  leave();
  dialog.close();
}
dialog.oncancel = leave;
dialog.onclick = (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
};
function show(name, title, content) {
  leave();
  mode = name;
  dialog.className = name;
  body.innerHTML = "<h3>" + title + "</h3>" + content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  sync();
}
const add = (a) =>
  btn("add", "В корзину · " + money(a.price), a.id, "solid full");
function detail(a) {
  show(
    "detail",
    a.artist + " — " + a.title,
    cover(a) +
      "<p>" +
      a.genre +
      " · " +
      a.year +
      " · 12″ / 33⅓ RPM</p>" +
      a.tracks
        .map((t, i) =>
          btn(
            "track",
            icon("play", true) + ["A1", "B1"][i] + " &nbsp; " + t,
            2 * a.id + i,
            "track",
          ),
        )
        .join("") +
      add(a) +
      btn("crate", "Достать из 3D-ящика", a.id, "full"),
  );
}
const total = () => albums.reduce((n, a) => n + a.price * (bag[a.id] || 0), 0);
function list(cart) {
  const items = albums.filter((a) => (cart ? bag[a.id] : likes.includes(a.id)));
  show(
    cart ? "cart" : "likes",
    cart ? "Корзина" : "Избранное",
    items.length
      ? items
          .map(
            (a) =>
              '<div class="item">' +
              btn("detail", cover(a) + info(a), a.id, "itemInfo") +
              '<div class="row">' +
              (cart
                ? btn("minus", "−", a.id) +
                  bag[a.id] +
                  btn("plus", "+", a.id) +
                  "<b>" +
                  money(a.price * bag[a.id]) +
                  "</b>"
                : btn("like", "", a.id, "", "Убрать из избранного") +
                  btn("add", money(a.price) + " +", a.id)) +
              "</div></div>",
          )
          .join("") +
          (cart
            ? btn("checkout", "Оформить · " + money(total()), "", "solid full")
            : "")
      : "<p>Здесь пока пусто.</p>" +
          btn("catalog", "В каталог", "", "solid full"),
  );
}
function crate() {
  s.out = false;
  show(
    "crate",
    "3D-ящик",
    '<div id="rack"></div><div class="row">' +
      btn("back", "←", "", "arrow", "Назад") +
      '<b id="pick"></b>' +
      btn("forward", "→", "", "arrow", "Дальше") +
      '</div><div id="pull"></div>',
  );
  s.crate = true;
  pick(0);
  if (scene) scene.move($("#rack"));
  let last = 0;
  $("#rack").onwheel = (e) => {
    e.preventDefault();
    if (Date.now() - last > 280) {
      pick(Math.sign(e.deltaY));
      last = Date.now();
    }
  };
}
function pick(d) {
  s.pick = (s.pick + d + albums.length) % albums.length;
  if (d) s.out = false;
  const a = albums[s.pick];
  $("#pick").textContent =
    s.pick + 1 + " / " + albums.length + " · " + a.artist + " — " + a.title;
  $("#pull").innerHTML =
    btn(
      "pull",
      s.out ? "Положить на проигрыватель" : "Достать пластинку",
      "",
      "solid full",
    ) + btn("add", "В корзину · " + money(a.price), a.id, "full");
  if (!scene) $("#rack").innerHTML = cover(a);
  scene?.wake();
}
const home = () => {
  close();
  scrollTo(0, 0);
};
function act(k, i) {
  const n = +i;
  switch (k) {
    case "menu":
      show(
        "menu",
        "Меню",
        btn("catalog", "Каталог", "", "full") +
          btn("crate", "3D-ящик", "", "full") +
          btn("about", "О магазине", "", "full"),
      );
      break;
    case "about":
      show(
        "about",
        "PLASTINKA",
        '<p>Магазин винила и бар для прослушивания. Здесь можно полистать ящик, достать пластинку и послушать обе стороны.</p><p>Нажми на проигрыватель, чтобы опустить иглу. Проведи по диску вбок для перемотки. На 45 оборотах звук станет выше.</p><p>Демонстрационный магазин. Релизы и цены вымышлены. Оплата и доставка отключены.</p><a class="under" target="_blank" rel="noopener" href="https://www.behance.net/gallery/259811549/PLASTINKA-ajdentika-vinilovogo-magazina">Айдентика на Behance ↗</a>',
      );
      break;
    case "play":
      audio.paused ? play() : audio.pause();
      break;
    case "prev":
    case "next":
      load(s.id + (k === "prev" ? -1 : 1));
      break;
    case "side":
      if (n !== s.side) load(s.id, n, !audio.paused);
      break;
    case "speed":
      s.fast = !!n;
      speed();
      break;
    case "mute":
      audio.muted = !audio.muted;
      update();
      break;
    case "genre":
      genre = i;
      grid();
      break;
    case "reset":
      genre = "Все";
      $("#find input").value = "";
      grid();
      break;
    case "like":
      likes = likes.includes(n) ? likes.filter((x) => x !== n) : [...likes, n];
      sync();
      if (dialog.open && mode === "likes") list(false);
      break;
    case "likes":
      list(false);
      break;
    case "cart":
      list(true);
      break;
    case "plus":
    case "minus":
    case "add":
      bag[n] = (bag[n] || 0) + (k === "minus" ? -1 : 1);
      if (!bag[n]) delete bag[n];
      sync();
      if (k === "add") note(albums[n].title + " в корзине");
      else list(true);
      break;
    case "detail":
      detail(albums[n]);
      break;
    case "listen":
    case "track":
      home();
      load(k === "listen" ? n : Math.floor(n / 2), k === "listen" ? 0 : n % 2);
      break;
    case "close":
      close();
      break;
    case "catalog":
      close();
      location.hash = "catalog";
      $("#catalog").scrollIntoView();
      break;
    case "crate":
      s.pick = i ? +i : s.id;
      crate();
      break;
    case "forward":
    case "back":
      pick(k === "forward" ? 1 : -1);
      break;
    case "pull":
      if (s.out) {
        home();
        load(s.pick, 0, false);
        note("Нажми на проигрыватель, чтобы опустить иглу");
      } else {
        s.out = true;
        pick(0);
      }
      break;
    case "checkout":
      show(
        "checkout",
        "Оформление",
        "<p>Самовывоз · " +
          money(total()) +
          '</p><form><label>Имя<input required pattern=".*\\S.*" maxlength="60" autocomplete="given-name"></label><label>Электронная почта<input type="email" required autocomplete="email"></label><p>Тестовый заказ. Данные не отправляются и не сохраняются. Оплаты нет.</p><button class="solid full">Оформить демозаказ</button></form>',
      );
      $("form").onsubmit = (e) => {
        e.preventDefault();
        const sum = total();
        bag = {};
        show(
          "done",
          "Готово",
          "<p>Демозаказ № " +
            Date.now().toString().slice(-6) +
            " на " +
            money(sum) +
            " оформлен. Деньги не списаны.</p>" +
            btn("catalog", "В каталог", "", "solid full"),
        );
      };
      break;
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-a]");
  if (b) act(b.dataset.a, b.dataset.i);
});
document.addEventListener("keydown", (e) => {
  if (s.crate && ["ArrowLeft", "ArrowRight"].includes(e.key))
    pick(e.key === "ArrowLeft" ? -1 : 1);
});
grid();
load(0, 0, false);
document.fonts.ready.then(() => {
  try {
    scene = init(
      $("#deck"),
      albums,
      s,
      () => act(s.crate ? "pull" : "play"),
      (d) => {
        if (s.crate) pick(d > 0 ? -1 : 1);
        else if (audio.duration)
          audio.currentTime = Math.max(
            0,
            Math.min(
              audio.duration - 0.1,
              audio.currentTime + d * audio.duration,
            ),
          );
      },
      (fast) => act("speed", +fast),
    );
    if (s.crate) scene.move($("#rack"));
  } catch (e) {
    console.warn(e);
    $("#fallback").hidden = false;
    $("#fallback").textContent = "Играть / пауза";
  }
});
