package com.hospital.management.service;

import com.hospital.management.model.AppointmentStatus;
import com.hospital.management.model.InvoiceStatus;
import com.hospital.management.repository.*;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.util.*;

@Service
public class ReportService {

    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final InvoiceRepository invoiceRepository;
    private final PharmacyRepository pharmacyRepository;
    private final MongoTemplate mongoTemplate; // ✅ Added

    public ReportService(DoctorRepository doctorRepository,
                         PatientRepository patientRepository,
                         AppointmentRepository appointmentRepository,
                         InvoiceRepository invoiceRepository,
                         PharmacyRepository pharmacyRepository,
                         MongoTemplate mongoTemplate) { // ✅ Added
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.invoiceRepository = invoiceRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.mongoTemplate = mongoTemplate; // ✅ Added
    }

    /**
     * Overall hospital stats including pharmacy and billing
     */
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDoctors", doctorRepository.count());
        stats.put("totalPatients", patientRepository.count());
        stats.put("totalPharmacyOrders", pharmacyRepository.count());

        // Appointment status counts
        stats.put("pendingAppointments", appointmentRepository.countByStatus(AppointmentStatus.PENDING));
        stats.put("confirmedAppointments", appointmentRepository.countByStatus(AppointmentStatus.CONFIRMED));
        stats.put("cancelledAppointments", appointmentRepository.countByStatus(AppointmentStatus.CANCELLED));

        // ✅ Revenue aggregation using MongoTemplate
        Aggregation aggregation = Aggregation.newAggregation(
                Aggregation.match(Criteria.where("status").is(InvoiceStatus.PAID)),
                Aggregation.group().sum("amount").as("total")
        );

        AggregationResults<Map> results = mongoTemplate.aggregate(aggregation, "invoices", Map.class);
        Map resultMap = results.getUniqueMappedResult();

        BigDecimal totalRevenue = resultMap != null && resultMap.get("total") != null
                ? new BigDecimal(resultMap.get("total").toString())
                : BigDecimal.ZERO;

        stats.put("totalRevenue", totalRevenue);
        stats.put("pendingInvoices", invoiceRepository.countByStatus(InvoiceStatus.ISSUED));
        stats.put("paidInvoices", invoiceRepository.countByStatus(InvoiceStatus.PAID));
        return stats;
    }

    /**
     * Doctor statistics
     */
    public List<Map<String, Object>> getDoctorStats() {
        List<Map<String, Object>> stats = new ArrayList<>();

        doctorRepository.findAll().forEach(doctor -> {
            Map<String, Object> data = new HashMap<>();
            data.put("doctorId", doctor.getId());
            data.put("doctorName", doctor.getName());
            data.put("specialization", doctor.getSpecialization());
            data.put("appointmentsCount",
                    appointmentRepository.countByDoctorId(doctor.getId()));
            stats.add(data);
        });

        return stats;
    }

    /**
     * Department statistics
     */
    public List<Map<String, Object>> getDepartmentStats() {
        Map<String, Long> departmentCounts = new HashMap<>();

        doctorRepository.findAll().forEach(doctor -> {
            String dept = doctor.getSpecialization() != null ? doctor.getSpecialization() : "Unknown";
            departmentCounts.put(dept, departmentCounts.getOrDefault(dept, 0L) + 1);
        });

        List<Map<String, Object>> result = new ArrayList<>();
        departmentCounts.forEach((dept, count) -> {
            Map<String, Object> map = new HashMap<>();
            map.put("department", dept);
            map.put("doctorCount", count);
            result.add(map);
        });

        return result;
    }

    /**
     * Excel report
     */
    public byte[] generateExcelReport() {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Hospital Stats");
            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("Metric");
            header.createCell(1).setCellValue("Value");

            Map<String, Object> stats = getStats();
            int rowIdx = 1;
            for (Map.Entry<String, Object> entry : stats.entrySet()) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(entry.getKey());
                row.createCell(1).setCellValue(entry.getValue().toString());
            }

            workbook.write(bos);
            return bos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate Excel report", e);
        }
    }

    /**
     * PDF report
     */
    public byte[] generatePdfReport() {
        try (ByteArrayOutputStream bos = new ByteArrayOutputStream();
             PdfDocument pdfDoc = new PdfDocument(new PdfWriter(bos));
             Document document = new Document(pdfDoc)) {

            document.add(new Paragraph("Hospital Report\n\n"));

            Map<String, Object> stats = getStats();
            for (Map.Entry<String, Object> entry : stats.entrySet()) {
                document.add(new Paragraph(entry.getKey() + ": " + entry.getValue()));
            }

            return bos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report", e);
        }
    }
}
