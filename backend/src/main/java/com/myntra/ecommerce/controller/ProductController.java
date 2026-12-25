package com.myntra.ecommerce.controller;

import com.myntra.ecommerce.dto.ProductDtos;
import com.myntra.ecommerce.service.CouponService;
import com.myntra.ecommerce.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProductController {

    private final ProductService productService;
    private final CouponService couponService;

    public ProductController(ProductService productService, CouponService couponService) {
        this.productService = productService;
        this.couponService = couponService;
    }

    @GetMapping("/products")
    public ResponseEntity<ProductDtos.PagedProductsResponse> getProducts(
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) List<String> brand,
            @RequestParam(required = false) List<String> color,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minDiscount,
            @RequestParam(required = false) BigDecimal minRating,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean trending,
            @RequestParam(required = false) Boolean dealOfDay,
            @RequestParam(defaultValue = "recommended") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int pageSize
    ) {
        return ResponseEntity.ok(productService.searchProducts(
                gender, category, brand, color, size,
                minPrice, maxPrice, minDiscount, minRating,
                search, trending, dealOfDay, sort, page, pageSize
        ));
    }

    @GetMapping("/products/filters")
    public ResponseEntity<ProductDtos.FilterOptionsResponse> getFilterOptions() {
        return ResponseEntity.ok(productService.getFilterOptions());
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ProductDtos.ProductResponse> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProduct(id));
    }

    @GetMapping("/products/{id}/similar")
    public ResponseEntity<List<ProductDtos.ProductResponse>> getSimilar(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getSimilarProducts(id));
    }

    @GetMapping("/products/{id}/reviews")
    public ResponseEntity<List<ProductDtos.ReviewResponse>> getReviews(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getReviews(id));
    }

    @PostMapping("/products/{id}/reviews")
    public ResponseEntity<ProductDtos.ReviewResponse> addReview(
            @PathVariable Long id,
            @Valid @RequestBody ProductDtos.ReviewRequest request,
            Authentication authentication
    ) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.addReview(id, userId, request));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<ProductDtos.CategoryResponse>> getCategories(
            @RequestParam(required = false) String gender
    ) {
        return ResponseEntity.ok(productService.getCategories(gender));
    }

    @GetMapping("/coupons")
    public ResponseEntity<Map<String, Object>> getCoupons() {
        return ResponseEntity.ok(couponService.summary());
    }

    @PostMapping("/products")
    public ResponseEntity<ProductDtos.ProductResponse> createProduct(
            @Valid @RequestBody ProductDtos.ProductWriteRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductDtos.ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductDtos.ProductWriteRequest request
    ) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
