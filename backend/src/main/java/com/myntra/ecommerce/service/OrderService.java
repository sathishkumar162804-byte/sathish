package com.myntra.ecommerce.service;

import com.myntra.ecommerce.config.ResourceNotFoundException;
import com.myntra.ecommerce.dto.OrderDtos;
import com.myntra.ecommerce.entity.*;
import com.myntra.ecommerce.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final CouponService couponService;

    public OrderService(
            OrderRepository orderRepository,
            CartItemRepository cartItemRepository,
            AddressRepository addressRepository,
            UserRepository userRepository,
            CouponService couponService
    ) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
        this.couponService = couponService;
    }

    @Transactional
    public OrderDtos.OrderResponse placeOrder(Long userId, OrderDtos.PlaceOrderRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Address address = addressRepository.findByIdAndUserId(req.addressId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Selected shipping address not found."));
        List<CartItem> cartItems = cartItemRepository.findByUserIdOrderByAddedAtDesc(userId);
        if (cartItems.isEmpty()) {
            throw new IllegalArgumentException("Your shopping bag is empty.");
        }

        BigDecimal subtotalMrp = BigDecimal.ZERO;
        BigDecimal subtotalPrice = BigDecimal.ZERO;

        Order order = new Order();
        order.setOrderNumber("VST-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setUser(user);
        order.setStatus("CONFIRMED");

        for (CartItem ci : cartItems) {
            Product p = ci.getProduct();
            BigDecimal qty = BigDecimal.valueOf(ci.getQuantity());
            subtotalMrp = subtotalMrp.add(p.getMrp().multiply(qty));
            subtotalPrice = subtotalPrice.add(p.getPrice().multiply(qty));

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProductId(p.getId());
            oi.setBrand(p.getBrand());
            oi.setTitle(p.getTitle());
            oi.setImageUrl(p.getImageUrl());
            oi.setSelectedSize(ci.getSelectedSize());
            oi.setQuantity(ci.getQuantity());
            oi.setMrp(p.getMrp());
            oi.setUnitPrice(p.getPrice());
            order.getItems().add(oi);
        }

        BigDecimal bagDiscount = subtotalMrp.subtract(subtotalPrice).max(BigDecimal.ZERO);
        CouponService.CouponEvaluation coupon = couponService.evaluate(req.couponCode(), subtotalPrice);
        BigDecimal afterCoupon = subtotalPrice.subtract(coupon.discount()).max(BigDecimal.ZERO);
        BigDecimal deliveryFee = afterCoupon.compareTo(CartService.FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO : CartService.STANDARD_DELIVERY_FEE;
        BigDecimal totalAmount = afterCoupon.add(deliveryFee);

        String method = req.paymentMethod().trim().toUpperCase();
        order.setSubtotalMrp(subtotalMrp);
        order.setBagDiscount(bagDiscount);
        order.setCouponCode(coupon.appliedCode());
        order.setCouponDiscount(coupon.discount());
        order.setDeliveryFee(deliveryFee);
        order.setTotalAmount(totalAmount);
        order.setPaymentMethod(method);
        order.setPaymentStatus("COD".equals(method) ? "PAY ON DELIVERY" : "PAID");

        String formattedAddress = address.getAddressLine()
                + (address.getLocality() != null && !address.getLocality().isBlank() ? ", " + address.getLocality() : "")
                + ", " + address.getCity() + ", " + address.getState() + " - " + address.getPincode();
        order.setShippingName(address.getFullName());
        order.setShippingPhone(address.getPhone());
        order.setShippingAddress(formattedAddress);

        LocalDate eta = LocalDate.now().plusDays(4);
        order.setEstimatedDelivery(eta.format(DateTimeFormatter.ofPattern("EEE, dd MMM yyyy")));

        Order saved = orderRepository.save(order);
        cartItemRepository.deleteByUserId(userId);
        return OrderDtos.OrderResponse.from(saved);
    }

    public List<OrderDtos.OrderResponse> getOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(OrderDtos.OrderResponse::from).toList();
    }

    public OrderDtos.OrderResponse getOrder(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        return OrderDtos.OrderResponse.from(order);
    }

    @Transactional
    public OrderDtos.OrderResponse cancelOrder(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        if ("DELIVERED".equalsIgnoreCase(order.getStatus()) || "CANCELLED".equalsIgnoreCase(order.getStatus())) {
            throw new IllegalArgumentException("This order cannot be cancelled.");
        }
        order.setStatus("CANCELLED");
        if ("PAID".equalsIgnoreCase(order.getPaymentStatus())) {
            order.setPaymentStatus("REFUND INITIATED");
        }
        return OrderDtos.OrderResponse.from(orderRepository.save(order));
    }
}
