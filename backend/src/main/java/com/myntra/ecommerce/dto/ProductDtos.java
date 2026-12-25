package com.myntra.ecommerce.dto;

import com.myntra.ecommerce.entity.Category;
import com.myntra.ecommerce.entity.Product;
import com.myntra.ecommerce.entity.Review;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

public final class ProductDtos {

    private ProductDtos() {}

    public record CategoryResponse(
            Long id,
            String slug,
            String name,
            String gender,
            String imageUrl,
            Integer displayOrder
    ) {
        public static CategoryResponse from(Category c) {
            return new CategoryResponse(c.getId(), c.getSlug(), c.getName(), c.getGender(), c.getImageUrl(), c.getDisplayOrder());
        }
    }

    public record ProductResponse(
            Long id,
            String brand,
            String title,
            String description,
            String gender,
            String categorySlug,
            String subCategory,
            BigDecimal mrp,
            BigDecimal price,
            Integer discountPercent,
            BigDecimal rating,
            Integer ratingCount,
            String color,
            String colorHex,
            List<String> availableSizes,
            Integer stock,
            String imageUrl,
            List<String> galleryUrls,
            String fabric,
            String fit,
            String careInstructions,
            String badge,
            Boolean isTrending,
            Boolean isDealOfDay
    ) {
        public static ProductResponse from(Product p) {
            List<String> sizes = p.getAvailableSizes() == null || p.getAvailableSizes().isBlank()
                    ? List.of("FREE SIZE")
                    : Arrays.stream(p.getAvailableSizes().split(","))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .toList();
            List<String> gallery = p.getGalleryUrls() == null || p.getGalleryUrls().isBlank()
                    ? List.of(p.getImageUrl())
                    : Arrays.stream(p.getGalleryUrls().split("\\|"))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .toList();

            return new ProductResponse(
                    p.getId(),
                    p.getBrand(),
                    p.getTitle(),
                    p.getDescription(),
                    p.getGender(),
                    p.getCategorySlug(),
                    p.getSubCategory(),
                    p.getMrp(),
                    p.getPrice(),
                    p.getDiscountPercent(),
                    p.getRating(),
                    p.getRatingCount(),
                    p.getColor(),
                    p.getColorHex(),
                    sizes,
                    p.getStock(),
                    p.getImageUrl(),
                    gallery,
                    p.getFabric(),
                    p.getFit(),
                    p.getCareInstructions(),
                    p.getBadge(),
                    p.getIsTrending(),
                    p.getIsDealOfDay()
            );
        }
    }

    public record PagedProductsResponse(
            List<ProductResponse> items,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}

    public record FilterOptionsResponse(
            List<String> brands,
            List<String> colors,
            List<String> categories,
            List<String> genders
    ) {}

    public record ProductWriteRequest(
            @NotBlank String brand,
            @NotBlank String title,
            String description,
            @NotBlank String gender,
            @NotBlank String categorySlug,
            String subCategory,
            @NotNull @Positive BigDecimal mrp,
            @NotNull @Positive BigDecimal price,
            @NotBlank String color,
            String colorHex,
            @NotBlank String availableSizes,
            @NotNull @Min(0) Integer stock,
            @NotBlank String imageUrl,
            String galleryUrls,
            String fabric,
            String fit,
            String careInstructions,
            String badge,
            Boolean isTrending,
            Boolean isDealOfDay
    ) {}

    public record ReviewRequest(
            @NotNull @Min(1) @Max(5) Integer rating,
            @NotBlank String comment
    ) {}

    public record ReviewResponse(
            Long id,
            String reviewerName,
            Integer rating,
            String comment,
            LocalDateTime createdAt
    ) {
        public static ReviewResponse from(Review r) {
            return new ReviewResponse(r.getId(), r.getReviewerName(), r.getRating(), r.getComment(), r.getCreatedAt());
        }
    }
}
