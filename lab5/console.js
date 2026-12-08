// 5.2
(async () => {
  const res = await fetch("seed.json");
  console.log(res.status, res.ok);
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  console.log(data.books.length, data.users.map(user => user.login));

  const missing = await fetch("nothing.json");
  console.log(missing.status, missing.ok);

  try {
    await fetch("http://localhost:9/x.json");
  } catch (e) {
    console.log(e.name);
  }
})();
