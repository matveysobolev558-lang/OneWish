(() => {
  "use strict";

  const app = document.getElementById("app");
  const nav = document.getElementById("nv");
  const skip = document.querySelector(".ow-skip");
  let wishStatus = "all";

  function button(text, className, action) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = text;
    element.addEventListener("click", action);
    return element;
  }

  function updateWishResults() {
    const toolbar = app.querySelector(".ow-toolbar");
    if (!toolbar) return;
    const cards = Array.from(app.querySelectorAll(".wc[data-p]"));
    let visible = 0;
    for (const card of cards) {
      const done = card.classList.contains("dn");
      card.hidden = wishStatus === "active" && done || wishStatus === "done" && !done;
      if (!card.hidden && card.style.display !== "none") visible++;
    }
    toolbar.querySelector(".ow-status").textContent = `Показано ${visible} из ${cards.length}`;
    toolbar.querySelector(".ow-zero").hidden = visible > 0;
    toolbar.querySelector(".ow-reset").hidden = !st.q && wishStatus === "all";
  }

  function showShareSettings() {
    setTab("me");
    const control = document.getElementById("pubc");
    const section = control?.closest(".box") || document.getElementById("qr")?.parentElement;
    if (section) {
      section.scrollIntoView({ block: "center" });
      control?.focus({ preventScroll: true });
    }
  }

  function renderWishToolbar() {
    const first = app.querySelector(".wc[data-p]");
    if (!first || app.querySelector(".ow-toolbar")) return;
    const toolbar = document.createElement("section");
    toolbar.className = "ow-toolbar";
    toolbar.setAttribute("aria-labelledby", "ow-wish-title");
    toolbar.innerHTML = `
      <div class="ow-tools">
        <div><h2 id="ow-wish-title">Мои желания</h2><p class="ow-status" role="status"></p></div>
        <label for="ow-wish-filter">Статус</label>
        <select id="ow-wish-filter">
          <option value="all">Все желания</option>
          <option value="active">В списке</option>
          <option value="done">Исполненные</option>
        </select>
      </div>
      <div class="empty ow-zero" hidden>Желания по этим условиям не найдены.</div>`;
    toolbar.querySelector(".ow-tools").append(button("Добавить желание", "btn", () => {
      setTab("add");
      document.getElementById("wq")?.focus();
    }));
    const filter = toolbar.querySelector("select");
    filter.value = wishStatus;
    filter.addEventListener("change", () => {
      wishStatus = filter.value;
      updateWishResults();
    });
    toolbar.append(button("Сбросить поиск и статус", "ow-reset", () => {
      wishStatus = filter.value = "all";
      const search = document.getElementById("sq");
      if (search) search.value = "";
      setQ("");
      search?.focus();
    }));
    (app.querySelector(".sbar") || first).before(toolbar);
  }

  function labelFields() {
    const labels = {
      e: "Электронная почта", p: "Пароль", gname: "Имя гостя, необязательно",
      wq: "Ссылка или название желания", sq: "Поиск по желаниям", wp: "Цена в рублях",
      wn: "Заметка", fc: "Код близкого", nm: "Имя", bd: "День рождения",
      ue: "Электронная почта", up: "Новый пароль",
    };
    for (const [id, label] of Object.entries(labels)) {
      const input = document.getElementById(id);
      if (input && !input.labels?.length) input.setAttribute("aria-label", label);
    }
  }

  function enhance() {
    const signedIn = Boolean(st.user && !st.pubv && !st.pub);
    const view = signedIn ? st.tab : st.pubv || st.pub ? "public" : "auth";
    app.dataset.view = view;
    document.body.classList.toggle("ow-signed-in", signedIn);
    nav.querySelectorAll("button").forEach((item) => {
      if (item.classList.contains("on")) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    if (view === "mine") {
      const panel = app.querySelector(".panel");
      if (panel && !panel.querySelector(".ow-share")) {
        panel.append(button("Поделиться вишлистом", "btn o ow-share", showShareSettings));
      }
      renderWishToolbar();
      updateWishResults();
    }
    if (view === "public" && st.pubv?.items) {
      const primary = app.querySelector(".btn");
      const summary = app.querySelector(".sub");
      if (primary && summary) {
        const actions = document.createElement("div");
        actions.className = "ow-public-actions";
        actions.append(primary);
        const guest = document.getElementById("gstj");
        if (guest) actions.append(guest);
        summary.after(actions);
      }
    }
    labelFields();
  }

  const previousListView = listView;
  listView = function () {
    previousListView();
    if (app.dataset.view === "mine") updateWishResults();
  };
  const previousPost = post;
  post = function () {
    previousPost();
    enhance();
  };
  skip?.addEventListener("click", (event) => {
    event.preventDefault();
    app.scrollIntoView();
    app.focus({ preventScroll: true });
  });

  enhance();
})();
