// 2.1
{
  document.querySelector("h1").textContent = "Библиотека колледжа";
  document.getElementById("year").textContent = new Date().getFullYear();
  const auth = document.getElementById("auth");
  function addLink() {
    auth.insertAdjacentHTML("beforeend", ' <a href="#">Выйти</a>');
  }
  auth.textContent = "Здравствуйте, Анна!";
  addLink();
  console.log(auth.innerHTML);
  const name = "<b>Анна</b>";
  auth.textContent = "Здравствуйте, " + name + "!";
  addLink();
  console.log(auth.innerHTML); // Теги видны как текст.
  auth.innerHTML = "Здравствуйте, " + name + "!";
  addLink();
  console.log(auth.innerHTML); // Имя выделено жирным.
}

// 2.2
function typedData(row) {
  const data = { ...row.dataset };
  for (const key in data) {
    const value = data[key];
    if (value === "true" || value === "false") data[key] = value === "true";
    else if (value.trim() && Number.isFinite(Number(value))) data[key] = Number(value);
  }
  return data;
}
{
  document.querySelectorAll("th[data-sort]").forEach(th => console.log(th.dataset.sort));
  for (const btn of document.querySelectorAll(".take")) {
    btn.setAttribute("title", btn.disabled ? "Книга выдана" : "Взять книгу");
  }
  const row = document.querySelector('.book[data-id="6"]');
  row.dataset.available = "true";
  const btn = row.querySelector(".take");
  btn.disabled = false;
  btn.textContent = "Взять";
  btn.title = "Взять книгу";
  console.log({ ...row.dataset }, typedData(row));
}

// 2.3
{
  const rows = document.querySelectorAll(".book");
  const style = document.createElement("style");
  style.textContent = ".odd { background: #f4f4f4 } tr.highlight { background: #fff3b0 } .top { font-weight: bold }";
  document.head.append(style);
  rows.forEach((row, i) => {
    if (Number(row.querySelector(".rating").textContent) >= 4.5) row.classList.add("highlight");
    row.classList.toggle("odd", i % 2 === 0);
  });
  const login = document.getElementById("login");
  login.classList.remove("hidden");
  login.classList.add("hidden");
  console.log(rows[0].classList.contains("highlight"), rows[0].className);
  const issued = document.querySelectorAll('.book[data-available="false"]');
  issued.forEach(row => row.style.opacity = "0.5");
  issued.forEach(row => row.style.removeProperty("opacity"));
}

// 2.4
{
  const list = document.getElementById("my-list");
  function item(title) {
    const li = document.createElement("li");
    li.textContent = title;
    return li;
  }
  list.append(item("Гиперион"));
  list.prepend(item("Война и мир"));
  list.firstElementChild.after(item("Собачье сердце"));
  list.lastElementChild.remove();
  list.children[1].replaceWith(item("Солярис"));
  const body = document.querySelector("#books tbody");
  const copy = body.firstElementChild.cloneNode(true);
  copy.dataset.id = "7";
  copy.querySelector(".title").textContent = "Копия";
  body.append(copy);
  console.log(list.innerText, copy.outerHTML);

  list.insertAdjacentHTML("beforebegin", "<p>Начало списка</p>");
  list.insertAdjacentHTML("afterbegin", "<li>Война и мир</li>");
  list.insertAdjacentHTML("beforeend", "<li>Гиперион</li>");
  list.insertAdjacentHTML("afterend", "<p>Конец списка</p>");
  list.firstElementChild.insertAdjacentHTML("afterend", "<li>Собачье сердце</li>");
  list.lastElementChild.remove();
  list.children[1].insertAdjacentHTML("beforebegin", "<li>Солярис</li>");
  list.children[2].remove();
  console.log(list.parentElement.innerHTML);
  list.previousElementSibling.remove();
  list.nextElementSibling.remove();
}

// 2.5
function stars(value) {
  const n = Math.round(value);
  return "★".repeat(n) + "☆".repeat(5 - n);
}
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
    if (key === "rating") {
      cell.dataset.value = book.rating;
      cell.textContent = stars(book.rating);
      cell.title = book.rating;
      cell.classList.toggle("top", book.rating >= 4.7);
    }
  }
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "take";
  btn.disabled = !book.available;
  btn.title = book.available ? "Взять книгу" : "Книга выдана";
  btn.textContent = book.available ? "Взять" : "Выдана";
  row.insertCell().append(btn);
  return row;
}
function renderCatalog(list) {
  const body = document.querySelector("#books tbody");
  body.replaceChildren(...list.map(createRow));
  console.log("Каталог", Array.from(body.rows, row => row.cells[0].textContent));
}
renderCatalog(books);
renderCatalog(books.filter(b => b.available));
renderCatalog(books.filter(b => b.genre === "Роман"));
renderCatalog([...books].sort((a, b) => b.year - a.year));
renderCatalog([]);
renderCatalog([{ ...books[0], title: "<i>Тест</i>" }]);
console.assert(!document.querySelector(".title i"), "Название должно остаться текстом");
renderCatalog(books);

// 2.6
function renderMyBooks(userId) {
  const list = document.getElementById("my-list");
  let historyList = document.getElementById("history");
  if (!historyList) {
    const heading = document.createElement("h3");
    heading.textContent = "История";
    historyList = document.createElement("ul");
    historyList.id = "history";
    list.after(heading, historyList);
  }
  list.replaceChildren();
  historyList.replaceChildren();
  for (const loan of loans.filter(l => l.userId === userId)) {
    const book = books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    if (loan.returnedAt === null) {
      li.textContent = book.title + " — взята " + loan.takenAt;
      list.append(li);
    } else {
      li.textContent = book.title + " — " + stars(loan.rating);
      historyList.append(li);
    }
  }
  console.log(userId, list.innerText, historyList.innerText);
}
renderMyBooks(1);
renderMyBooks(2);
renderMyBooks(99);
renderMyBooks(1);
