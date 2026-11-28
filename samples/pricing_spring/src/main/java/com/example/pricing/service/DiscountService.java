package com.example.pricing.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DiscountService {
    private static final int MAX_PERCENT = 50;

    @Transactional(readOnly = true)
    public long discountedCents(long cents, int percent) {
        if (percent < 0 || percent > MAX_PERCENT) {
            throw new IllegalArgumentException("percent out of range: " + percent);
        }
        return cents - Math.round(cents * percent / 100.0);
    }

    public String tier(long cents) {
        return Money.isLarge(cents) ? "gold" : "standard";
    }
}
