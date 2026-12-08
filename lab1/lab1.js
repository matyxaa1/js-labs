// 1.1
{
  console.log(location.href, location.pathname.split("/").pop(), navigator.language,
    window.innerWidth, window.innerHeight, navigator.onLine);
  console.log(prompt("Как вас зовут?") ?? "Аноним");
  setTimeout(() => {
    location.hash = "#my";
    setTimeout(() => { location.hash = "#catalog"; }, 3000);
  }, 3000);
  let seconds = 0;
  const timer = setInterval(() => {
    seconds++;
    console.log("Вы на странице " + seconds + " с");
    if (seconds === 10) clearInterval(timer);
  }, 1000);
}

// 1.2
function countNodes(node) {
  const counts = { [node.nodeType]: 1 };
  for (const child of node.childNodes) {
    const part = countNodes(child);
    for (const type in part) counts[type] = (counts[type] || 0) + part[type];
  }
  return counts;
}
{
  // childNodes учитывает и текст между тегами, children — только элементы.
  for (const selector of ["nav", "#my-list", "#my", "main"]) {
    const el = document.querySelector(selector);
    console.log(selector, el.childNodes.length, el.children.length);
  }
  const list = document.getElementById("my-list");
  console.log(list.firstChild.nodeType, list.lastChild.nodeType);
  console.log(countNodes(document.querySelector("main")));
}

// 1.3
{
  const table = document.getElementById("books");
  const body = table.tBodies[0];
  console.log(Array.from(table.tHead.rows[0].cells, cell => cell.textContent));
  console.log(body.rows[2].cells[1].textContent);
  let oldest = body.rows[0];
  for (const row of body.rows) {
    console.log(row.cells[0].textContent + " — " + row.cells[2].textContent);
    if (+row.cells[2].textContent < +oldest.cells[2].textContent) oldest = row;
  }
  console.log(body.lastElementChild.cells[0].textContent);
  let current = body.firstElementChild;
  while (current) {
    console.log(current.dataset.id);
    current = current.nextElementSibling;
  }
  console.log(oldest.cells[0].textContent + " (" + oldest.cells[2].textContent + ")");
}

// 1.4
function titlesByGenre(genre) {
  return [...document.querySelectorAll("tr.book")].filter(row => row.dataset.genre === genre)
    .map(row => row.querySelector(".title").textContent);
}
{
  const all = selector => [...document.querySelectorAll(selector)];
  console.log(1, all(".book .title").map(cell => cell.textContent));
  console.log(2, all('.book[data-available="true"]').length);
  console.log(3, all('.book[data-available="false"] .title').map(cell => cell.textContent));
  console.log(4, all('.book[data-genre="Фантастика"]'));
  console.log(5, all("tr.book").filter(row => row.querySelector(".author").textContent.includes("Булгаков")));
  console.log(6, document.querySelector("#books tbody tr:last-child"));
  console.log(7, all("#books tbody tr:nth-child(even)"));
  console.log(8, all("th[data-sort]"));
  console.log(9, all('a[href^="#"]'));
  console.log(10, all("#add-form [required]"));
  for (const genre of ["Роман", "Повесть", "Фантастика"]) console.log(genre, titlesByGenre(genre));
}

// 1.5
function clearTable1() {
  document.querySelector("#books tbody").replaceChildren();
  console.log(document.getElementsByClassName("book").length === 0);
}
function clearTable2() {
  const rows = document.getElementsByClassName("book");
  while (rows.length) rows[0].remove();
  console.log(document.getElementsByClassName("book").length === 0);
}

// 1.6
if (typeof readBooks === "function") {
  console.table(readBooks());
  console.log(getBookRows(), getRowByBookId(2), getAvailableTitles(), findByAuthor("БУЛ"));
  console.log(getRowFromButton(document.querySelector(".take")), getMyBookIds());
}
