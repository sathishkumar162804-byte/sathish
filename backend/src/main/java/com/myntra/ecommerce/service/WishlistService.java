package com.myntra.ecommerce.service;

import com.myntra.ecommerce.config.ResourceNotFoundException;
import com.myntra.ecommerce.dto.CartDtos;
import com.myntra.ecommerce.dto.ProductDtos;
import com.myntra.ecommerce.entity.Product;
import com.myntra.ecommerce.entity.User;
import com.myntra.ecommerce.entity.WishlistItem;
import com.myntra.ecommerce.repository.ProductRepository;
import com.myntra.ecommerce.repository.UserRepository;
import com.myntra.ecommerce.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartService cartService;

    public WishlistService(
            WishlistItemRepository wishlistItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            CartService cartService
    ) {
        this.wishlistItemRepository = wishlistItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.cartService = cartService;
    }

    public List<ProductDtos.ProductResponse> getWishlist(Long userId) {
        return wishlistItemRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(w -> ProductDtos.ProductResponse.from(w.getProduct()))
                .toList();
    }

    @Transactional
    public CartDtos.WishlistToggleResponse toggle(Long userId, Long productId) {
        var existing = wishlistItemRepository.findByUserIdAndProductId(userId, productId);
        boolean wishlisted;
        if (existing.isPresent()) {
            wishlistItemRepository.delete(existing.get());
            wishlisted = false;
        } else {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found."));
            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
            wishlistItemRepository.save(new WishlistItem(user, product));
            wishlisted = true;
        }
        int count = wishlistItemRepository.findByUserIdOrderByCreatedAtDesc(userId).size();
        return new CartDtos.WishlistToggleResponse(wishlisted, productId, count);
    }

    @Transactional
    public CartDtos.CartSummaryResponse moveToBag(Long userId, Long productId, String selectedSize) {
        cartService.addItem(userId, new CartDtos.AddToCartRequest(productId, selectedSize, 1));
        wishlistItemRepository.deleteByUserIdAndProductId(userId, productId);
        return cartService.getCart(userId, null);
    }
}
