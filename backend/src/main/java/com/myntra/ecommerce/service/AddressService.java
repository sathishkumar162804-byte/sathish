package com.myntra.ecommerce.service;

import com.myntra.ecommerce.config.ResourceNotFoundException;
import com.myntra.ecommerce.dto.OrderDtos;
import com.myntra.ecommerce.entity.Address;
import com.myntra.ecommerce.entity.User;
import com.myntra.ecommerce.repository.AddressRepository;
import com.myntra.ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(AddressRepository addressRepository, UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    public List<OrderDtos.AddressResponse> getAddresses(Long userId) {
        return addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId)
                .stream().map(OrderDtos.AddressResponse::from).toList();
    }

    @Transactional
    public OrderDtos.AddressResponse create(Long userId, OrderDtos.AddressRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        List<Address> existing = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId);
        boolean shouldBeDefault = Boolean.TRUE.equals(req.isDefault()) || existing.isEmpty();

        if (shouldBeDefault) {
            clearDefaults(existing);
        }

        Address a = new Address();
        a.setUser(user);
        copyFields(a, req);
        a.setIsDefault(shouldBeDefault);
        return OrderDtos.AddressResponse.from(addressRepository.save(a));
    }

    @Transactional
    public OrderDtos.AddressResponse update(Long userId, Long addressId, OrderDtos.AddressRequest req) {
        Address a = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));

        if (Boolean.TRUE.equals(req.isDefault())) {
            clearDefaults(addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId));
        }
        copyFields(a, req);
        if (req.isDefault() != null) {
            a.setIsDefault(req.isDefault());
        }
        return OrderDtos.AddressResponse.from(addressRepository.save(a));
    }

    @Transactional
    public void delete(Long userId, Long addressId) {
        Address a = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        addressRepository.delete(a);
    }

    private void clearDefaults(List<Address> list) {
        for (Address item : list) {
            if (Boolean.TRUE.equals(item.getIsDefault())) {
                item.setIsDefault(false);
                addressRepository.save(item);
            }
        }
    }

    private void copyFields(Address a, OrderDtos.AddressRequest req) {
        a.setFullName(req.fullName().trim());
        a.setPhone(req.phone().trim());
        a.setPincode(req.pincode().trim());
        a.setAddressLine(req.addressLine().trim());
        a.setLocality(req.locality() == null ? null : req.locality().trim());
        a.setCity(req.city().trim());
        a.setState(req.state().trim());
        a.setAddressType(req.addressType() == null || req.addressType().isBlank()
                ? "HOME" : req.addressType().trim().toUpperCase());
    }
}
