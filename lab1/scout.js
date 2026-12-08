// 1.6
function getBookRows() {
  return Array.from(document.querySelectorAll("tr.book"));
}

function getRowByBookId(id) {
  return getBookRows().find(row => row.dataset.id === String(id)) ?? null;
}

function getAvailableTitles() {
  return getBookRows().filter(row => row.dataset.available === "true")
    .map(row => row.querySelector(".title").textContent);
}

function findByAuthor(text) {
  const part = text.toLowerCase();
  return getBookRows().filter(row =>
    row.querySelector(".author").textContent.toLowerCase().includes(part)
  ).map(row => row.querySelector(".title").textContent);
}

function getRowFromButton(btn) {
  return btn.closest("tr.book");
}

function readBooks() {
  return getBookRows().map(row => ({
    id: Number(row.dataset.id),
    title: row.querySelector(".title").textContent,
    author: row.querySelector(".author").textContent,
    year: Number(row.querySelector(".year").textContent),
    genre: row.dataset.genre,
    available: row.dataset.available === "true",
    rating: Number(row.querySelector(".rating").textContent)
  }));
}

function getMyBookIds() {
  return Array.from(document.querySelectorAll("#my-list [data-book-id]"),
    item => Number(item.dataset.bookId));
}
