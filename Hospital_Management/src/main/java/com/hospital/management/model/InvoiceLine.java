package com.hospital.management.model;

import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceLine {
    private String code; // e.g., CONSULT, LAB-CBC, DRUG-AMLO-5
    private String description;
    private int qty;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;
}
