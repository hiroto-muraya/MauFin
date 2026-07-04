package com.maufin.app.model;

public record Mountain(
        String id,
        String name,
        String region,
        int elevation,
        String difficulty,
        String description,
        double latitude,
        double longitude
) {
}