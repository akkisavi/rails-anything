package com.example.pricing.web;

import com.example.pricing.service.DiscountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/prices")
public class PriceController {
    private final DiscountService discounts;

    public PriceController(DiscountService discounts) {
        this.discounts = discounts;
    }

    @GetMapping("/{cents}")
    public ResponseEntity<Long> price(@PathVariable long cents, @RequestParam(defaultValue = "0") int percent) {
        return ResponseEntity.ok(discounts.discountedCents(cents, percent));
    }
}
