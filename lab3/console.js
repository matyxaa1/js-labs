// 3.1
{
  const body = document.querySelector("#books tbody");
  body.prepend(body.lastElementChild);
  console.log("После переноса", body.firstElementChild.cells[0].textContent);
  const rows = [...body.rows];
  rows.sort((a, b) => a.cells[0].textContent.localeCompare(b.cells[0].textContent, "ru"));
  body.append(...rows);

  const template = document.createElement("template");
  template.innerHTML = '<li><span class="title"></span></li>';
  for (const book of [books[0], books[3]]) {
    const copy = template.content.cloneNode(true);
    copy.querySelector("li").dataset.bookId = book.id;
    copy.querySelector(".title").textContent = book.title;
    document.getElementById("my-list").append(copy);
  }
}

// 3.2
{
  const login = document.getElementById("login");
  const button = document.getElementById("login-btn");
  button.addEventListener("click", () => {
    const hidden = login.classList.toggle("hidden");
    button.textContent = hidden ? "Войти" : "Закрыть";
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      login.classList.add("hidden");
      button.textContent = "Войти";
    }
  });
  const title = document.querySelector("h1");
  function first() { console.log("Первый обработчик"); }
  function second() { console.log("Второй обработчик"); }
  title.addEventListener("click", first);
  title.addEventListener("click", second);
  title.removeEventListener("click", first);
  document.addEventListener("click", event => {
    console.log(event.type, event.target.tagName, event.clientX, event.clientY);
  });
}

// 3.3
console.log(library.find().length);
console.log(library.find({ query: "БУЛ" }).map(b => b.title));
console.log(library.find({ genre: "Повесть" }).length);
console.log(library.find({ query: "гипер", genre: "Роман" }).length);
console.log(library.find({ sortKey: "title" }).map(b => b.title));
console.log(library.find({ sortKey: "year", sortDir: -1 })[0].title);
console.log(library.books[0].title);
