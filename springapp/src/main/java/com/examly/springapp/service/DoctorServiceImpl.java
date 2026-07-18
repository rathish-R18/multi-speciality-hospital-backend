package com.examly.springapp.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.Doctor;
import com.examly.springapp.repository.DoctorRepository;


@Service
public class DoctorServiceImpl implements DoctorService{
    private final DoctorRepository repo;

    public DoctorServiceImpl(DoctorRepository repo) {
        this.repo = repo;
    }
    @Override
    public Doctor addDoctor(Doctor doctor){
        return repo.save(doctor);

    }
    @Override
    public List<Doctor> getAllDoctors(){
        return repo.findAll();
    }
    @Override
    public Doctor getDoctorById(Long id){
        return repo.findById(id).orElse(new Doctor());
    }
    @Override
     public Doctor updateDoctor(Long id,Doctor doctor){
        if(!repo.existsById(id)) return null;
        doctor.setId(id);
        return repo.save(doctor);
     }
     @Override
     public Page<Doctor> getDoctorWithPagination(int page, int size){
        Pageable pageable = PageRequest.of(page, size);
        return repo.findAll(pageable);
     }
     

    
     
}

