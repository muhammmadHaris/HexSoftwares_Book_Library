// Book Library Management System
class BookLibrary {
  constructor() {
      this.books = JSON.parse(localStorage.getItem('bookLibrary')) || [];
      this.borrowingHistory = JSON.parse(localStorage.getItem('borrowingHistory')) || [];
      this.init();
  }
  
  init() {
      this.setupEventListeners();
      this.setupBookRotation();
      this.renderLibrary();
      this.updateStats();
      
      // Add some sample books if library is empty
      if (this.books.length === 0) {
          this.addSampleBooks();
      }
  }
  
  setupEventListeners() {
      // Navigation smooth scrolling
      document.querySelectorAll('.nav-link').forEach(link => {
          link.addEventListener('click', (e) => {
              e.preventDefault();
              const targetId = link.getAttribute('href').substring(1);
              const targetSection = document.getElementById(targetId);
              
              if (targetSection) {
                  window.scrollTo({
                      top: targetSection.offsetTop - 100,
                      behavior: 'smooth'
                  });
              }
              
              // Update active nav link
              document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
              link.classList.add('active');
          });
      });
      
      // Search functionality
      document.querySelector('.search-bar button').addEventListener('click', () => {
          this.handleSearch();
      });
      
      document.querySelector('.search-bar input').addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
              this.handleSearch();
          }
      });
      
      // Library search and filter
      document.getElementById('library-search').addEventListener('input', () => {
          this.filterBooks();
      });
      
      document.getElementById('category-filter').addEventListener('change', () => {
          this.filterBooks();
      });
      
      // Add book modal
      document.getElementById('add-book-btn').addEventListener('click', () => {
          this.openAddBookModal();
      });
      
      document.getElementById('cancel-add').addEventListener('click', () => {
          this.closeAddBookModal();
      });
      
      document.getElementById('add-book-form').addEventListener('submit', (e) => {
          e.preventDefault();
          this.addBookFromForm();
      });
      
      // Modal close buttons
      document.querySelectorAll('.close').forEach(closeBtn => {
          closeBtn.addEventListener('click', (e) => {
              const modal = e.target.closest('.modal');
              modal.style.display = 'none';
          });
      });
      
      // Close modal when clicking outside
      window.addEventListener('click', (e) => {
          if (e.target.classList.contains('modal')) {
              e.target.style.display = 'none';
          }
      });
      
      // Shop Now button
      document.querySelector('.cta-button').addEventListener('click', () => {
          alert('Redirecting to our book store...');
      });
      
      // Sign In button
      document.querySelector('.sign-in-btn').addEventListener('click', () => {
          alert('Sign In functionality would go here');
      });
  }
  
  setupBookRotation() {
      const books = document.querySelectorAll('.rotating-book');
      let currentIndex = 0;
      
      // Show first book
      books[0].classList.add('active');
      
      // Rotate books every 3 seconds
      setInterval(() => {
          books[currentIndex].classList.remove('active');
          currentIndex = (currentIndex + 1) % books.length;
          books[currentIndex].classList.add('active');
      }, 3000);
  }
  
  handleSearch() {
      const searchTerm = document.querySelector('.search-bar input').value.toLowerCase();
      if (searchTerm) {
          alert(`Searching for: ${searchTerm}`);
          // In a real app, this would filter or search the book collection
      }
  }
  
  addSampleBooks() {
      const sampleBooks = [
          {
              id: 1,
              title: "To Kill a Mockingbird",
              author: "Harper Lee",
              category: "Fiction",
              isbn: "978-0061120084",
              year: 1960,
              status: "available",
              image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
          },
          {
              id: 2,
              title: "1984",
              author: "George Orwell",
              category: "Fiction",
              isbn: "978-0451524935",
              year: 1949,
              status: "available",
              image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
          },
          {
              id: 3,
              title: "The Great Gatsby",
              author: "F. Scott Fitzgerald",
              category: "Fiction",
              isbn: "978-0743273565",
              year: 1925,
              status: "borrowed",
              image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
              borrowedBy: "John Doe",
              borrowDate: "2023-05-15"
          },
          {
              id: 4,
              title: "Sapiens: A Brief History of Humankind",
              author: "Yuval Noah Harari",
              category: "Non-Fiction",
              isbn: "978-0062316097",
              year: 2014,
              status: "available",
              image: "https://images.unsplash.com/photo-1589998059171-988d887df646?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
          }
      ];
      
      this.books = sampleBooks;
      this.saveToLocalStorage();
  }
  
  renderLibrary() {
      const booksGrid = document.getElementById('books-grid');
      booksGrid.innerHTML = '';
      
      if (this.books.length === 0) {
          booksGrid.innerHTML = '<p class="no-books">No books in your library yet. Add some books to get started!</p>';
          return;
      }
      
      this.books.forEach(book => {
          const bookCard = document.createElement('div');
          bookCard.className = 'library-book-card';
          bookCard.innerHTML = `
              <div class="library-book-image" style="background-image: url('${book.image}')">
                  <span class="library-book-status status-${book.status}">${book.status}</span>
              </div>
              <div class="library-book-info">
                  <h3>${book.title}</h3>
                  <p>by ${book.author}</p>
                  <p>${book.category} • ${book.year}</p>
              </div>
          `;
          
          bookCard.addEventListener('click', () => {
              this.showBookDetails(book.id);
          });
          
          booksGrid.appendChild(bookCard);
      });
      
      this.renderBorrowingHistory();
  }
  
  renderBorrowingHistory() {
      const historyList = document.getElementById('history-list');
      historyList.innerHTML = '';
      
      if (this.borrowingHistory.length === 0) {
          historyList.innerHTML = '<p class="no-history">No borrowing history yet.</p>';
          return;
      }
      
      // Show only last 5 records
      const recentHistory = this.borrowingHistory.slice(-5).reverse();
      
      recentHistory.forEach(record => {
          const historyItem = document.createElement('div');
          historyItem.className = 'history-item';
          historyItem.innerHTML = `
              <div>
                  <span class="history-book">${record.bookTitle}</span>
                  <div>Borrowed by: ${record.borrower}</div>
              </div>
              <div class="history-dates">
                  <div>${new Date(record.borrowDate).toLocaleDateString()}</div>
                  <div>${record.returnDate ? new Date(record.returnDate).toLocaleDateString() : 'Not returned'}</div>
              </div>
          `;
          historyList.appendChild(historyItem);
      });
  }
  
  filterBooks() {
      const searchTerm = document.getElementById('library-search').value.toLowerCase();
      const categoryFilter = document.getElementById('category-filter').value;
      
      const filteredBooks = this.books.filter(book => {
          const matchesSearch = book.title.toLowerCase().includes(searchTerm) || 
                               book.author.toLowerCase().includes(searchTerm);
          const matchesCategory = categoryFilter === 'all' || book.category === categoryFilter;
          
          return matchesSearch && matchesCategory;
      });
      
      this.renderFilteredBooks(filteredBooks);
  }
  
  renderFilteredBooks(books) {
      const booksGrid = document.getElementById('books-grid');
      booksGrid.innerHTML = '';
      
      if (books.length === 0) {
          booksGrid.innerHTML = '<p class="no-books">No books match your search criteria.</p>';
          return;
      }
      
      books.forEach(book => {
          const bookCard = document.createElement('div');
          bookCard.className = 'library-book-card';
          bookCard.innerHTML = `
              <div class="library-book-image" style="background-image: url('${book.image}')">
                  <span class="library-book-status status-${book.status}">${book.status}</span>
              </div>
              <div class="library-book-info">
                  <h3>${book.title}</h3>
                  <p>by ${book.author}</p>
                  <p>${book.category} • ${book.year}</p>
              </div>
          `;
          
          bookCard.addEventListener('click', () => {
              this.showBookDetails(book.id);
          });
          
          booksGrid.appendChild(bookCard);
      });
  }
  
  updateStats() {
      document.getElementById('total-books').textContent = this.books.length;
      
      const availableBooks = this.books.filter(book => book.status === 'available').length;
      document.getElementById('available-books').textContent = availableBooks;
      
      const borrowedBooks = this.books.filter(book => book.status === 'borrowed').length;
      document.getElementById('borrowed-books').textContent = borrowedBooks;
      
      const categories = new Set(this.books.map(book => book.category));
      document.getElementById('total-categories').textContent = categories.size;
  }
  
  openAddBookModal() {
      document.getElementById('add-book-modal').style.display = 'block';
  }
  
  closeAddBookModal() {
      document.getElementById('add-book-modal').style.display = 'none';
      document.getElementById('add-book-form').reset();
  }
  
  addBookFromForm() {
      const title = document.getElementById('book-title').value;
      const author = document.getElementById('book-author').value;
      const category = document.getElementById('book-category').value;
      const isbn = document.getElementById('book-isbn').value;
      const year = document.getElementById('book-year').value;
      
      if (!title || !author) {
          alert('Please fill in all required fields');
          return;
      }
      
      const newBook = {
          id: Date.now(),
          title,
          author,
          category,
          isbn: isbn || 'Not specified',
          year: year || 'Unknown',
          status: 'available',
          image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
      };
      
      this.books.push(newBook);
      this.saveToLocalStorage();
      this.renderLibrary();
      this.updateStats();
      this.closeAddBookModal();
      
      alert('Book added successfully!');
  }
  
  showBookDetails(bookId) {
      const book = this.books.find(b => b.id === bookId);
      if (!book) return;
      
      const modal = document.getElementById('book-details-modal');
      const bookDetails = document.getElementById('book-details');
      
      bookDetails.innerHTML = `
          <h2>${book.title}</h2>
          <div class="book-detail-info">
              <p><strong>Author:</strong> ${book.author}</p>
              <p><strong>Category:</strong> ${book.category}</p>
              <p><strong>ISBN:</strong> ${book.isbn}</p>
              <p><strong>Year:</strong> ${book.year}</p>
              <p><strong>Status:</strong> <span class="library-book-status status-${book.status}">${book.status}</span></p>
              ${book.status === 'borrowed' ? `
                  <p><strong>Borrowed by:</strong> ${book.borrowedBy}</p>
                  <p><strong>Borrowed on:</strong> ${book.borrowDate}</p>
              ` : ''}
          </div>
          <div class="book-actions">
              ${book.status === 'available' ? 
                  '<button class="action-btn borrow-btn" id="borrow-book-btn">Borrow Book</button>' : 
                  '<button class="action-btn return-btn" id="return-book-btn">Return Book</button>'
              }
              <button class="action-btn delete-btn" id="delete-book-btn">Delete Book</button>
          </div>
      `;
      
      // Add event listeners to action buttons
      if (book.status === 'available') {
          document.getElementById('borrow-book-btn').addEventListener('click', () => {
              this.borrowBook(bookId);
          });
      } else {
          document.getElementById('return-book-btn').addEventListener('click', () => {
              this.returnBook(bookId);
          });
      }
      
      document.getElementById('delete-book-btn').addEventListener('click', () => {
          this.deleteBook(bookId);
      });
      
      modal.style.display = 'block';
  }
  
  borrowBook(bookId) {
      const bookIndex = this.books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) return;
      
      const borrower = prompt('Enter borrower name:');
      if (!borrower) return;
      
      this.books[bookIndex].status = 'borrowed';
      this.books[bookIndex].borrowedBy = borrower;
      this.books[bookIndex].borrowDate = new Date().toISOString().split('T')[0];
      
      // Add to borrowing history
      this.borrowingHistory.push({
          bookId: bookId,
          bookTitle: this.books[bookIndex].title,
          borrower: borrower,
          borrowDate: new Date().toISOString(),
          returnDate: null
      });
      
      this.saveToLocalStorage();
      this.renderLibrary();
      this.updateStats();
      document.getElementById('book-details-modal').style.display = 'none';
      
      alert('Book borrowed successfully!');
  }
  
  returnBook(bookId) {
      const bookIndex = this.books.findIndex(b => b.id === bookId);
      if (bookIndex === -1) return;
      
      this.books[bookIndex].status = 'available';
      delete this.books[bookIndex].borrowedBy;
      delete this.books[bookIndex].borrowDate;
      
      // Update borrowing history
      const borrowRecord = this.borrowingHistory.find(record => 
          record.bookId === bookId && !record.returnDate
      );
      
      if (borrowRecord) {
          borrowRecord.returnDate = new Date().toISOString();
      }
      
      this.saveToLocalStorage();
      this.renderLibrary();
      this.updateStats();
      document.getElementById('book-details-modal').style.display = 'none';
      
      alert('Book returned successfully!');
  }
  
  deleteBook(bookId) {
      if (!confirm('Are you sure you want to delete this book?')) return;
      
      this.books = this.books.filter(b => b.id !== bookId);
      this.saveToLocalStorage();
      this.renderLibrary();
      this.updateStats();
      document.getElementById('book-details-modal').style.display = 'none';
      
      alert('Book deleted successfully!');
  }
  
  saveToLocalStorage() {
      localStorage.setItem('bookLibrary', JSON.stringify(this.books));
      localStorage.setItem('borrowingHistory', JSON.stringify(this.borrowingHistory));
  }
}

// Initialize the library when the page loads
document.addEventListener('DOMContentLoaded', () => {
  new BookLibrary();
});