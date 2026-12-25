package com.myntra.ecommerce.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {

    private CartDtos() {}

    public record AddToCartRequest(
            @NotNull Long productId,
            @NotBlank String selectedSize,
            @Min(1) @Max(10) Integer quantity
    ) {}

    public record UpdateCartItemRequest(
            String selectedSize,
            @Min(1) @Max(10) Integer quantity
    ) {}

    public record CartItemResponse(
            Long id,
            ProductDtos.ProductResponse product,
            String selectedSize,
            Integer quantity,
            BigDecimal lineMrp,
            BigDecimal lineTotal
    ) {}

    public record CartSummaryResponse(
            List<CartItemResponse> items,
            int totalItems,
            BigDecimal subtotalMrp,
            BigDecimal bagDiscount,
            BigDecimal subtotalPrice,
            String couponCode,
            BigDecimal couponDiscount,
            String couponMessage,
            BigDecimal deliveryFee,
            BigDecimal freeDeliveryThreshold,
            BigDecimal totalAmount
    ) {}

    public record CouponRequest(
            @NotBlank String code
    ) {}

    public record MoveToBagRequest(
            @NotBlank String selectedSize
    ) {}

    public record WishlistToggleResponse(
            boolean wishlisted,
            Long productId,
            int wishlistCount
    ) {}
}
