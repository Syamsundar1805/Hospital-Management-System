package com.hospital.management.model;

import lombok.*;
import lombok.experimental.SuperBuilder;

import org.springframework.data.mongodb.core.mapping.Document;


@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Document(collection = "doctors")
public class Doctor extends User {
    private String specialization;
    private Gender gender;
    private String uniqueId;
    private String schedule;
}
