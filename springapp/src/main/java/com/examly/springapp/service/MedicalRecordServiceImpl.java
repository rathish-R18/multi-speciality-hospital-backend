package com.examly.springapp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.examly.springapp.model.MedicalRecord;
import com.examly.springapp.repository.MedicalRecordRepository;

@Service
public class MedicalRecordServiceImpl implements MedicalRecordService{
    private final MedicalRecordRepository repo;

    public MedicalRecordServiceImpl(MedicalRecordRepository repo) {
        this.repo = repo;
    }
    @Override
    public MedicalRecord addMedicalRecord(MedicalRecord record) {
        return repo.save(record);
           
    }
    @Override
    public List<MedicalRecord> getMedicalRecordByPatient(Long patientId){
        return repo.findByPatient_Id(patientId);
    }
    @Override
    public MedicalRecord getMedicalRecordById(Long id){
        return repo.findById(id).orElse(null);
    }
    @Override
    public MedicalRecord updateMedicalRecord(Long id, MedicalRecord record){
        if(!repo.existsById(id)) return null;
        record.setId(id);
        return repo.save(record);
    }
    @Override
    public List<MedicalRecord> getAllMedicalRecords() {
        return repo.findAll();
    }
}
