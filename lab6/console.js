// Дополнительные примеры из ПР2–5. Запуск из консоли на странице library.html.
// Копия таблицы позволяет менять DOM, не затрагивая каталог и выдачи.
function demoDOM() {
  const $table = $("#books").clone();
  const $rows = $table.find("tbody").children(".book");
  if (!$rows.length) return console.log("Сначала сбросьте фильтр");

  const $first = $rows.first();
  console.log("Данные строки", $first.data());
  $rows.each(function () {
    const $row = $(this);
    $row.toggleClass("highlight", $row.find(".rating").data("value") >= 4.5);
  });
  console.log("Высокий рейтинг", $rows.filter(".highlight").length);
  console.log("Доступно", $rows.not(".unavailable").length);

  const $copy = $first.clone();
  $copy.find(".title").text("<i>Копия</i>");
  $table.find("tbody").prepend($copy);
  console.assert(!$copy.find(".title i").length, "Название должно остаться текстом");
  console.log("Следующая книга", $copy.next().find(".title").text());
  $copy.remove();
}

function demoEvents() {
  const $list = $("<ul>");
  const $item = $("<li>").text("Книга").appendTo($list);
  const log = event => console.log(event.type, $(event.currentTarget).prop("tagName"));
  $list.on("click.demo", "li", log).on("click.demo", log);
  $item.trigger("click");
  $item.on("click.demo", event => event.stopPropagation());
  $item.trigger("click");
  $item.off(".demo");
  $list.off(".demo");
}

function demoAjax() {
  $.getJSON("seed.json")
    .done(data => console.log(data.books.length, data.users.map(user => user.login)))
    .fail(request => console.log("Ошибка загрузки", request.status));
  $.getJSON("nothing.json").fail(request => console.log("Нет файла", request.status));
}
