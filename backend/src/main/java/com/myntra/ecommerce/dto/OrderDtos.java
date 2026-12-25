package com.myntra.ecommerce.dto;

import com.myntra.ecommerce.entity.Address;
import com.myntra.ecommerce.entity.Order;
import com.myntra.ecommerce.entity.OrderItem;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {}

    public record AddressRequest(
            @NotBlank(message = "Full name is required") String fullName,
            @NotBlank(message = "Phone is required") @Size(min = 10, max = 15, message = "Enter valid phone number") String phone,
            @NotBlank(message = "Pincode is required") @Size(min = 5, max = 10, message = "Enter valid pincode") String pincode,
            @NotBlank(message = "Address is required") String addressLine,
            String locality,
            @NotBlank(message = "City is required") String city,
            @NotBlank(message = "State is required") String state,
            String addressType,
            Boolean isDefault
    ) {}

    public record AddressResponse(
            Long id,
            String fullName,
            String phone,
            String pincode,
            String addressLine,
            String locality,
            String city,
            String state,
            String addressType,
            Boolean isDefault
    ) {
        public static AddressResponse from(Address a) {
            return new AddressResponse(
                    a.getId(), a.getFullName(), a.getPhone(), a.getPincode(),
                    a.getAddressLine(), a.getLocality(), a.getCity(), a.getState(),
                    a.getAddressType(), a.getIsDefault()
            );
        }
    }

    public record PlaceOrderRequest(
            @NotNull(message = "Please select a shipping address") Long addressId,
            @NotBlank(message = "Please select a payment method") String paymentMethod,
            String couponCode
    ) {}

    public record OrderItemResponse(
            Long id,
            Long productId,
            String brand,
            String title,
            String imageUrl,
            String selectedSize,
            Integer quantity,
            BigDecimal mrp,
            BigDecimal unitPrice
    ) {
        public static OrderItemResponse from(OrderItem item) {
            return new OrderItemResponse(
                    item.getId(), item.getProductId(), item.getBrand(), item.getTitle(),
                    item.getImageUrl(), item.getSelectedSize(), item.getQuantity(),
                    item.getMrp(), item.getUnitPrice()
            );
        }
    }

    public record OrderResponse(
            Long id,
            String orderNumber,
            String status,
            BigDecimal subtotalMrp,
            BigDecimal bagDiscount,
            String couponCode,
            BigDecimal couponDiscount,
            BigDecimal deliveryFee,
            BigDecimal totalAmount,
            String paymentMethod,
            String paymentStatus,
            String shippingName,
            String shippingPhone,
            String shippingAddress,
            String estimatedDelivery,
            LocalDateTime createdAt,
            List<OrderItemResponse> items
    ) {
        public static OrderResponse from(Order o) {
            return new OrderResponse(
                    o.getId(), o.getOrderNumber(), o.getStatus(),
                    o.getSubtotalMrp(), o.getBagDiscount(), o.getCouponCode(),
                    o.getCouponDiscount(), o.getDeliveryFee(), o.getTotalAmount(),
                    o.getPaymentMethod(), o.getPaymentStatus(),
                    o.getShippingName(), o.getShippingPhone(), o.getShippingAddress(),
                    o.getEstimatedDelivery(), o.getCreatedAt(),
                    o.getItems().stream().map(OrderItemResponse::from).toList()
            );
        }
    }
}
