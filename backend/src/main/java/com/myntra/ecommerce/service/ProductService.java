package com.myntra.ecommerce.service;

import com.myntra.ecommerce.config.ResourceNotFoundException;
import com.myntra.ecommerce.dto.ProductDtos;
import com.myntra.ecommerce.entity.Product;
import com.myntra.ecommerce.entity.Review;
import com.myntra.ecommerce.entity.User;
import com.myntra.ecommerce.repository.CategoryRepository;
import com.myntra.ecommerce.repository.ProductRepository;
import com.myntra.ecommerce.repository.ReviewRepository;
import com.myntra.ecommerce.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ReviewRepository reviewRepository,
            UserRepository userRepository
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    public ProductDtos.PagedProductsResponse searchProducts(
            String gender,
            String category,
            List<String> brands,
            List<String> colors,
            String size,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minDiscount,
            BigDecimal minRating,
            String search,
            Boolean trending,
            Boolean dealOfDay,
            String sortBy,
            int page,
            int pageSize
    ) {
        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (gender != null && !gender.isBlank() && !gender.equalsIgnoreCase("ALL")) {
                if (gender.equalsIgnoreCase("MEN") || gender.equalsIgnoreCase("WOMEN")) {
                    predicates.add(cb.or(
                            cb.equal(cb.upper(root.get("gender")), gender.toUpperCase()),
                            cb.equal(cb.upper(root.get("gender")), "UNISEX")
                    ));
                } else {
                    predicates.add(cb.equal(cb.upper(root.get("gender")), gender.toUpperCase()));
                }
            }

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("categorySlug")), category.trim().toLowerCase()));
            }

            if (brands != null && !brands.isEmpty()) {
                List<String> lowerBrands = brands.stream()
                        .filter(b -> b != null && !b.isBlank())
                        .map(b -> b.trim().toLowerCase())
                        .toList();
                if (!lowerBrands.isEmpty()) {
                    predicates.add(cb.lower(root.get("brand")).in(lowerBrands));
                }
            }

            if (colors != null && !colors.isEmpty()) {
                List<String> lowerColors = colors.stream()
                        .filter(c -> c != null && !c.isBlank())
                        .map(c -> c.trim().toLowerCase())
                        .toList();
                if (!lowerColors.isEmpty()) {
                    predicates.add(cb.lower(root.get("color")).in(lowerColors));
                }
            }

            if (size != null && !size.isBlank()) {
                String pattern = "%" + size.trim().toUpperCase() + "%";
                predicates.add(cb.like(cb.upper(root.get("availableSizes")), pattern));
            }

            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }

            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            if (minDiscount != null && minDiscount > 0) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("discountPercent"), minDiscount));
            }

            if (minRating != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("rating"), minRating));
            }

            if (Boolean.TRUE.equals(trending)) {
                predicates.add(cb.isTrue(root.get("isTrending")));
            }

            if (Boolean.TRUE.equals(dealOfDay)) {
                predicates.add(cb.isTrue(root.get("isDealOfDay")));
            }

            if (search != null && !search.isBlank()) {
                String q = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("brand")), q),
                        cb.like(cb.lower(root.get("title")), q),
                        cb.like(cb.lower(root.get("categorySlug")), q),
                        cb.like(cb.lower(root.get("subCategory")), q),
                        cb.like(cb.lower(root.get("color")), q),
                        cb.like(cb.lower(root.get("gender")), q)
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = switch (sortBy == null ? "recommended" : sortBy.toLowerCase()) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "discount" -> Sort.by(Sort.Direction.DESC, "discountPercent");
            case "rating" -> Sort.by(Sort.Direction.DESC, "rating").and(Sort.by(Sort.Direction.DESC, "ratingCount"));
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "isTrending").and(Sort.by(Sort.Direction.DESC, "ratingCount"));
        };

        int safePage = Math.max(0, page);
        int safeSize = Math.min(60, Math.max(1, pageSize));
        Pageable pageable = PageRequest.of(safePage, safeSize, sort);

        Page<Product> result = productRepository.findAll(spec, pageable);
        List<ProductDtos.ProductResponse> items = result.getContent().stream()
                .map(ProductDtos.ProductResponse::from)
                .toList();

        return new ProductDtos.PagedProductsResponse(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }

    public ProductDtos.ProductResponse getProduct(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + id));
        return ProductDtos.ProductResponse.from(p);
    }

    public List<ProductDtos.ProductResponse> getSimilarProducts(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + id));
        return productRepository.findTop8ByCategorySlugIgnoreCaseAndIdNotOrderByRatingDesc(p.getCategorySlug(), id)
                .stream()
                .map(ProductDtos.ProductResponse::from)
                .toList();
    }

    public ProductDtos.FilterOptionsResponse getFilterOptions() {
        return new ProductDtos.FilterOptionsResponse(
                productRepository.findDistinctBrands(),
                productRepository.findDistinctColors(),
                productRepository.findDistinctCategorySlugs(),
                List.of("MEN", "WOMEN", "KIDS", "HOME", "BEAUTY", "UNISEX")
        );
    }

    public List<ProductDtos.CategoryResponse> getCategories(String gender) {
        var list = (gender == null || gender.isBlank() || gender.equalsIgnoreCase("ALL"))
                ? categoryRepository.findAllByOrderByDisplayOrderAsc()
                : categoryRepository.findByGenderIgnoreCaseOrderByDisplayOrderAsc(gender);
        return list.stream().map(ProductDtos.CategoryResponse::from).toList();
    }

    public List<ProductDtos.ReviewResponse> getReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(ProductDtos.ReviewResponse::from)
                .toList();
    }

    @Transactional
    public ProductDtos.ReviewResponse addReview(Long productId, Long userId, ProductDtos.ReviewRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        Review review = new Review(product, user, user.getFullName(), request.rating(), request.comment().trim());
        review = reviewRepository.save(review);

        // Update weighted average rating on the product
        int oldCount = product.getRatingCount() == null ? 0 : product.getRatingCount();
        BigDecimal oldTotal = product.getRating().multiply(BigDecimal.valueOf(oldCount));
        BigDecimal newAvg = oldTotal.add(BigDecimal.valueOf(request.rating()))
                .divide(BigDecimal.valueOf(oldCount + 1), 2, RoundingMode.HALF_UP);
        product.setRating(newAvg);
        product.setRatingCount(oldCount + 1);
        productRepository.save(product);

        return ProductDtos.ReviewResponse.from(review);
    }

    @Transactional
    public ProductDtos.ProductResponse createProduct(ProductDtos.ProductWriteRequest req) {
        Product p = new Product();
        applyRequest(p, req);
        return ProductDtos.ProductResponse.from(productRepository.save(p));
    }

    @Transactional
    public ProductDtos.ProductResponse updateProduct(Long id, ProductDtos.ProductWriteRequest req) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + id));
        applyRequest(p, req);
        return ProductDtos.ProductResponse.from(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id " + id);
        }
        productRepository.deleteById(id);
    }

    private void applyRequest(Product p, ProductDtos.ProductWriteRequest req) {
        p.setBrand(req.brand().trim());
        p.setTitle(req.title().trim());
        p.setDescription(req.description());
        p.setGender(req.gender().trim().toUpperCase());
        p.setCategorySlug(req.categorySlug().trim().toLowerCase());
        p.setSubCategory(req.subCategory());
        p.setMrp(req.mrp());
        p.setPrice(req.price());
        if (req.mrp().compareTo(BigDecimal.ZERO) > 0 && req.mrp().compareTo(req.price()) > 0) {
            int pct = req.mrp().subtract(req.price())
                    .multiply(BigDecimal.valueOf(100))
                    .divide(req.mrp(), 0, RoundingMode.HALF_UP)
                    .intValue();
            p.setDiscountPercent(pct);
        } else {
            p.setDiscountPercent(0);
        }
        p.setColor(req.color().trim());
        p.setColorHex(req.colorHex());
        p.setAvailableSizes(req.availableSizes().trim());
        p.setStock(req.stock());
        p.setImageUrl(req.imageUrl().trim());
        p.setGalleryUrls(req.galleryUrls());
        p.setFabric(req.fabric());
        p.setFit(req.fit());
        p.setCareInstructions(req.careInstructions());
        p.setBadge(req.badge());
        p.setIsTrending(Boolean.TRUE.equals(req.isTrending()));
        p.setIsDealOfDay(Boolean.TRUE.equals(req.isDealOfDay()));
    }
}
