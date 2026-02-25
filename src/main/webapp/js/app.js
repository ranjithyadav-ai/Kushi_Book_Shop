// Global variables
let currentUser = null;
let books = [];
let cart = [];
let authors = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    loadInitialData();
    setupEventListeners();
});

// Check authentication
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        updateWelcomeMessage();
    } else {
        // Redirect to login if not on login page
        if (!window.location.pathname.includes('index.html')) {
            window.location.href = '../index.html';
        }
    }
}

// Load initial data
function loadInitialData() {
    loadBooks();
    loadCart();
    loadAuthors();
}

// Load books from localStorage
function loadBooks() {
    const storedBooks = localStorage.getItem('books');
    if (storedBooks) {
        books = JSON.parse(storedBooks);
    } else {
        // Sample books
        books = [
            {
                id: 1,
                isbn: '978-0132350884',
                title: 'Clean Code',
                author: 'Robert C. Martin',
                publisher: 'Prentice Hall',
                price: 45.99,
                quantity: 10,
                description: 'A Handbook of Agile Software Craftsmanship'
            },
            {
                id: 2,
                isbn: '978-0201633610',
                title: 'Design Patterns',
                author: 'Erich Gamma',
                publisher: 'Addison-Wesley',
                price: 54.99,
                quantity: 5,
                description: 'Elements of Reusable Object-Oriented Software'
            },
            {
                id: 3,
                isbn: '978-0321125217',
                title: 'Domain-Driven Design',
                author: 'Eric Evans',
                publisher: 'Addison-Wesley',
                price: 62.99,
                quantity: 3,
                description: 'Tackling Complexity in the Heart of Software'
            }
        ];
        saveBooks();
    }

    displayBooks();
}

// Save books to localStorage
function saveBooks() {
    localStorage.setItem('books', JSON.stringify(books));
}

// Load cart from localStorage
function loadCart() {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
        cart = JSON.parse(storedCart);
        updateCartCount();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Update cart count
function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

// Load authors from books
function loadAuthors() {
    authors = [...new Set(books.map(book => book.author))];
    const filterAuthor = document.getElementById('filterAuthor');
    if (filterAuthor) {
        filterAuthor.innerHTML = '<option value="">All Authors</option>' +
            authors.map(author => `<option value="${author}">${author}</option>`).join('');
    }
}

// Update welcome message
function updateWelcomeMessage() {
    const welcomeUser = document.getElementById('welcomeUser');
    if (welcomeUser && currentUser) {
        welcomeUser.textContent = `Welcome, ${currentUser.fullName || currentUser.username}`;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keyup', searchBooks);
    }
}

// Login handler
function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');

    // Simple authentication (demo only - not for production)
    const users = [
        { username: 'admin', password: 'admin123', fullName: 'Administrator', role: 'ADMIN' },
        { username: 'user', password: 'user123', fullName: 'Regular User', role: 'USER' }
    ];

    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'pages/dashboard.html';
    } else {
        errorMessage.textContent = 'Invalid username or password';
        errorMessage.style.display = 'block';
    }
}

// Logout handler
function handleLogout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('cart');
    window.location.href = '../index.html';
}

// Display books in grid
function displayBooks() {
    const booksGrid = document.getElementById('booksGrid');
    if (!booksGrid) return;

    booksGrid.innerHTML = books.map(book => `
        <div class="book-card">
            <div class="book-title">${book.title}</div>
            <div class="book-author">by ${book.author}</div>
            <div class="book-isbn">ISBN: ${book.isbn}</div>
            <div class="book-price">$${book.price.toFixed(2)}</div>
            <div class="book-quantity">In Stock: ${book.quantity}</div>
            <div class="book-description">${book.description || 'No description available'}</div>
            <div class="book-actions">
                ${book.quantity > 0 ? `
                    <div class="quantity-control">
                        <button onclick="updateCartQuantity(${book.id}, -1)">-</button>
                        <span id="qty-${book.id}">1</span>
                        <button onclick="updateCartQuantity(${book.id}, 1)">+</button>
                    </div>
                    <button class="btn-success" onclick="addToCart(${book.id})">Add to Cart</button>
                ` : '<span class="out-of-stock">Out of Stock</span>'}
                ${currentUser && currentUser.role === 'ADMIN' ? `
                    <button class="btn-secondary" onclick="editBook(${book.id})">Edit</button>
                    <button class="btn-danger" onclick="deleteBook(${book.id})">Delete</button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Display books in table
function displayBooksTable() {
    const tableBody = document.getElementById('booksTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = books.map(book => `
        <tr>
            <td>${book.isbn}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.publisher}</td>
            <td>$${book.price.toFixed(2)}</td>
            <td>${book.quantity}</td>
            <td>
                <button class="btn-secondary" onclick="editBook(${book.id})">Edit</button>
                <button class="btn-danger" onclick="deleteBook(${book.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Search books
function searchBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm) ||
        book.isbn.toLowerCase().includes(searchTerm)
    );

    displayFilteredBooks(filteredBooks);
}

