package com.sportify.shop.controller;

import com.sportify.shop.entity.Order;
import com.sportify.shop.entity.OrderLine;
import com.sportify.shop.entity.Product;
import com.sportify.shop.entity.User;
import com.sportify.shop.repository.OrderRepository;
import com.sportify.shop.repository.ProductRepository;
import com.sportify.shop.repository.UserRepository;
import java.math.BigDecimal;
import java.security.Principal;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    record ProductDto(Long id, String name, String description, BigDecimal price, Integer stock, String category) {}
    record ItemDto(ProductDto product, int quantity) {}
    record DeliveryDto(String fullName, String phone, String address, String city, String postalCode, String notes) {}
    record OrderDto(String id, Long userId, String date, List<ItemDto> items, BigDecimal total, String status, DeliveryDto delivery) {}
    record LineRequest(Long productId, Integer quantity) {}
    record CreateRequest(List<LineRequest> items, DeliveryDto delivery) {}
    record StatusRequest(String status) {}

    private static final Set<String> STATUSES = Set.of("EN_ATTENTE", "EXPEDIEE", "LIVREE");

    private final OrderRepository orders;
    private final ProductRepository products;
    private final UserRepository users;

    public OrderController(OrderRepository orders, ProductRepository products, UserRepository users) {
        this.orders = orders;
        this.products = products;
        this.users = users;
    }

    @PostMapping
    @Transactional
    public OrderDto create(@RequestBody CreateRequest request, Principal principal) {
        User user = users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if (request.items() == null || request.items().isEmpty()) throw bad("Panier vide");
        DeliveryDto d = request.delivery();
        if (d == null || blank(d.fullName()) || blank(d.phone()) || blank(d.address())
                || blank(d.city()) || blank(d.postalCode())) {
            throw bad("Livraison incomplete");
        }

        Order order = new Order();
        if (!d.phone().trim().matches("[0-9+ ]{8,15}") || !d.postalCode().trim().matches("[0-9]{4}")) {
            throw bad("T\u00e9l\u00e9phone ou code postal invalide");
        }
        order.setUserId(user.getId());
        order.setCustomerEmail(user.getEmail());
        order.setFullName(d.fullName().trim());
        order.setPhone(d.phone().trim());
        order.setAddress(d.address().trim());
        order.setCity(d.city().trim());
        order.setPostalCode(d.postalCode().trim());
        order.setNotes(d.notes() == null ? "" : d.notes().trim());

        String ref;
        do {
            ref = String.format("SP-%06d", ThreadLocalRandom.current().nextInt(1_000_000));
        } while (orders.existsByReference(ref));
        order.setReference(ref);

        BigDecimal total = BigDecimal.ZERO;
        for (LineRequest line : request.items()) {
            int qty = line.quantity() == null ? 0 : line.quantity();
            if (line.productId() == null || qty <= 0) throw bad("Article invalide");
            Product p = products.findById(line.productId())
                .orElseThrow(() -> bad("Produit introuvable"));
            if (p.getStock() < qty) throw bad("Stock insuffisant pour " + p.getName());
            p.setStock(p.getStock() - qty);
            products.save(p);

            OrderLine l = new OrderLine();
            l.setProductId(p.getId());
            l.setProductName(p.getName());
            l.setCategory(p.getCategory());
            l.setPrice(p.getPrice());
            l.setQuantity(qty);
            order.getLines().add(l);
            total = total.add(p.getPrice().multiply(BigDecimal.valueOf(qty)));
        }
        order.setTotal(total);
        return toDto(orders.save(order));
    }

    @GetMapping("/mine")
    public List<OrderDto> mine(Principal principal) {
        User user = users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return orders.findAllByUserIdOrderByCreatedAtDesc(user.getId()).stream().map(this::toDto).toList();
    }

    @GetMapping
    public List<OrderDto> all() {
        return orders.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @PutMapping("/{reference}/status")
    public OrderDto updateStatus(@PathVariable String reference, @RequestBody StatusRequest request) {
        if (request.status() == null || !STATUSES.contains(request.status())) throw bad("Statut invalide");
        Order order = orders.findByReference(reference)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        order.setStatus(request.status());
        return toDto(orders.save(order));
    }

    private ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }

    private OrderDto toDto(Order o) {
        List<ItemDto> items = o.getLines().stream()
            .map(l -> new ItemDto(
                new ProductDto(l.getProductId(), l.getProductName(), "", l.getPrice(), 0, l.getCategory()),
                l.getQuantity()))
            .toList();
        DeliveryDto delivery = new DeliveryDto(
            o.getFullName(), o.getPhone(), o.getAddress(), o.getCity(), o.getPostalCode(),
            o.getNotes() == null ? "" : o.getNotes());
        String date = o.getCreatedAt().atZone(ZoneId.systemDefault()).toInstant().toString();
        return new OrderDto(o.getReference(), o.getUserId(), date, items, o.getTotal(), o.getStatus(), delivery);
    }
}