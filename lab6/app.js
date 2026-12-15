"use strict";

const library = new Library();
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

const $search = $("#search-form");
const $body = $("#books tbody");
const $auth = $("#auth");
const $login = $("#login-form");
const $add = $("#add-form");
const $active = $("#my-list");
const $history = $("#history");

// 6.2. Создание элементов и вывод данных
function stars(value) {
  const count = Math.round(value);
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function createRow(book) {
  const $row = $("<tr>", { class: "book" }).attr({
    "data-id": book.id,
    "data-genre": book.genre,
    "data-available": book.available
  }).toggleClass("unavailable", !book.available);

  for (const key of ["title", "author", "year", "genre"]) {
    $("<td>", { class: key }).text(book[key]).appendTo($row);
  }
  $("<td>", { class: "rating" })
    .attr("data-value", book.rating)
    .attr("title", book.rating ? stars(book.rating) : "Пока нет оценок")
    .toggleClass("top", book.rating >= 4.7)
    .text(book.rating || "—")
    .appendTo($row);

  const $button = $("<button>", { type: "button", class: "take" })
    .prop("disabled", !book.available)
    .text(book.available ? "Взять" : "Выдана")
    .attr("title", book.available ? "Взять книгу" : "Книга недоступна");
  return $row.append($("<td>").append($button));
}

function renderCatalog() {
  const books = library.find(state);
  $("#count").text(books.length + " из " + library.books.length);
  $body.empty();
  if (!books.length) {
    $body.append($("<tr>").append($("<td>", { colspan: 6 }).text("Книг по запросу нет")));
  }
  for (const book of books) $body.append(createRow(book));
}

function renderAuth() {
  const user = library.currentUser;
  const open = !$("#login").hasClass("hidden");
  const $button = $("<button>", { type: "button" });
  if (user) {
    $button.attr("id", "logout-btn").text("Выйти");
  } else {
    $button.attr({ id: "login-btn", "aria-controls": "login", "aria-expanded": String(open) })
      .text(open ? "Закрыть" : "Войти");
  }
  $auth.text(user ? "Здравствуйте, " + user.name + "! " : "Гость ").append($button);
}

function ratingSelect(book, loan) {
  const $select = $("<select>", { class: "rate" })
    .attr("aria-label", "Оценка книги «" + book.title + "»");
  $select.append($("<option>").val("").text("Оценить").prop("disabled", true));
  for (let i = 1; i <= 5; i++) {
    $select.append($("<option>").val(i).text(stars(i)));
  }
  return $select.val(loan.rating ?? "");
}

function renderMyBooks() {
  $active.empty();
  $history.empty();
  const user = library.currentUser;
  const current = user ? library.getActiveLoans(user.id) : [];
  const history = user ? library.getHistory(user.id) : [];
  $("#my-note").text(!user ? "Войдите, чтобы увидеть свои книги" :
    current.length ? "" : "Сейчас у вас нет книг");
  $("#my h3").toggle(history.length > 0);

  for (const loan of [...current, ...history]) {
    const book = library.books.find(b => b.id === loan.bookId);
    const $item = $("<li>").attr({ "data-id": loan.id, "data-book-id": book.id });
    const date = loan.returnedAt ? "Возвращена " + loan.returnedAt : "Взята " + loan.takenAt;
    const $label = $("<span>").text(book.title).append($("<small>").text(date));
    $item.append($label);
    if (loan.returnedAt) {
      $history.append($item.append(ratingSelect(book, loan)));
    } else {
      $active.append($item.append($("<button>", { type: "button", class: "return" }).text("Вернуть")));
    }
  }
}

function showMessage(text, error = false) {
  $("#message").text(text).toggleClass("error", error);
}

function act(action, message) {
  try {
    action();
    renderCatalog();
    renderMyBooks();
    showMessage(message);
  } catch (error) {
    showMessage(error.message, true);
  }
}

// 6.1. Формы и делегирование событий
function updateSearch() {
  state.query = $search.find("[name=q]").val();
  state.genre = $search.find("[name=genre]").val();
  renderCatalog();
}

$search.on("input", "[name=q]", updateSearch)
  .on("change", "[name=genre]", updateSearch)
  .on("submit", function (event) {
    event.preventDefault();
    updateSearch();
  });

$("#books thead").on("click", "th[data-sort]", function () {
  const $column = $(this);
  const key = $column.data("sort");
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  $column.siblings().removeAttr("aria-sort");
  $column.attr("aria-sort", state.sortDir === 1 ? "ascending" : "descending");
  renderCatalog();
});

// Строки меняются при поиске и сортировке, обработчик остаётся на tbody.
$body.on("click", ".take", function () {
  const id = $(this).closest("tr").data("id");
  act(() => library.takeBook(id), "Книга добавлена в раздел «Мои книги»");
});

$active.on("click", ".return", function () {
  const id = $(this).closest("li").data("id");
  act(() => library.returnBook(id), "Книга возвращена");
});

$history.on("change", ".rate", function () {
  const id = $(this).closest("li").data("id");
  const rating = Number($(this).val());
  act(() => library.rateLoan(id, rating), "Оценка сохранена");
});

function toggleLogin(open) {
  $("#login").toggleClass("hidden", !open);
  $("#login-error").text("");
  renderAuth();
  if (open) $login.find("[name=login]").trigger("focus");
  else {
    $login.trigger("reset");
    $auth.find("button").trigger("focus");
  }
}

$auth.on("click", "#login-btn", () => toggleLogin($("#login").hasClass("hidden")));
$auth.on("click", "#logout-btn", () => {
  act(() => library.logout(), "Вы вышли из аккаунта");
  renderAuth();
});

$(document).on("keydown", event => {
  if (event.key === "Escape" && !$("#login").hasClass("hidden") && !$login.find("button").prop("disabled")) {
    toggleLogin(false);
  }
});

$login.on("submit", async function (event) {
  event.preventDefault();
  const $controls = $login.find(":input").add("#login-btn");
  if ($controls.is(":disabled")) return;
  const login = $login.find("[name=login]").val().trim();
  const password = $login.find("[name=password]").val();
  try {
    $controls.prop("disabled", true);
    await library.login(login, password);
    toggleLogin(false);
    showMessage("");
    renderMyBooks();
  } catch (error) {
    $("#login-error").text(error.message);
  } finally {
    $controls.prop("disabled", false);
  }
});

$add.on("reset", () => $("#add-error").text(""));
$add.on("submit", function (event) {
  event.preventDefault();
  const data = {};
  $add.serializeArray().forEach(({ name, value }) => { data[name] = value; });
  data.available = $add.find("[name=available]").prop("checked");
  try {
    const book = library.addBook(data);
    $add.trigger("reset");
    $search.trigger("reset");
    updateSearch();
    showMessage("Добавлена книга «" + book.title + "»");
  } catch (error) {
    $("#add-error").text(error.message);
  }
});

const originalTitle = $("title").text();
$(window).on("resize", () => console.log($(window).width()));
$(document).on("visibilitychange", function () {
  $("title").text($(this).prop("hidden") ? "Вернись" : originalTitle);
});

async function init() {
  $("#retry").prop("hidden", true);
  showMessage("Загрузка каталога…");
  try {
    await library.load();
    renderAuth();
    renderCatalog();
    renderMyBooks();
    showMessage("");
    $("#top, main").prop("inert", false);
  } catch (error) {
    showMessage("Не удалось загрузить данные: " + error.message, true);
    $("#retry").prop("hidden", false);
  }
}

$("#year").text(new Date().getFullYear());
$("#retry").on("click", init);
init();
