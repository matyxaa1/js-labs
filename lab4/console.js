// 4.1
{
  document.body.addEventListener("click", () => console.log("BODY"));
  document.querySelector("#books").addEventListener("click", () => console.log("books"));
  document.querySelector("#books tbody").addEventListener("click", () => console.log("TBODY"));
  const catalog = document.querySelector("#catalog");
  catalog.addEventListener("click", () => console.log("catalog"));
  catalog.addEventListener("click", () => console.log("catalog capture"), true);
}

// 4.1.2
{
  document.body.addEventListener("click", () => console.log("BODY"));
  document.querySelector("#books tbody").addEventListener("click", event => {
    console.log("TBODY");
    event.stopPropagation();
  });
}
