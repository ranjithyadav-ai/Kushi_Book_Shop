package com.kushi.controller;

import com.kushi.dao.BookDAO;
import com.kushi.dao.OrderDAO;
import com.kushi.model.Book;
import com.kushi.model.Order;
import com.kushi.model.OrderItem;
import com.kushi.model.User;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@WebServlet("/orders")
public class OrderServlet extends HttpServlet {

    private OrderDAO orderDAO = new OrderDAO();
    private BookDAO bookDAO = new BookDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.sendRedirect(request.getContextPath() + "/login");
            return;
        }

        User user = (User) session.getAttribute("user");
        List<Order> orders = orderDAO.getOrdersByUser(user.getId());
        request.setAttribute("orders", orders);
        request.getRequestDispatcher("/WEB-INF/views/orders.jsp").forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.sendRedirect(request.getContextPath() + "/login");
            return;
        }

        User user = (User) session.getAttribute("user");
        String action = request.getParameter("action");

        if ("create".equals(action)) {
            // Get cart items from session
            List<OrderItem> cart = (List<OrderItem>) session.getAttribute("cart");

            if (cart != null && !cart.isEmpty()) {
                double total = 0;
                for (OrderItem item : cart) {
                    total += item.getPrice().doubleValue() * item.getQuantity();
                }

                String orderNumber = orderDAO.createOrder(user.getId(), cart, total);

                if (orderNumber != null) {
                    // Clear cart
                    session.removeAttribute("cart");
                    request.setAttribute("message", "Order created successfully! Order #: " + orderNumber);
                } else {
                    request.setAttribute("error", "Failed to create order. Insufficient stock.");
                }
            }
        } else if ("add-to-cart".equals(action)) {
            int bookId = Integer.parseInt(request.getParameter("bookId"));
            int quantity = Integer.parseInt(request.getParameter("quantity"));

            Book book = bookDAO.getBookById(bookId);

            if (book != null && book.getQuantity() >= quantity) {
                List<OrderItem> cart = (List<OrderItem>) session.getAttribute("cart");
                if (cart == null) {
                    cart = new ArrayList<>();
                }

                // Check if book already in cart
                boolean found = false;
                for (OrderItem item : cart) {
                    if (item.getBookId() == bookId) {
                        item.setQuantity(item.getQuantity() + quantity);
                        found = true;
                        break;
                    }
                }

                if (!found) {
                    OrderItem item = new OrderItem();
                    item.setBookId(bookId);
                    item.setBookTitle(book.getTitle());
                    item.setQuantity(quantity);
                    item.setPrice(book.getPrice());
                    cart.add(item);
                }

                session.setAttribute("cart", cart);
                request.setAttribute("message", "Book added to cart!");
            } else {
                request.setAttribute("error", "Insufficient stock!");
            }

            response.sendRedirect(request.getContextPath() + "/dashboard");
            return;
        }

        response.sendRedirect(request.getContextPath() + "/orders");
    }
}