class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const text = query.trim().toLowerCase();
    const result = this.books.filter(book =>
      (!genre || book.genre === genre) &&
      (book.title.toLowerCase().includes(text) || book.author.toLowerCase().includes(text))
    );
    if (sortKey) {
      result.sort((a, b) => {
        const x = a[sortKey], y = b[sortKey];
        const diff = typeof x === "string" ? x.localeCompare(y, "ru") : x - y;
        return diff * sortDir;
      });
    }
    return result;
  }

  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    const book = this.books.find(b => b.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available || this.loans.some(l => l.bookId === bookId && !l.returnedAt)) {
      throw new Error("Книга уже выдана");
    }
    const loan = {
      id: Math.max(0, ...this.loans.map(l => l.id)) + 1,
      bookId, userId: this.currentUser.id,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null, rating: null
    };
    this.loans.push(loan);
    book.available = false;
    this.save();
    return loan;
  }

  // Учебный профиль создаёт локальную проверку пароля при первом входе.
  async login(login, password) {
    const user = this.users.find(u => u.login === login);
    if (!user) throw new Error("Выберите профиль anna или boris");
    if (!password.trim()) throw new Error("Введите учебный пароль");
    if (!window.crypto?.subtle) throw new Error("Для входа откройте сайт через localhost или HTTPS");

    const salt = user.salt ?? Array.from(crypto.getRandomValues(new Uint8Array(16)));
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits({
      name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(salt), iterations: 600000
    }, key, 256);
    const hash = Array.from(new Uint8Array(bits)).join("-");
    if (user.hash && user.hash !== hash) throw new Error("Неверный пароль");
    user.salt = salt;
    user.hash = hash;
    this.currentUser = user;
    this.save();
    return user;
  }

  logout() {
    this.currentUser = null;
    this.save();
  }

  addBook(data) {
    const title = String(data.title ?? "").trim();
    const author = String(data.author ?? "").trim();
    const year = Number(data.year);
    if (title.length < 2) throw new Error("Введите название от двух символов");
    if (!author) throw new Error("Укажите автора");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Год должен быть целым числом от 1450 до 2026");
    }
    if (!["Роман", "Повесть", "Фантастика"].includes(data.genre)) {
      throw new Error("Выберите жанр из списка");
    }
    const book = {
      id: Math.max(0, ...this.books.map(b => b.id)) + 1,
      title, author, year, genre: data.genre, rating: 0,
      condition: data.condition || "new", available: data.available ?? true
    };
    this.books.push(book);
    this.save();
    return book;
  }

  getHistory(userId = this.currentUser?.id) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
  }

  myLoan(loanId) {
    if (!this.currentUser) throw new Error("Сначала войдите");
    const loan = this.loans.find(l => l.id === loanId && l.userId === this.currentUser.id);
    if (!loan) throw new Error("Выдача не найдена");
    return loan;
  }

  returnBook(loanId) {
    const loan = this.myLoan(loanId);
    if (loan.returnedAt) throw new Error("Книга уже возвращена");
    const book = this.books.find(b => b.id === loan.bookId);
    if (!book) throw new Error("Книга не найдена");
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    book.available = !this.loans.some(l => l.bookId === book.id && !l.returnedAt);
    this.save();
  }

  rateLoan(loanId, rating) {
    const loan = this.myLoan(loanId);
    if (!loan.returnedAt) throw new Error("Сначала верните книгу");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Выберите оценку от 1 до 5");
    }
    loan.rating = rating;
    const rated = this.loans.filter(l => l.bookId === loan.bookId && l.rating !== null);
    const sum = rated.reduce((total, l) => total + l.rating, 0);
    const book = this.books.find(b => b.id === loan.bookId);
    book.rating = Number((sum / rated.length).toFixed(1));
    this.save();
  }

  async load() {
    const saved = localStorage.getItem("library:lab6");
    const data = saved === null ? await this.loadSeed() : JSON.parse(saved);
    if (!data || ![data.books, data.users, data.loans].every(Array.isArray)) {
      throw new Error("Неверный формат данных");
    }
    this.books = data.books;
    this.users = data.users;
    this.loans = data.loans;
    // Активная выдача имеет приоритет над флагом в исходном каталоге.
    const issued = new Set(this.loans.filter(l => !l.returnedAt).map(l => l.bookId));
    this.books.forEach(book => {
      if (issued.has(book.id)) book.available = false;
    });
    this.currentUser = this.users.find(u => u.id === data.currentUserId) ?? null;
  }

  async loadSeed() {
    try {
      return await $.getJSON("seed.json");
    } catch (request) {
      if (!request.status) throw new Error("Откройте страницу через локальный HTTP-сервер");
      if (request.status === 200) throw new Error("Некорректный JSON");
      throw new Error("HTTP " + request.status);
    }
  }

  save() {
    localStorage.setItem("library:lab6", JSON.stringify({
      books: this.books, users: this.users, loans: this.loans,
      currentUserId: this.currentUser?.id ?? null
    }));
  }
}
