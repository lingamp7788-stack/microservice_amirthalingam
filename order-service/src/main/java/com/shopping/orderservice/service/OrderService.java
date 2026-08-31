package com.shopping.orderservice.service;

import com.shopping.orderservice.client.ProductServiceClient;
import com.shopping.orderservice.dto.*;
import com.shopping.orderservice.entity.Order;
import com.shopping.orderservice.entity.OrderItem;
import com.shopping.orderservice.entity.OrderStatus;
import com.shopping.orderservice.exception.InsufficientStockException;
import com.shopping.orderservice.exception.ResourceNotFoundException;
import com.shopping.orderservice.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductServiceClient productServiceClient;

    @Transactional
    public OrderResponse placeOrder(OrderRequest request) {
        log.info("Processing new order placement for customer: {}", request.getCustomerEmail());

        String orderNumber = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();
        List<OrderItemDto> processedItems = new ArrayList<>();

        // Step 1: Validate stock & compute totals via Product Microservice
        for (OrderItemDto itemDto : request.getItems()) {
            ProductDto product = productServiceClient.getProductById(itemDto.getProductId());

            if (product.getStockQuantity() < itemDto.getQuantity()) {
                throw new InsufficientStockException("Insufficient stock for product '" + product.getName() + 
                        "'. Requested: " + itemDto.getQuantity() + ", Available: " + product.getStockQuantity());
            }

            BigDecimal price = product.getPrice();
            BigDecimal subtotal = price.multiply(BigDecimal.valueOf(itemDto.getQuantity()));
            totalAmount = totalAmount.add(subtotal);

            OrderItem orderItem = OrderItem.builder()
                    .productId(product.getId())
                    .productName(product.getName())
                    .price(price)
                    .quantity(itemDto.getQuantity())
                    .subtotal(subtotal)
                    .build();

            orderItems.add(orderItem);
        }

        // Step 2: Create Order entity
        Order order = Order.builder()
                .orderNumber(orderNumber)
                .customerName(request.getCustomerName())
                .customerEmail(request.getCustomerEmail())
                .shippingAddress(request.getShippingAddress())
                .totalAmount(totalAmount)
                .orderStatus(OrderStatus.CONFIRMED)
                .build();

        for (OrderItem item : orderItems) {
            order.addItem(item);
        }

        Order savedOrder = orderRepository.save(order);

        // Step 3: Deduct stock in Product Microservice
        for (OrderItem item : orderItems) {
            try {
                productServiceClient.reduceStock(item.getProductId(), item.getQuantity());
            } catch (Exception ex) {
                log.error("Failed to reduce stock for product {}: {}", item.getProductId(), ex.getMessage());
                // In production, an asynchronous saga or compensation pattern would be used here
            }
        }

        log.info("Order successfully placed with Order Number: {}", savedOrder.getOrderNumber());
        return mapToResponse(savedOrder);
    }

    public List<OrderResponse> getAllOrders() {
        log.info("Fetching all orders");
        return orderRepository.findAllByOrderByOrderDateDesc().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public OrderResponse getOrderById(Long id) {
        log.info("Fetching order by ID: {}", id);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + id));
        return mapToResponse(order);
    }

    public OrderResponse getOrderByOrderNumber(String orderNumber) {
        log.info("Fetching order by Order Number: {}", orderNumber);
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with Order Number: " + orderNumber));
        return mapToResponse(order);
    }

    public List<OrderResponse> getOrdersByCustomerEmail(String email) {
        log.info("Fetching orders for customer: {}", email);
        return orderRepository.findByCustomerEmailIgnoreCase(email).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long id, OrderStatus newStatus) {
        log.info("Updating status for order ID: {} to {}", id, newStatus);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + id));

        // If cancelling, restore inventory in Product Service
        if (newStatus == OrderStatus.CANCELLED && order.getOrderStatus() != OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                productServiceClient.restoreStock(item.getProductId(), item.getQuantity());
            }
        }

        order.setOrderStatus(newStatus);
        Order updatedOrder = orderRepository.save(order);
        return mapToResponse(updatedOrder);
    }

    @Transactional
    public void cancelOrder(Long id) {
        updateOrderStatus(id, OrderStatus.CANCELLED);
    }

    private OrderResponse mapToResponse(Order order) {
        List<OrderItemDto> itemDtos = order.getItems().stream()
                .map(item -> OrderItemDto.builder()
                        .id(item.getId())
                        .productId(item.getProductId())
                        .productName(item.getProductName())
                        .price(item.getPrice())
                        .quantity(item.getQuantity())
                        .subtotal(item.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerName(order.getCustomerName())
                .customerEmail(order.getCustomerEmail())
                .shippingAddress(order.getShippingAddress())
                .totalAmount(order.getTotalAmount())
                .orderStatus(order.getOrderStatus())
                .orderDate(order.getOrderDate())
                .items(itemDtos)
                .build();
    }
}
