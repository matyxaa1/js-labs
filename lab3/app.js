const library = new Library({ books, users, loans });
const $ = selector => document.querySelector(selector);
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };
const search = $("#search-form");
const body = $("#books tbody");
$("#year").textContent = new Date().getFullYear();

// 3.4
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
  btn.addEventListener("click", () => take(book.id));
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
for (const th of document.querySelectorAll("th[data-sort]")) {
  th.addEventListener("click", () => sortBy(th));
}

// 3.5
library.currentUser = users[0];

function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
  } catch (error) {
    alert(error.message);
  }
}

function renderMyBooks() {
  const list = $("#my-list");
  list.replaceChildren();
  if (!library.currentUser) return;
  for (const loan of library.getActiveLoans(library.currentUser.id)) {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    li.textContent = book.title + " — взята " + loan.takenAt;
    list.append(li);
  }
}
refresh();
