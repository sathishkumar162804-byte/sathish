package com.myntra.ecommerce.service;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

@Service
public class CouponService {

    public record CouponInfo(String code, String title, String description, BigDecimal minOrder) {}

    public record CouponEvaluation(String appliedCode, BigDecimal discount, String message) {}

    private static final List<CouponInfo> AVAILABLE_COUPONS = List.of(
            new CouponInfo("FIRST200", "Flat ₹200 OFF", "Valid on orders above ₹999", BigDecimal.valueOf(999)),
            new CouponInfo("VASTRA10", "10% Instant OFF", "Save 10% (up to ₹600) on orders above ₹1,499", BigDecimal.valueOf(1499)),
            new CouponInfo("STYLE500", "Flat ₹500 OFF", "Valid on orders above ₹2,999", BigDecimal.valueOf(2999)),
            new CouponInfo("FESTIVE15", "15% Festive OFF", "Save 15% (up to ₹1,000) on orders above ₹3,999", BigDecimal.valueOf(3999))
    );

    public List<CouponInfo> getAvailableCoupons() {
        return AVAILABLE_COUPONS;
    }

    public CouponEvaluation evaluate(String rawCode, BigDecimal subtotal) {
        if (rawCode == null || rawCode.isBlank()) {
            return new CouponEvaluation(null, BigDecimal.ZERO, null);
        }
        String code = rawCode.trim().toUpperCase();
        BigDecimal safeSubtotal = subtotal == null ? BigDecimal.ZERO : subtotal;

        return switch (code) {
            case "FIRST200" -> flat(code, safeSubtotal, BigDecimal.valueOf(999), BigDecimal.valueOf(200));
            case "STYLE500" -> flat(code, safeSubtotal, BigDecimal.valueOf(2999), BigDecimal.valueOf(500));
            case "VASTRA10" -> percent(code, safeSubtotal, BigDecimal.valueOf(1499), BigDecimal.valueOf(10), BigDecimal.valueOf(600));
            case "FESTIVE15" -> percent(code, safeSubtotal, BigDecimal.valueOf(3999), BigDecimal.valueOf(15), BigDecimal.valueOf(1000));
            default -> new CouponEvaluation(null, BigDecimal.ZERO, "Coupon code '" + code + "' is invalid or expired.");
        };
    }

    private CouponEvaluation flat(String code, BigDecimal subtotal, BigDecimal minOrder, BigDecimal discount) {
        if (subtotal.compareTo(minOrder) < 0) {
            return new CouponEvaluation(null, BigDecimal.ZERO,
                    "Add ₹" + minOrder.subtract(subtotal).setScale(0, RoundingMode.HALF_UP) + " more to apply " + code + ".");
        }
        BigDecimal finalDiscount = discount.min(subtotal);
        return new CouponEvaluation(code, finalDiscount, "Coupon " + code + " applied! You saved ₹" + finalDiscount.intValue() + ".");
    }

    private CouponEvaluation percent(String code, BigDecimal subtotal, BigDecimal minOrder, BigDecimal pct, BigDecimal cap) {
        if (subtotal.compareTo(minOrder) < 0) {
            return new CouponEvaluation(null, BigDecimal.ZERO,
                    "Add ₹" + minOrder.subtract(subtotal).setScale(0, RoundingMode.HALF_UP) + " more to apply " + code + ".");
        }
        BigDecimal calc = subtotal.multiply(pct).divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
        BigDecimal finalDiscount = calc.min(cap).min(subtotal);
        return new CouponEvaluation(code, finalDiscount, "Coupon " + code + " applied! You saved ₹" + finalDiscount.intValue() + ".");
    }

    public Map<String, Object> summary() {
        return Map.of("coupons", AVAILABLE_COUPONS);
    }
}
