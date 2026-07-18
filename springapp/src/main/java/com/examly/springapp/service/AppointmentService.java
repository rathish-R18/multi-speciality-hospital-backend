package com.examly.springapp.service;

import java.util.List;

import com.examly.springapp.model.Appointment;

public interface AppointmentService {
    Appointment addAppointment(Appointment appointment);
    List<Appointment> getAppointmentByStatus(String status);
    Appointment getAppointmentById(Long id);
    Appointment updateAppointment(Long id, Appointment appointment);
    List<Appointment> getAllAppointments();


    
}
