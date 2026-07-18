package com.examly.springapp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.examly.springapp.model.Appointment;
import com.examly.springapp.repository.AppointmentRepository;
@Service
public class AppointmentServiceImpl implements AppointmentService{
    private final AppointmentRepository repo;

    public AppointmentServiceImpl(AppointmentRepository repo) {
        this.repo = repo;
    };
    
    @Override
    public Appointment addAppointment(Appointment appointment){
        return repo.save(appointment);
    }
    @Override
    public List<Appointment> getAppointmentByStatus(String status){
        return repo.findByStatus(status);

    }
    @Override 
    public Appointment getAppointmentById(Long id){
        return repo.findById(id).orElse(null);
    }
   
    @Override
    public Appointment updateAppointment(Long id, Appointment appointment){
        if (!repo.existsById(id)) return null ;
        appointment.setId(id);
        return repo.save(appointment);
    }
    @Override
    public List<Appointment> getAllAppointments() {
        return repo.findAll();
    }
}