// Filter books by author
function filterBooks() {
    const author = document.getElementById('filterAuthor').value;
    const filteredBooks = author ? books.filter(book => book.author === author) : books;
    displayFilteredBooks(filteredBooks);
}

// Display filtered books
function displayFilteredBooks(filteredBooks) {
    const booksGrid = document.getElementById('booksGrid');
    if (!booksGrid) return;

    booksGrid.innerHTML = filteredBooks.map(book => `
        <div class="book-card">
            <div class="book-title">${book.title}</div>
            <div class="book-author">by ${book.author}</div>
            <div class="book-price">$${book.price.toFixed(2)}</div>
            <div class="book-quantity">In Stock: ${book.quantity}</div>
            <button class="btn-primary" onclick="addToCart(${book.id})">Add to Cart</button>
        </div>
    `).join('');
}

// Update cart quantity
function updateCartQuantity(bookId, change) {
    const qtySpan = document.getElementById(`qty-${bookId}`);
    if (qtySpan) {
        let qty = parseInt(qtySpan.textContent) + change;
        const book = books.find(b => b.id === bookId);
        if (qty >= 1 && qty <= book.quantity) {
            qtySpan.textContent = qty;
        }
    }
}

// Add to cart
function addToCart(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    const qtySpan = document.getElementById(`qty-${bookId}`);
    const quantity = qtySpan ? parseInt(qtySpan.textContent) : 1;

    if (quantity > book.quantity) {
        alert('Insufficient stock!');
        return;
    }

    const cartItem = cart.find(item => item.bookId === bookId);
    if (cartItem) {
        cartItem.quantity += quantity;
    } else {
        cart.push({
            bookId: book.id,
            title: book.title,
            price: book.price,
            quantity: quantity
        });
    }

    saveCart();
    alert('Book added to cart!');
}

// Show cart modal
function showCart() {
    const modal = document.getElementById('cartModal');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (!modal || !cartItems || !cartTotal) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '<tr><td colspan="5" style="text-align: center;">Your cart is empty</td></tr>';
        cartTotal.textContent = 'Total: $0.00';
    } else {
        let total = 0;
        cartItems.innerHTML = cart.map((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            return `
                <tr>
                    <td>${item.title}</td>
                    <td>
                        <div class="quantity-control">
                            <button onclick="updateCartItemQuantity(${index}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateCartItemQuantity(${index}, 1)">+</button>
                        </div>
                    </td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${itemTotal.toFixed(2)}</td>
                    <td><button class="btn-danger" onclick="removeFromCart(${index})">Remove</button></td>
                </tr>
            `;
        }).join('');
        cartTotal.textContent = `Total: $${total.toFixed(2)}`;
    }

    modal.style.display = 'block';
}

// Update cart item quantity
function updateCartItemQuantity(index, change) {
    const item = cart[index];
    const book = books.find(b => b.id === item.bookId);

    const newQuantity = item.quantity + change;
    if (newQuantity >= 1 && newQuantity <= book.quantity) {
        item.quantity = newQuantity;
        saveCart();
        showCart(); // Refresh cart display
    }
}

// Remove from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    showCart(); // Refresh cart display
}

// Close cart modal
function closeCart() {
    document.getElementById('cartModal').style.display = 'none';
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    // Create order
    const order = {
        id: Date.now(),
        orderNumber: 'ORD-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
        userId: currentUser.id,
        date: new Date().toISOString(),
        items: [...cart],
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'PENDING'
    };

    // Update book quantities
    cart.forEach(item => {
        const book = books.find(b => b.id === item.bookId);
        if (book) {
            book.quantity -= item.quantity;
        }
    });

    // Save order
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart
    cart = [];
    saveCart();
    saveBooks();

    closeCart();
    alert('Order placed successfully! Order #: ' + order.orderNumber);
}

