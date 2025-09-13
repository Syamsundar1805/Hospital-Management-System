package com.hospital.management.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PharmacyOrderLine {
    private String sku;
    private String name;
    private int qty;
    private boolean available = true;
}
