package com.myntra.ecommerce.service;

import com.myntra.ecommerce.config.ResourceNotFoundException;
import com.myntra.ecommerce.dto.CartDtos;
import com.myntra.ecommerce.dto.ProductDtos;
import com.myntra.ecommerce.entity.CartItem;
import com.myntra.ecommerce.entity.Product;
import com.myntra.ecommerce.entity.User;
import com.myntra.ecommerce.repository.CartItemRepository;
import com.myntra.ecommerce.repository.ProductRepository;
import com.myntra.ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    public static final BigDecimal FREE_DELIVERY_THRESHOLD = BigDecimal.valueOf(799);
    public static final BigDecimal STANDARD_DELIVERY_FEE = BigDecimal.valueOf(79);

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CouponService couponService;

    public CartService(
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            CouponService couponService
    ) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.couponService = couponService;
    }

    public CartDtos.CartSummaryResponse getCart(Long userId, String couponCode) {
        List<CartItem> entities = cartItemRepository.findByUserIdOrderByAddedAtDesc(userId);
        List<CartDtos.CartItemResponse> items = entities.stream().map(ci -> {
            BigDecimal qty = BigDecimal.valueOf(ci.getQuantity());
            return new CartDtos.CartItemResponse(
                    ci.getId(),
                    ProductDtos.ProductResponse.from(ci.getProduct()),
                    ci.getSelectedSize(),
                    ci.getQuantity(),
                    ci.getProduct().getMrp().multiply(qty),
                    ci.getProduct().getPrice().multiply(qty)
            );
        }).toList();

        int totalItems = items.stream().mapToInt(CartDtos.CartItemResponse::quantity).sum();
        BigDecimal subtotalMrp = items.stream().map(CartDtos.CartItemResponse::lineMrp).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotalPrice = items.stream().map(CartDtos.CartItemResponse::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal bagDiscount = subtotalMrp.subtract(subtotalPrice).max(BigDecimal.ZERO);

        CouponService.CouponEvaluation eval = couponService.evaluate(couponCode, subtotalPrice);
        BigDecimal afterCoupon = subtotalPrice.subtract(eval.discount()).max(BigDecimal.ZERO);

        BigDecimal deliveryFee = items.isEmpty() || afterCoupon.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : STANDARD_DELIVERY_FEE;

        BigDecimal totalAmount = afterCoupon.add(deliveryFee);

        return new CartDtos.CartSummaryResponse(
                items,
                totalItems,
                subtotalMrp,
                bagDiscount,
                subtotalPrice,
                eval.appliedCode(),
                eval.discount(),
                eval.message(),
                deliveryFee,
                FREE_DELIVERY_THRESHOLD,
                totalAmount
        );
    }

    @Transactional
    public CartDtos.CartSummaryResponse addItem(Long userId, CartDtos.AddToCartRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        String size = req.selectedSize().trim().toUpperCase();
        int qty = req.quantity() == null ? 1 : req.quantity();

        CartItem existing = cartItemRepository
                .findByUserIdAndProductIdAndSelectedSize(userId, product.getId(), size)
                .orElse(null);

        if (existing != null) {
            existing.setQuantity(Math.min(10, existing.getQuantity() + qty));
            cartItemRepository.save(existing);
        } else {
            cartItemRepository.save(new CartItem(user, product, size, qty));
        }

        return getCart(userId, null);
    }

    @Transactional
    public CartDtos.CartSummaryResponse updateItem(Long userId, Long itemId, CartDtos.UpdateCartItemRequest req) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Bag item not found."));
        if (!item.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("You cannot modify this bag item.");
        }

        if (req.quantity() != null) {
            item.setQuantity(Math.max(1, Math.min(10, req.quantity())));
        }
        if (req.selectedSize() != null && !req.selectedSize().isBlank()) {
            String newSize = req.selectedSize().trim().toUpperCase();
            if (!newSize.equalsIgnoreCase(item.getSelectedSize())) {
                CartItem duplicate = cartItemRepository
                        .findByUserIdAndProductIdAndSelectedSize(userId, item.getProduct().getId(), newSize)
                        .orElse(null);
                if (duplicate != null && !duplicate.getId().equals(item.getId())) {
                    duplicate.setQuantity(Math.min(10, duplicate.getQuantity() + item.getQuantity()));
                    cartItemRepository.save(duplicate);
                    cartItemRepository.delete(item);
                    return getCart(userId, null);
                }
                item.setSelectedSize(newSize);
            }
        }
        cartItemRepository.save(item);
        return getCart(userId, null);
    }

    @Transactional
    public CartDtos.CartSummaryResponse removeItem(Long userId, Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Bag item not found."));
        if (!item.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("You cannot remove this bag item.");
        }
        cartItemRepository.delete(item);
        return getCart(userId, null);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserId(userId);
    }
}
