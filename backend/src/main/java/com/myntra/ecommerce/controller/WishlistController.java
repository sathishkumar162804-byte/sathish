package com.myntra.ecommerce.controller;

import com.myntra.ecommerce.dto.CartDtos;
import com.myntra.ecommerce.dto.ProductDtos;
import com.myntra.ecommerce.service.WishlistService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public ResponseEntity<List<ProductDtos.ProductResponse>> getWishlist(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(wishlistService.getWishlist(userId));
    }

    @PostMapping("/toggle/{productId}")
    public ResponseEntity<CartDtos.WishlistToggleResponse> toggle(
            @PathVariable Long productId,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(wishlistService.toggle(userId, productId));
    }

    @PostMapping("/move-to-bag/{productId}")
    public ResponseEntity<CartDtos.CartSummaryResponse> moveToBag(
            @PathVariable Long productId,
            @Valid @RequestBody CartDtos.MoveToBagRequest request,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(wishlistService.moveToBag(userId, productId, request.selectedSize()));
    }
}
