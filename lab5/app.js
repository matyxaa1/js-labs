const library = new Library();
const $ = selector => document.querySelector(selector);
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };
const search = $("#search-form");
const body = $("#books tbody");
$("#year").textContent = new Date().getFullYear();

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;
  for (const key of ["title", "author", "year", "genre", "rating"]) {
    const cell = row.insertCell();
    cell.className = key;
    cell.textContent = book[key];
  }
  const btn = document.createElement("button");
  btn.className = "take";
  btn.type = "button";
  btn.disabled = !book.available;
  btn.textContent = book.available ? "Взять" : "Выдана";
  row.insertCell().append(btn);
  return row;
}

function renderCatalog(list) {
  body.replaceChildren(...list.map(createRow));
  if (!list.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 6;
    cell.textContent = "Книг по запросу нет";
  }
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
  renderAuth();
}

function updateSearch() {
  state.query = search.elements.q.value;
  state.genre = search.elements.genre.value;
  refresh();
}
search.elements.q.addEventListener("input", updateSearch);
search.elements.genre.addEventListener("change", updateSearch);
search.addEventListener("submit", event => {
  event.preventDefault();
  updateSearch();
});

function sortBy(th) {
  const key = th.dataset.sort;
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  for (const cell of th.parentElement.cells) cell.removeAttribute("aria-sort");
  th.setAttribute("aria-sort", state.sortDir === 1 ? "ascending" : "descending");
  refresh();
}

$("#books thead").addEventListener("click", e => {
  const th = e.target.closest("th[data-sort]");
  if (!th) return;
  sortBy(th);
});
body.addEventListener("click", e => {
  const btn = e.target.closest("button.take");
  if (!btn) return;
  const id = Number(btn.closest("tr").dataset.id);
  act(() => library.takeBook(id), "Книга добавлена в раздел «Мои книги»");
});

const loginForm = $("#login-form");
function showMessage(text, error = false) {
  const message = $("#message");
  message.textContent = text;
  message.classList.toggle("error", error);
}

function act(action, success) {
  try {
    action();
    refresh();
    showMessage(success);
  } catch (error) {
    showMessage(error.message, true);
  }
}

function renderAuth() {
  const user = library.currentUser;
  const button = document.createElement("button");
  button.type = "button";
  button.id = user ? "logout-btn" : "login-btn";
  button.textContent = user ? "Выйти" : ($("#login").classList.contains("hidden") ? "Войти" : "Закрыть");
  $("#auth").replaceChildren(user ? "Здравствуйте, " + user.name + "! " : "Гость. ", button);
}

$("#auth").addEventListener("click", e => {
  if (e.target.closest("#logout-btn")) {
    act(() => library.logout(), "Вы вышли из аккаунта");
  } else if (e.target.closest("#login-btn")) {
    $("#login").classList.toggle("hidden");
    $("#login-error").textContent = "";
    renderAuth();
    if (!$("#login").classList.contains("hidden")) loginForm.elements.login.focus();
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    $("#login").classList.add("hidden");
    renderAuth();
  }
});
loginForm.addEventListener("submit", e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(loginForm));
  try {
    library.login(data.login.trim(), data.password);
    loginForm.reset();
    $("#login-error").textContent = "";
    $("#login").classList.add("hidden");
    showMessage("");
    refresh();
  } catch (error) {
    $("#login-error").textContent = error.message;
  }
});

const addForm = $("#add-form");
addForm.addEventListener("reset", () => { $("#add-error").textContent = ""; });
addForm.addEventListener("submit", e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(addForm));
  data.available = addForm.elements.available.checked;
  try {
    const book = library.addBook(data);
    addForm.reset();
    search.reset();
    updateSearch();
    showMessage("Добавлена книга «" + book.title + "»");
  } catch (error) {
    $("#add-error").textContent = error.message;
  }
});

function renderMyBooks() {
  const active = $("#my-list");
  const historyList = $("#history");
  active.replaceChildren();
  historyList.replaceChildren();
  const user = library.currentUser;
  $("#my-note").textContent = user ? "" : "Войдите, чтобы увидеть свои книги";
  if (!user) return;
  const current = library.getActiveLoans(user.id);
  if (!current.length) $("#my-note").textContent = "Сейчас у вас нет книг";
  for (const loan of [...current, ...library.getHistory(user.id)]) {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    li.dataset.id = loan.id;
    if (!loan.returnedAt) {
      li.textContent = book.title + " — взята " + loan.takenAt + " ";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "return";
      btn.textContent = "Вернуть";
      li.append(btn);
      active.append(li);
    } else {
      li.textContent = book.title + " — возвращена " + loan.returnedAt + " ";
      const select = document.createElement("select");
      select.className = "rate";
      select.setAttribute("aria-label", "Оценка книги «" + book.title + "»");
      select.add(new Option("Оценить", ""));
      select.options[0].disabled = true;
      for (let n = 1; n <= 5; n++) select.add(new Option("★".repeat(n) + "☆".repeat(5 - n), n));
      select.value = loan.rating ?? "";
      li.append(select);
      historyList.append(li);
    }
  }
}

$("#my-list").addEventListener("click", e => {
  const button = e.target.closest(".return");
  if (!button) return;
  const id = Number(button.closest("li").dataset.id);
  act(() => library.returnBook(id), "Книга возвращена");
});
$("#history").addEventListener("change", e => {
  if (!e.target.matches(".rate")) return;
  const id = Number(e.target.closest("li").dataset.id);
  act(() => library.rateLoan(id, Number(e.target.value)), "Оценка сохранена");
});

// 5.1
const originalTitle = document.title;
window.addEventListener("resize", () => console.log(window.innerWidth));
document.addEventListener("visibilitychange", () => {
  document.title = document.hidden ? "Вернись" : originalTitle;
});

// 5.3
async function init() {
  $("#top").inert = true;
  $("main").inert = true;
  showMessage("Загрузка каталога…");
  try {
    await library.load();
    refresh();
    showMessage("");
    $("#top").inert = false;
    $("main").inert = false;
  } catch (error) {
    showMessage("Не удалось загрузить данные: " + error.message, true);
  }
}
init();
