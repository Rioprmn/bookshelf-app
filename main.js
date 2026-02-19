/* =========================================================
   KONFIGURASI & STATE GLOBAL
========================================================= */

// Key untuk localStorage
const STORAGE_KEY = 'BOOKSHELF_APPS';

// Array utama penyimpan semua buku
let books = [];


/* =========================================================
   LOCAL STORAGE HANDLER
========================================================= */

// Mengecek apakah browser mendukung localStorage
function isStorageExist() {
  if (typeof Storage === 'undefined') {
    alert('Browser tidak mendukung localStorage');
    return false;
  }
  return true;
}

// Menyimpan data buku ke localStorage
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

// Mengambil data dari localStorage
function loadDataFromStorage() {
  const storedData = localStorage.getItem(STORAGE_KEY);
  if (storedData) {
    books = JSON.parse(storedData);
  }
  renderBooks();
}


/* =========================================================
   BOOK OBJECT FACTORY
========================================================= */

// Membuat ID unik (timestamp)
function generateId() {
  return Number(new Date());
}

// Template object buku sesuai ketentuan Dicoding
function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year,
    isComplete,
  };
}


/* =========================================================
   TAMBAH BUKU BARU
========================================================= */

document.getElementById('bookForm').addEventListener('submit', function (event) {
  event.preventDefault();

  // Ambil nilai input
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = Number(document.getElementById('bookFormYear').value);
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  // Buat object buku baru
  const newBook = generateBookObject(
    generateId(),
    title,
    author,
    year,
    isComplete
  );

  // Simpan ke array dan localStorage
  books.push(newBook);
  saveData();
  renderBooks();

  // Reset form
  this.reset();
});


/* =========================================================
   RENDER BUKU KE HALAMAN
========================================================= */

function renderBooks(filteredBooks = books) {
  const incompleteList = document.getElementById('incompleteBookList');
  const completeList = document.getElementById('completeBookList');

  // Bersihkan rak sebelum render ulang
  incompleteList.innerHTML = '';
  completeList.innerHTML = '';

  for (const book of filteredBooks) {
    const bookElement = createBookElement(book);

    // Pisahkan berdasarkan status buku
    if (book.isComplete) {
      completeList.append(bookElement);
    } else {
      incompleteList.append(bookElement);
    }
  }
}

// Membuat elemen HTML buku (WAJIB sesuai data-testid)
function createBookElement(book) {
  const container = document.createElement('div');
  container.setAttribute('data-bookid', book.id);
  container.setAttribute('data-testid', 'bookItem');

  container.innerHTML = `
    <h3 data-testid="bookItemTitle">${book.title}</h3>
    <p data-testid="bookItemAuthor">Penulis: ${book.author}</p>
    <p data-testid="bookItemYear">Tahun: ${book.year}</p>
    <div>
      <button data-testid="bookItemIsCompleteButton">
        ${book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca'}
      </button>
      <button data-testid="bookItemDeleteButton">Hapus Buku</button>
      <button data-testid="bookItemEditButton">Edit Buku</button>
    </div>
  `;

  const [
    toggleButton,
    deleteButton,
    editButton
  ] = container.querySelectorAll('button');

  // Event handler tombol
  toggleButton.addEventListener('click', () => toggleBookStatus(book.id));
  deleteButton.addEventListener('click', () => deleteBook(book.id));
  editButton.addEventListener('click', () => editBook(book.id));

  return container;
}


/* =========================================================
   AKSI BUKU (PINDAH, HAPUS, EDIT)
========================================================= */

// Pindahkan buku antar rak
function toggleBookStatus(bookId) {
  const book = books.find(b => b.id === bookId);
  if (!book) return;

  book.isComplete = !book.isComplete;
  saveData();
  renderBooks();
}

// Hapus buku
function deleteBook(bookId) {
  const confirmDelete = confirm('Yakin ingin menghapus buku ini?');
  if (!confirmDelete) return;

  books = books.filter(book => book.id !== bookId);
  saveData();
  renderBooks();
}

// Edit buku (opsional)
function editBook(bookId) {
  const book = books.find(b => b.id === bookId);
  if (!book) return;

  const newTitle = prompt('Judul Buku', book.title);
  const newAuthor = prompt('Penulis Buku', book.author);
  const newYear = prompt('Tahun Rilis', book.year);

  if (newTitle && newAuthor && newYear) {
    book.title = newTitle;
    book.author = newAuthor;
    book.year = Number(newYear);
    saveData();
    renderBooks();
  }
}


/* =========================================================
   FITUR PENCARIAN
========================================================= */

document.getElementById('searchBook').addEventListener('submit', function (event) {
  event.preventDefault();

  const keyword = document
    .getElementById('searchBookTitle')
    .value
    .toLowerCase();

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(keyword)
  );

  renderBooks(filteredBooks);
});


/* =========================================================
   INISIALISASI APLIKASI
========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  if (isStorageExist()) {
    loadDataFromStorage();
  }
});
