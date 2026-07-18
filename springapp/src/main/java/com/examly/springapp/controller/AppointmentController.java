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

import com.examly.springapp.model.Appointment;
import com.examly.springapp.service.AppointmentService;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {
    private final AppointmentService service;

    public AppointmentController(AppointmentService service) {
        this.service = service;
    }
    @PostMapping
    public ResponseEntity<Appointment> addAppointment(@RequestBody Appointment appointment){
        Appointment saved = service.addAppointment(appointment);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }
    @GetMapping("/status/{status}")
    public ResponseEntity<List<Appointment>>  getByStatus(@PathVariable String status){
        List<Appointment> list = service.getAppointmentByStatus(status);
        if (list.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        return new ResponseEntity<>(list, HttpStatus.OK);

    }
    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getById(@PathVariable Long id){
        Appointment appointment = service.getAppointmentById(id);
        return new ResponseEntity<>(appointment, HttpStatus.OK);
    }
    @PutMapping("/{id}")
    public ResponseEntity<Appointment> update(@PathVariable Long id, @RequestBody Appointment appointment){
        Appointment updated = service.updateAppointment(id, appointment);
        return new ResponseEntity<>(updated, HttpStatus.OK);

    }
    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments(){
        List<Appointment> list = service.getAllAppointments();
        if (list.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        return new ResponseEntity<>(list, HttpStatus.OK);
    }
}
