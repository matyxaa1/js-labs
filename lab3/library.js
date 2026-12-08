// 3.3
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

  // 3.5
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
    return loan;
  }
}
