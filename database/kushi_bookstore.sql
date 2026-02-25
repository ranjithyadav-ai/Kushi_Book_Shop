CREATE DATABASE IF NOT EXISTS kushi_bookstore;
USE kushi_bookstore;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(50) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'USER'
);

-- Books table
CREATE TABLE books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    isbn VARCHAR(20) UNIQUE,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(100),
    publisher VARCHAR(100),
    price DECIMAL(10,2),
    quantity INT DEFAULT 0,
    description TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) UNIQUE,
    user_id INT,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'PENDING',
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Order items table
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT,
    book_id INT,
    quantity INT,
    price DECIMAL(10,2),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);

-- Insert default user (password: admin123)
INSERT INTO users (username, password, full_name, role)
VALUES ('admin', 'admin123', 'Administrator', 'ADMIN');

INSERT INTO users (username, password, full_name, role)
VALUES ('user', 'user123', 'Regular User', 'USER');

-- Insert sample books
INSERT INTO books (isbn, title, author, publisher, price, quantity, description) VALUES
('978-0132350884', 'Clean Code', 'Robert C. Martin', 'Prentice Hall', 45.99, 10, 'A Handbook of Agile Software Craftsmanship'),
('978-0201633610', 'Design Patterns', 'Erich Gamma', 'Addison-Wesley', 54.99, 5, 'Elements of Reusable Object-Oriented Software'),
('978-0321125217', 'Domain-Driven Design', 'Eric Evans', 'Addison-Wesley', 62.99, 3, 'Tackling Complexity in the Heart of Software');