// Show book form
function showBookForm(bookId = null) {
    const modal = document.getElementById('bookModal');
    const modalTitle = document.getElementById('modalTitle');

    if (bookId) {
        modalTitle.textContent = 'Edit Book';
        const book = books.find(b => b.id === bookId);
        if (book) {
            document.getElementById('bookId').value = book.id;
            document.getElementById('isbn').value = book.isbn;
            document.getElementById('title').value = book.title;
            document.getElementById('author').value = book.author;
            document.getElementById('publisher').value = book.publisher;
            document.getElementById('price').value = book.price;
            document.getElementById('quantity').value = book.quantity;
            document.getElementById('description').value = book.description || '';
        }
    } else {
        modalTitle.textContent = 'Add New Book';
        document.getElementById('bookForm').reset();
        document.getElementById('bookId').value = '';
    }

    modal.style.display = 'block';
}

// Close book form
function closeBookForm() {
    document.getElementById('bookModal').style.display = 'none';
}

// Save book
function saveBook(event) {
    event.preventDefault();

    const bookId = document.getElementById('bookId').value;
    const book = {
        id: bookId ? parseInt(bookId) : Date.now(),
        isbn: document.getElementById('isbn').value,
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        publisher: document.getElementById('publisher').value,
        price: parseFloat(document.getElementById('price').value),
        quantity: parseInt(document.getElementById('quantity').value),
        description: document.getElementById('description').value
    };

    if (bookId) {
        // Update existing book
        const index = books.findIndex(b => b.id === parseInt(bookId));
        if (index !== -1) {
            books[index] = book;
        }
    } else {
        // Add new book
        books.push(book);
    }

    saveBooks();
    closeBookForm();

    // Refresh display
    if (document.getElementById('booksGrid')) {
        displayBooks();
    }
    if (document.getElementById('booksTableBody')) {
        displayBooksTable();
    }
    loadAuthors();
}

// Edit book
function editBook(bookId) {
    showBookForm(bookId);
}

// Delete book
function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book?')) {
        books = books.filter(book => book.id !== bookId);
        saveBooks();

        // Refresh display
        if (document.getElementById('booksGrid')) {
            displayBooks();
        }
        if (document.getElementById('booksTableBody')) {
            displayBooksTable();
        }
        loadAuthors();
    }
}

// Load orders
function loadOrders() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;

    const orders = JSON.parse(localStorage.getItem('orders') || '[]')
        .filter(order => order.userId === currentUser.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (orders.length === 0) {
        ordersList.innerHTML = '<div class="no-orders">No orders found</div>';
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-card" onclick="showOrderDetails(${order.id})">
            <div class="order-header">
                <span class="order-number">Order #: ${order.orderNumber}</span>
                <span class="order-status status-${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <div class="order-date">Date: ${new Date(order.date).toLocaleDateString()}</div>
            <div class="order-items">Items: ${order.items.reduce((sum, item) => sum + item.quantity, 0)}</div>
            <div class="order-total">Total: $${order.total.toFixed(2)}</div>
        </div>
    `).join('');
}

// Show order details
function showOrderDetails(orderId) {
    const modal = document.getElementById('orderModal');
    const orderDetails = document.getElementById('orderDetails');

    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const order = orders.find(o => o.id === orderId);

    if (order) {
        orderDetails.innerHTML = `
            <div class="order-detail">
                <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                <p><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</p>
                <p><strong>Status:</strong> <span class="order-status status-${order.status.toLowerCase()}">${order.status}</span></p>
                <p><strong>Total Amount:</strong> $${order.total.toFixed(2)}</p>

                <h3>Items</h3>
                <table class="cart-table">
                    <thead>
                        <tr>
                            <th>Book</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => `
                            <tr>
                                <td>${item.title}</td>
                                <td>${item.quantity}</td>
                                <td>$${item.price.toFixed(2)}</td>
                                <td>$${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        modal.style.display = 'block';
    }
}

// Close order details
function closeOrderDetails() {
    document.getElementById('orderModal').style.display = 'none';
}

// Page-specific initialization
document.addEventListener('DOMContentLoaded', function() {
    const path = window.location.pathname;

    if (path.includes('dashboard.html')) {
        displayBooks();
    } else if (path.includes('books.html')) {
        displayBooksTable();
    } else if (path.includes('orders.html')) {
        loadOrders();
    }
});