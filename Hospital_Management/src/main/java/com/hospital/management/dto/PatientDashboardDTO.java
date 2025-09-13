package com.hospital.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * DTO for Patient Dashboard statistics.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientDashboardDTO {
    private long totalAppointments;
    private long upcomingAppointments;
    private long cancelledAppointments;

    private long prescriptionsCount;
    private long medicalHistoryCount;

    private long invoiceCount;
    private long pendingInvoices;
    private BigDecimal totalPaidInvoices;
    
    private long pharmacyOrders;
}
