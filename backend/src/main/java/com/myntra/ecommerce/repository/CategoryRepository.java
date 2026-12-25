package com.myntra.ecommerce.repository;

import com.myntra.ecommerce.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findAllByOrderByDisplayOrderAsc();
    List<Category> findByGenderIgnoreCaseOrderByDisplayOrderAsc(String gender);
    Optional<Category> findBySlugIgnoreCase(String slug);
}
