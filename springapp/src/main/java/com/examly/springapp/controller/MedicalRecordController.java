package com.examly.springapp.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.examly.springapp.model.MedicalRecord;
import com.examly.springapp.service.MedicalRecordService;

@RestController
@RequestMapping("/medicalrecords")
public class MedicalRecordController {
    private final MedicalRecordService service;

    public MedicalRecordController(MedicalRecordService service) {
        this.service = service;
    }
    @PostMapping
    public ResponseEntity<MedicalRecord> addMedicalRecord(@RequestBody MedicalRecord record){
        return new ResponseEntity<>(service.addMedicalRecord(record),HttpStatus.CREATED);
    }
    @GetMapping("/patient/{id}")
    public ResponseEntity<?> getMedicalRecordByPatient(@PathVariable Long id){
        List<MedicalRecord> records = service.getMedicalRecordByPatient(id);
        if (records.isEmpty()) {
            return ResponseEntity.status( HttpStatus.NO_CONTENT).body("No medical records found");
        }
        return  ResponseEntity.ok(records);

    }
    @GetMapping("/{id}")
    public ResponseEntity<MedicalRecord> getMedicalRecordById(@PathVariable Long id){
        MedicalRecord record=service.getMedicalRecordById(id);
        return new ResponseEntity<>(record, HttpStatus.OK);
    }
    @PutMapping("/{id}")
    public ResponseEntity<MedicalRecord> updateMedicalRecord(@PathVariable Long id, @RequestBody MedicalRecord record){
        MedicalRecord updated = service.updateMedicalRecord(id, record);
        return new ResponseEntity<>(updated ,HttpStatus.OK);
    }
    @GetMapping
    public ResponseEntity<List<MedicalRecord>> getAllMedicalRecords(){
        List<MedicalRecord> list = service.getAllMedicalRecords();
        if (list.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        return new ResponseEntity<>(list, HttpStatus.OK);
    }
}
