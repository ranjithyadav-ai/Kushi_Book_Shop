package com.kushi.controller;

import com.kushi.dao.BookDAO;
import com.kushi.model.Book;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.math.BigDecimal;

@WebServlet("/books/*")
public class BookServlet extends HttpServlet {

    private BookDAO bookDAO = new BookDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.sendRedirect(request.getContextPath() + "/login");
            return;
        }

        String pathInfo = request.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            // List all books
            response.sendRedirect(request.getContextPath() + "/dashboard");
        } else if (pathInfo.equals("/add")) {
            // Show add book form
            request.getRequestDispatcher("/WEB-INF/views/book-form.jsp").forward(request, response);
        } else if (pathInfo.equals("/edit")) {
            // Show edit book form
            String idParam = request.getParameter("id");
            if (idParam != null) {
                int id = Integer.parseInt(idParam);
                Book book = bookDAO.getBookById(id);
                request.setAttribute("book", book);
                request.getRequestDispatcher("/WEB-INF/views/book-form.jsp").forward(request, response);
            }
        } else if (pathInfo.equals("/delete")) {
            // Delete book
            String idParam = request.getParameter("id");
            if (idParam != null) {
                int id = Integer.parseInt(idParam);
                bookDAO.deleteBook(id);
            }
            response.sendRedirect(request.getContextPath() + "/dashboard");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.sendRedirect(request.getContextPath() + "/login");
            return;
        }

        String action = request.getParameter("action");

        if ("add".equals(action)) {
            // Add new book
            Book book = new Book();
            book.setIsbn(request.getParameter("isbn"));
            book.setTitle(request.getParameter("title"));
            book.setAuthor(request.getParameter("author"));
            book.setPublisher(request.getParameter("publisher"));
            book.setPrice(new BigDecimal(request.getParameter("price")));
            book.setQuantity(Integer.parseInt(request.getParameter("quantity")));
            book.setDescription(request.getParameter("description"));

            bookDAO.addBook(book);

        } else if ("update".equals(action)) {
            // Update book
            Book book = new Book();
            book.setId(Integer.parseInt(request.getParameter("id")));
            book.setIsbn(request.getParameter("isbn"));
            book.setTitle(request.getParameter("title"));
            book.setAuthor(request.getParameter("author"));
            book.setPublisher(request.getParameter("publisher"));
            book.setPrice(new BigDecimal(request.getParameter("price")));
            book.setQuantity(Integer.parseInt(request.getParameter("quantity")));
            book.setDescription(request.getParameter("description"));

            bookDAO.updateBook(book);
        }

        response.sendRedirect(request.getContextPath() + "/dashboard");
    }
}