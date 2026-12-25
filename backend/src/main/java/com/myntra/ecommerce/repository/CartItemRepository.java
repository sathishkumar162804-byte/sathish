package com.myntra.ecommerce.repository;

import com.myntra.ecommerce.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserIdOrderByAddedAtDesc(Long userId);
    Optional<CartItem> findByUserIdAndProductIdAndSelectedSize(Long userId, Long productId, String selectedSize);
    void deleteByUserId(Long userId);
}
