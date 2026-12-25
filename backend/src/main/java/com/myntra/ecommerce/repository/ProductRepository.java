package com.myntra.ecommerce.repository;

import com.myntra.ecommerce.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    @Query("SELECT DISTINCT p.brand FROM Product p ORDER BY p.brand ASC")
    List<String> findDistinctBrands();

    @Query("SELECT DISTINCT p.color FROM Product p ORDER BY p.color ASC")
    List<String> findDistinctColors();

    @Query("SELECT DISTINCT p.categorySlug FROM Product p ORDER BY p.categorySlug ASC")
    List<String> findDistinctCategorySlugs();

    List<Product> findTop12ByIsTrendingTrueOrderByRatingDesc();

    List<Product> findTop8ByIsDealOfDayTrueOrderByDiscountPercentDesc();

    List<Product> findTop8ByCategorySlugIgnoreCaseAndIdNotOrderByRatingDesc(String categorySlug, Long excludeId);
}
