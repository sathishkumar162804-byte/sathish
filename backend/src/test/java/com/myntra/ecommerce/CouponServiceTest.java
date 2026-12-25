package com.myntra.ecommerce;

import com.myntra.ecommerce.service.CouponService;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class CouponServiceTest {

    private final CouponService couponService = new CouponService();

    @Test
    void appliesFlatCouponWhenThresholdMet() {
        var result = couponService.evaluate("first200", BigDecimal.valueOf(1500));
        assertEquals("FIRST200", result.appliedCode());
        assertEquals(BigDecimal.valueOf(200), result.discount());
    }

    @Test
    void rejectsCouponBelowMinimumOrder() {
        var result = couponService.evaluate("STYLE500", BigDecimal.valueOf(1200));
        assertNull(result.appliedCode());
        assertEquals(BigDecimal.ZERO, result.discount());
        assertTrue(result.message().contains("STYLE500"));
    }

    @Test
    void capsPercentCouponAtMaximumDiscount() {
        var result = couponService.evaluate("VASTRA10", BigDecimal.valueOf(10000));
        assertEquals("VASTRA10", result.appliedCode());
        assertEquals(BigDecimal.valueOf(600), result.discount());
    }

    @Test
    void rejectsUnknownCoupon() {
        var result = couponService.evaluate("NOPE999", BigDecimal.valueOf(5000));
        assertNull(result.appliedCode());
        assertEquals(BigDecimal.ZERO, result.discount());
    }
}
