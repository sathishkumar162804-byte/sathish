package com.myntra.ecommerce.config;

import com.myntra.ecommerce.entity.*;
import com.myntra.ecommerce.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final AddressRepository addressRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            AddressRepository addressRepository,
            ReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.addressRepository = addressRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        User demoUser = seedUsers();
        seedCategories();
        seedProductsAndReviews(demoUser);
    }

    private User seedUsers() {
        User demo = userRepository.findByEmailIgnoreCase("demo@vastra.in").orElseGet(() ->
                userRepository.save(new User(
                        "Aarav Sharma",
                        "demo@vastra.in",
                        "9876543210",
                        passwordEncoder.encode("Demo@123"),
                        "USER"
                ))
        );

        userRepository.findByEmailIgnoreCase("admin@vastra.in").orElseGet(() ->
                userRepository.save(new User(
                        "Vastra Admin",
                        "admin@vastra.in",
                        "9000000001",
                        passwordEncoder.encode("Admin@123"),
                        "ADMIN"
                ))
        );

        if (addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(demo.getId()).isEmpty()) {
            Address a = new Address();
            a.setUser(demo);
            a.setFullName("Aarav Sharma");
            a.setPhone("9876543210");
            a.setPincode("560038");
            a.setAddressLine("Flat 402, Palm Breeze Apartments, 12th Main Road");
            a.setLocality("Indiranagar");
            a.setCity("Bengaluru");
            a.setState("Karnataka");
            a.setAddressType("HOME");
            a.setIsDefault(true);
            addressRepository.save(a);
        }

        return demo;
    }

    private void seedCategories() {
        if (categoryRepository.count() > 0) return;

        categoryRepository.saveAll(List.of(
                new Category("jackets", "Jackets & Outerwear", "MEN", "/images/men-denim-jacket.jpg", 1),
                new Category("shirts", "Casual Shirts", "MEN", "/images/men-linen-shirt.jpg", 2),
                new Category("tshirts", "T-Shirts", "MEN", "/images/prod-tshirt.svg", 3),
                new Category("jeans", "Jeans & Trousers", "MEN", "/images/prod-jeans.svg", 4),
                new Category("dresses", "Dresses & Jumpsuits", "WOMEN", "/images/women-floral-dress.jpg", 5),
                new Category("kurtas", "Kurtas & Suits", "WOMEN", "/images/women-emerald-anarkali.jpg", 6),
                new Category("sarees", "Sarees & Ethnic", "WOMEN", "/images/prod-saree.svg", 7),
                new Category("sneakers", "Sneakers & Footwear", "UNISEX", "/images/prod-sneakers.svg", 8),
                new Category("watches", "Watches & Wearables", "UNISEX", "/images/prod-watch.svg", 9),
                new Category("bags", "Bags & Backpacks", "UNISEX", "/images/prod-handbag.svg", 10),
                new Category("beauty", "Skincare & Beauty", "BEAUTY", "/images/prod-beauty.svg", 11),
                new Category("kids", "Kids Apparel", "KIDS", "/images/prod-kids.svg", 12),
                new Category("home", "Home & Living", "HOME", "/images/prod-home.svg", 13)
        ));
    }

    private void seedProductsAndReviews(User demoUser) {
        if (productRepository.count() > 0) return;

        List<Product> products = List.of(
                // MEN - Apparel
                make("Roadster", "Washed Indigo Slim-Fit Denim Jacket",
                        "Classic washed indigo trucker jacket crafted from heavyweight 100% cotton twill denim with metallic shank buttons, twin chest flap pockets, and subtle contrast topstitching. Designed for effortless everyday layering.",
                        "MEN", "jackets", "Denim Jackets", 3499, 1749, 4.4, 2418, "Indigo", "#3B557E",
                        "S,M,L,XL,XXL", 42, "/images/men-denim-jacket.jpg",
                        "/images/men-denim-jacket.jpg|/images/men-linen-shirt.jpg|/images/prod-tshirt.svg",
                        "100% Cotton Denim", "Slim Fit", "Machine Wash Cold", "BESTSELLER", true, true),

                make("Rare Rabbit", "Relaxed Sage Green Pure Linen Shirt",
                        "Breathable European flax linen casual button-down in muted sage green. Features mother-of-pearl buttons, a soft spread collar, and curved hem tailored to wear tucked or untucked.",
                        "MEN", "shirts", "Linen Shirts", 3299, 1979, 4.6, 1842, "Sage Green", "#7E947A",
                        "S,M,L,XL,XXL", 36, "/images/men-linen-shirt.jpg",
                        "/images/men-linen-shirt.jpg|/images/men-denim-jacket.jpg",
                        "100% Pure Linen", "Relaxed Fit", "Gentle Wash Warm", "TRENDING", true, true),

                make("WROGN", "Olive Utility Overshirt Jacket",
                        "Structured cotton-canvas overshirt with dual utility pockets and tonal snap closures. Built for crisp street-smart styling over tees and slim chinos.",
                        "MEN", "jackets", "Overshirts", 2999, 1649, 4.3, 986, "Olive", "#556B2F",
                        "M,L,XL,XXL", 28, "/images/hero-modern.jpg",
                        "/images/hero-modern.jpg|/images/men-denim-jacket.jpg",
                        "98% Cotton, 2% Elastane", "Regular Fit", "Machine Wash", "NEW", true, false),

                make("H&M", "Heavyweight Charcoal Oversized Tee",
                        "Relaxed drop-shoulder crew-neck t-shirt cut from 240 GSM combed organic cotton jersey with a structured ribbed neckline.",
                        "MEN", "tshirts", "Oversized Tees", 1299, 799, 4.5, 4210, "Charcoal", "#32363F",
                        "XS,S,M,L,XL,XXL", 80, "/images/prod-tshirt.svg",
                        "/images/prod-tshirt.svg|/images/men-denim-jacket.jpg",
                        "100% Organic Cotton", "Oversized Fit", "Machine Wash", "BESTSELLER", true, true),

                make("U.S. Polo Assn.", "Classic Oxford Cotton Slim Shirt",
                        "Crisp tailored oxford shirt with signature embroidered crest detail, button-down collar, and soft garment-washed finish.",
                        "MEN", "shirts", "Oxford Shirts", 2499, 1499, 4.4, 1620, "Sky Blue", "#8AB4D6",
                        "S,M,L,XL", 40, "/images/men-linen-shirt.jpg",
                        "/images/men-linen-shirt.jpg|/images/prod-tshirt.svg",
                        "100% Cotton Oxford", "Slim Fit", "Machine Wash", null, false, false),

                make("Jack & Jones", "Mid-Rise Tapered Stretch Jeans",
                        "Five-pocket stretch denim in timeless dark indigo rinse with subtle whiskering and comfort-flex waistband for all-day movement.",
                        "MEN", "jeans", "Tapered Jeans", 3999, 2199, 4.3, 1345, "Navy Blue", "#23334F",
                        "28,30,32,34,36", 55, "/images/prod-jeans.svg",
                        "/images/prod-jeans.svg|/images/men-denim-jacket.jpg",
                        "79% Cotton, 19% Polyester, 2% Elastane", "Tapered Fit", "Wash Inside Out", "HOT DEAL", true, true),

                make("Fabindia", "Ivory Embroidered Bandhgala Kurta Set",
                        "Festive ivory jacquard kurta paired with tailored churidar trousers, accented with tonal threadwork along the mandarin collar and placket.",
                        "MEN", "kurtas", "Festive Kurtas", 4999, 3499, 4.7, 734, "Ivory", "#F0E9DC",
                        "S,M,L,XL,XXL", 20, "/images/hero-festive.jpg",
                        "/images/hero-festive.jpg|/images/men-linen-shirt.jpg",
                        "Silk Blend", "Regular Fit", "Dry Clean Only", "FESTIVE", true, false),

                make("Allen Solly", "Jet Black Pique Polo T-Shirt",
                        "Refined breathable cotton-pique polo featuring contrast tipped collar, side slits, and a neat tailored silhouette.",
                        "MEN", "tshirts", "Polo Tees", 1599, 959, 4.2, 2104, "Black", "#1F222A",
                        "S,M,L,XL,XXL", 65, "/images/prod-tshirt-black.svg",
                        "/images/prod-tshirt-black.svg|/images/prod-tshirt.svg",
                        "100% Cotton Pique", "Slim Fit", "Machine Wash", null, false, false),

                make("Levis", "511 Vintage Wash Slim Jeans",
                        "Iconic slim-fit jeans engineered with mid-weight stretch cotton denim, copper rivets, and leather back patch.",
                        "MEN", "jeans", "Slim Jeans", 4299, 2794, 4.6, 3890, "Blue", "#3E628E",
                        "28,30,32,34,36", 48, "/images/prod-jeans.svg",
                        "/images/prod-jeans.svg",
                        "99% Cotton, 1% Elastane", "Slim Fit", "Machine Wash Cold", "BESTSELLER", false, false),

                // WOMEN - Apparel
                make("MANGO", "Dusty Rose Floral Chiffon Midi Wrap Dress",
                        "Romantic floral-printed midi wrap dress in featherlight pleated chiffon with sculpted puff sleeves, self-tie waist belt, and fluid A-line drape.",
                        "WOMEN", "dresses", "Midi Dresses", 4590, 2295, 4.6, 1965, "Dusty Rose", "#D18E98",
                        "XS,S,M,L,XL", 34, "/images/women-floral-dress.jpg",
                        "/images/women-floral-dress.jpg|/images/women-emerald-anarkali.jpg",
                        "100% Recycled Polyester Chiffon", "Fit & Flare", "Hand Wash Cold", "TRENDING", true, true),

                make("Libas", "Emerald Zari Embroidered Anarkali Kurta Set",
                        "Regal floor-grazing emerald green silk-blend Anarkali detailed with intricate gold zari yoke embroidery, paired with matching churidar and sheer organza dupatta.",
                        "WOMEN", "kurtas", "Anarkali Sets", 5999, 2699, 4.8, 3142, "Emerald", "#1D6B53",
                        "XS,S,M,L,XL,XXL", 29, "/images/women-emerald-anarkali.jpg",
                        "/images/women-emerald-anarkali.jpg|/images/hero-festive.jpg",
                        "Chanderi Silk Blend", "Flared Fit", "Dry Clean Only", "BESTSELLER", true, true),

                make("Biba", "Crimson & Gold Kanjeevaram Inspired Silk Saree",
                        "Luminous crimson festive saree woven with antique gold zari border and rich pallu motifs, supplied with an unstitched matching brocade blouse piece.",
                        "WOMEN", "sarees", "Festive Sarees", 7999, 3999, 4.7, 1280, "Crimson", "#9E1F32",
                        "FREE SIZE", 18, "/images/prod-saree.svg",
                        "/images/prod-saree.svg|/images/hero-festive.jpg",
                        "Art Silk with Zari", "6.3m with Blouse", "Dry Clean Only", "FESTIVE", true, true),

                make("Vero Moda", "Tailored Camel Belted Trench Coat",
                        "Effortlessly chic double-breasted trench coat with storm flap, horn-effect buttons, and adjustable waist tie for elevated transitional layering.",
                        "WOMEN", "jackets", "Trench Coats", 5499, 3299, 4.5, 812, "Camel", "#C19A6B",
                        "XS,S,M,L,XL", 22, "/images/hero-modern.jpg",
                        "/images/hero-modern.jpg|/images/women-floral-dress.jpg",
                        "Cotton Twill Blend", "Tailored Fit", "Dry Clean Recommended", "NEW", true, false),

                make("Sassafras", "Ribbed Blush Fitted Crop Top",
                        "Soft ribbed knit square-neck crop top with gentle four-way stretch, designed to pair seamlessly with high-waisted denim or pleated trousers.",
                        "WOMEN", "tshirts", "Tops", 999, 549, 4.3, 2740, "Blush Pink", "#E7A8B0",
                        "XS,S,M,L,XL", 70, "/images/prod-top.svg",
                        "/images/prod-top.svg|/images/women-floral-dress.jpg",
                        "95% Cotton, 5% Spandex", "Bodycon Fit", "Machine Wash", "HOT DEAL", false, true),

                make("Anouk", "Teal Floral Printed Straight Kurta",
                        "Everyday straight-cut pure cotton kurta adorned with delicate hand-block inspired botanical motifs and side slits for easy breathability.",
                        "WOMEN", "kurtas", "Straight Kurtas", 1899, 899, 4.4, 3420, "Teal", "#1C7A82",
                        "XS,S,M,L,XL,XXL", 58, "/images/women-emerald-anarkali.jpg",
                        "/images/women-emerald-anarkali.jpg",
                        "100% Cambric Cotton", "Straight Fit", "Hand Wash Separate", null, false, false),

                make("Marks & Spencer", "High-Rise Wide Leg Ecru Jeans",
                        "Sculpting high-waisted wide-leg denim in crisp ecru ivory crafted from sustainably sourced rigid-feel cotton with a hint of comfort stretch.",
                        "WOMEN", "jeans", "Wide Leg Jeans", 3499, 2449, 4.5, 965, "Ivory", "#ECE6DA",
                        "26,28,30,32,34", 41, "/images/prod-jeans.svg",
                        "/images/prod-jeans.svg",
                        "98% Cotton, 2% Elastane", "Wide Leg", "Machine Wash", "TRENDING", false, false),

                make("HERE&NOW", "Sage Satin Bias-Cut Slip Dress",
                        "Lustrous satin midi dress cut on the bias for a liquid drape with adjustable spaghetti straps and cowl neckline.",
                        "WOMEN", "dresses", "Party Dresses", 2799, 1399, 4.2, 1188, "Sage Green", "#7E947A",
                        "XS,S,M,L", 30, "/images/women-floral-dress.jpg",
                        "/images/women-floral-dress.jpg",
                        "Satin Polyester", "Slim Bias Fit", "Gentle Cold Wash", null, false, false),

                // FOOTWEAR (UNISEX / MEN / WOMEN)
                make("Puma", "Minimalist White Leather Court Sneakers",
                        "Clean low-top court sneakers featuring tumbled leather upper, subtle suede heel counter, padded ankle collar, and grippy vulcanized rubber cupsole.",
                        "UNISEX", "sneakers", "Casual Sneakers", 4999, 2499, 4.6, 5120, "White", "#F2F2F2",
                        "UK 6,UK 7,UK 8,UK 9,UK 10,UK 11", 60, "/images/prod-sneakers.svg",
                        "/images/prod-sneakers.svg",
                        "Synthetic Leather & Suede", "Regular Width", "Wipe with Damp Cloth", "BESTSELLER", true, true),

                make("Nike", "CloudStride Coral Mesh Running Shoes",
                        "Lightweight engineered knit runners with responsive foam midsole cushioning and zoned rubber traction built for daily miles and gym sessions.",
                        "MEN", "sneakers", "Running Shoes", 6495, 4546, 4.7, 3894, "Coral", "#FF6B6B",
                        "UK 7,UK 8,UK 9,UK 10,UK 11", 32, "/images/prod-sneakers-coral.svg",
                        "/images/prod-sneakers-coral.svg|/images/prod-sneakers.svg",
                        "Breathable Fly Mesh", "Regular Fit", "Spot Clean Only", "TRENDING", true, false),

                make("Skechers", "AirWalk Beige Knit Slip-On Sneakers",
                        "Sock-like stretch knit slip-on trainers fitted with memory foam insoles and ultra-lightweight shock-absorbing outsoles.",
                        "WOMEN", "sneakers", "Slip-Ons", 4299, 2999, 4.5, 2245, "Beige", "#DFCFB8",
                        "UK 4,UK 5,UK 6,UK 7,UK 8", 44, "/images/prod-sneakers.svg",
                        "/images/prod-sneakers.svg",
                        "Stretch Knit Mesh", "Comfort Fit", "Machine Washable Cold", null, false, false),

                // WATCHES & BAGS
                make("Fossil", "Minimalist Chronograph Tan Leather Watch",
                        "Precision quartz analog timepiece encased in brushed stainless steel with a matte slate dial, luminous hands, and supple genuine tan leather strap.",
                        "MEN", "watches", "Analog Watches", 8995, 5397, 4.6, 1785, "Brown", "#8B5A2B",
                        "ONE SIZE", 25, "/images/prod-watch.svg",
                        "/images/prod-watch.svg",
                        "Genuine Leather & Steel", "42mm Case", "5 ATM Water Resistant", "HOT DEAL", true, true),

                make("Fastrack", "Rose Gold Mesh Analog Dress Watch",
                        "Slender rose-gold tone stainless steel mesh strap watch featuring a minimalist pearl sunray dial and scratch-resistant mineral glass.",
                        "WOMEN", "watches", "Fashion Watches", 3995, 2397, 4.4, 2910, "Rose Gold", "#D49B8C",
                        "ONE SIZE", 40, "/images/prod-watch-rose.svg",
                        "/images/prod-watch-rose.svg|/images/prod-watch.svg",
                        "Stainless Steel Mesh", "34mm Case", "3 ATM Water Resistant", "BESTSELLER", true, false),

                make("Lavie", "Structured Blush Tote Handbag",
                        "Spacious faux-leather day tote with reinforced top handles, zip closure, padded laptop sleeve, and gleaming gold-tone hardware.",
                        "WOMEN", "bags", "Totes", 3699, 1479, 4.3, 3040, "Blush Pink", "#DFA7AC",
                        "ONE SIZE", 50, "/images/prod-handbag.svg",
                        "/images/prod-handbag.svg",
                        "Premium Textured PU", "Medium Tote", "Wipe Dry Cloth", "TRENDING", true, true),

                make("Roadster", "Urban Matte Black Travel Backpack",
                        "28L water-resistant everyday backpack with dedicated 15.6-inch laptop compartment, ergonomic mesh straps, and hidden anti-theft zip pocket.",
                        "UNISEX", "bags", "Backpacks", 2999, 1349, 4.5, 4520, "Black", "#252932",
                        "ONE SIZE", 75, "/images/prod-backpack.svg",
                        "/images/prod-backpack.svg",
                        "Ballistic Polyester", "28 Litres", "Wipe with Damp Cloth", null, false, false),

                // BEAUTY & SKINCARE
                make("Minimalist", "10% Niacinamide & Zinc Glow Serum 30ml",
                        "Dermatologist-tested balancing facial serum formulated to visibly refine pores, calm blemishes, and restore luminous barrier hydration.",
                        "BEAUTY", "beauty", "Serums", 599, 539, 4.6, 8940, "Amber", "#C98C4B",
                        "30 ml", 120, "/images/prod-beauty.svg",
                        "/images/prod-beauty.svg",
                        "Fragrance-Free Formula", "All Skin Types", "Store in Cool Dry Place", "BESTSELLER", true, true),

                make("Forest Essentials", "Rose & Sandalwood Velvet Lip & Cheek Tint",
                        "Nourishing Ayurvedic botanical tint enriched with cold-pressed sweet almond oil and rose distillate for a natural dewy flush.",
                        "BEAUTY", "beauty", "Makeup", 1450, 1305, 4.7, 1620, "Rose", "#CF5C78",
                        "10 g", 60, "/images/prod-beauty-rose.svg",
                        "/images/prod-beauty-rose.svg|/images/prod-beauty.svg",
                        "Botanical Extracts", "Universal Shade", "Keep Lid Sealed", "NEW", false, false),

                // KIDS
                make("H&M Kids", "Pure Cotton Rainbow Stripe Hoodie Set",
                        "Cozy brushed-fleece cotton hoodie paired with matching elastic-waist joggers featuring soft ribbed cuffs for playful everyday comfort.",
                        "KIDS", "kids", "Boys & Girls Sets", 1999, 1199, 4.5, 1140, "Mustard", "#D9A441",
                        "2-3Y,4-5Y,6-7Y,8-9Y,10-12Y", 48, "/images/prod-kids.svg",
                        "/images/prod-kids.svg",
                        "100% Organic Cotton", "Relaxed Fit", "Machine Wash Warm", "TRENDING", true, false),

                make("Kook N Keech", "Graphic Dinosaur Cotton Tee & Shorts",
                        "Breathable summer-ready 2-piece play set crafted from ultra-soft jersey cotton with fade-resistant eco-friendly prints.",
                        "KIDS", "kids", "Playwear", 1299, 649, 4.4, 870, "Mint", "#7DC4B5",
                        "2-3Y,4-5Y,6-7Y,8-9Y", 54, "/images/prod-kids.svg",
                        "/images/prod-kids.svg",
                        "100% Combed Cotton", "Comfort Fit", "Machine Wash", "HOT DEAL", false, true),

                // HOME & LIVING
                make("Home Centre", "Handwoven Terracotta Cushion Cover Set (2)",
                        "Artisanal textured slub-cotton cushion covers finished with subtle geometric tufting and concealed bottom zippers to refresh any sofa.",
                        "HOME", "home", "Cushion Covers", 1599, 799, 4.6, 1480, "Terracotta", "#C96A4B",
                        "16x16 in,18x18 in", 66, "/images/prod-home.svg",
                        "/images/prod-home.svg",
                        "100% Handloom Cotton", "Square Set of 2", "Gentle Machine Wash", "BESTSELLER", true, true),

                make("Home Centre", "Minimalist Ceramic Matte Vase & Reed Set",
                        "Sculptural stoneware table vase in soft chalk beige with understated vertical fluting—styled effortlessly on consoles or bedside tables.",
                        "HOME", "home", "Decor", 2199, 1319, 4.5, 620, "Beige", "#DFD4C4",
                        "ONE SIZE", 30, "/images/prod-home.svg",
                        "/images/prod-home.svg",
                        "Glazed Ceramic", "24cm Height", "Wipe Gently Dry", "NEW", false, false)
        );

        List<Product> saved = productRepository.saveAll(products);

        // Seed realistic starter reviews on first 4 products
        if (saved.size() >= 4 && reviewRepository.count() == 0) {
            reviewRepository.saveAll(List.of(
                    new Review(saved.get(0), demoUser, "Rohan Kulkarni", 5,
                            "Heavy denim feels genuinely premium and the washed indigo tone looks exact to the studio photos. True to size!"),
                    new Review(saved.get(0), demoUser, "Kabir Mehta", 4,
                            "Great fit around the shoulders and pairs cleanly with white tees or hoodies. Slight stiffness softens after one wash."),
                    new Review(saved.get(1), demoUser, "Ananya Iyer", 5,
                            "Super airy pure linen! Bought this as a gift and the sage green color is very classy in daylight."),
                    new Review(saved.get(9), demoUser, "Meera Nair", 5,
                            "The wrap drape is so flattering and lightweight for brunch or evening events. Zero see-through lining issue."),
                    new Review(saved.get(10), demoUser, "Priya Deshmukh", 5,
                            "Wore this emerald Anarkali to a wedding reception and received endless compliments. Zari finish is refined and neat.")
            ));
        }
    }

    private Product make(
            String brand, String title, String description,
            String gender, String categorySlug, String subCategory,
            double mrpVal, double priceVal, double ratingVal, int ratingCount,
            String color, String colorHex, String sizes, int stock,
            String imageUrl, String galleryUrls,
            String fabric, String fit, String care, String badge,
            boolean trending, boolean dealOfDay
    ) {
        Product p = new Product();
        BigDecimal mrp = BigDecimal.valueOf(mrpVal).setScale(2, RoundingMode.HALF_UP);
        BigDecimal price = BigDecimal.valueOf(priceVal).setScale(2, RoundingMode.HALF_UP);
        int discount = mrp.subtract(price)
                .multiply(BigDecimal.valueOf(100))
                .divide(mrp, 0, RoundingMode.HALF_UP)
                .intValue();

        p.setBrand(brand);
        p.setTitle(title);
        p.setDescription(description);
        p.setGender(gender);
        p.setCategorySlug(categorySlug);
        p.setSubCategory(subCategory);
        p.setMrp(mrp);
        p.setPrice(price);
        p.setDiscountPercent(discount);
        p.setRating(BigDecimal.valueOf(ratingVal).setScale(2, RoundingMode.HALF_UP));
        p.setRatingCount(ratingCount);
        p.setColor(color);
        p.setColorHex(colorHex);
        p.setAvailableSizes(sizes);
        p.setStock(stock);
        p.setImageUrl(imageUrl);
        p.setGalleryUrls(galleryUrls);
        p.setFabric(fabric);
        p.setFit(fit);
        p.setCareInstructions(care);
        p.setBadge(badge);
        p.setIsTrending(trending);
        p.setIsDealOfDay(dealOfDay);
        return p;
    }
}
