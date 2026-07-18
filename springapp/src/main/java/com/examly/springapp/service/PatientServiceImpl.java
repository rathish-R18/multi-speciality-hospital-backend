package com.examly.springapp.service;

import org.springframework.stereotype.Service;

import com.examly.springapp.model.Patient;
import com.examly.springapp.repository.PatientRepository;

@Service
public class PatientServiceImpl implements PatientService{
    private final PatientRepository repo;

    public PatientServiceImpl(PatientRepository repo) {
        this.repo = repo;
    }
    @Override
    public Patient addPatient(Patient patient){
        return repo.save(patient);
    }
    @Override
    public Patient getPatientById(Long id){
        return repo.findById(id).orElse(null);
    }
    @Override
    public Patient updatePatient(Long id, Patient patient){
        patient.setId(id);
        return repo.save(patient);
    }
    @Override
    public java.util.List<Patient> getAllPatients() {
        return repo.findAll();
    }
}
