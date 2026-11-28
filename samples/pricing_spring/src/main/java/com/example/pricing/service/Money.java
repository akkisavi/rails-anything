package com.example.pricing.service;

public final class Money {
    private Money() {}

    public static boolean isLarge(long cents) {
        return cents >= 100_000;
    }
}
