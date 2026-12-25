package com.myntra.ecommerce.controller;

import com.myntra.ecommerce.dto.CartDtos;
import com.myntra.ecommerce.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<CartDtos.CartSummaryResponse> getCart(
            @RequestParam(required = false) String couponCode,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(cartService.getCart(userId, couponCode));
    }

    @PostMapping("/items")
    public ResponseEntity<CartDtos.CartSummaryResponse> addItem(
            @Valid @RequestBody CartDtos.AddToCartRequest request,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(cartService.addItem(userId, request));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartDtos.CartSummaryResponse> updateItem(
            @PathVariable Long itemId,
            @Valid @RequestBody CartDtos.UpdateCartItemRequest request,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(cartService.updateItem(userId, itemId, request));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartDtos.CartSummaryResponse> removeItem(
            @PathVariable Long itemId,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(cartService.removeItem(userId, itemId));
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        cartService.clearCart(userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/apply-coupon")
    public ResponseEntity<CartDtos.CartSummaryResponse> applyCoupon(
            @Valid @RequestBody CartDtos.CouponRequest request,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(cartService.getCart(userId, request.code()));
    }
}
