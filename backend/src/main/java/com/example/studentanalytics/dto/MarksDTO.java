package com.example.studentanalytics.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MarksDTO {
    private Integer studentId;
    private String subject;
    private Integer marks;
}
