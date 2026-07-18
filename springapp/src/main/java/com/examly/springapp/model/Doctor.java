package com.examly.springapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="Doctor")
public class Doctor { 
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;
    private String name;   
    private String email;
    private String phone;
    private String specialization;
    private int roomNumber;

    

    public Doctor(){}



    public Doctor(long id, String name, String email, String phone, String specialization, int roomNumber) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.specialization = specialization;
        this.roomNumber = roomNumber;
    }



    public long getId() {
        return id;
    }



    public void setId(long id) {
        this.id = id;
    }



    public String getName() {
        return name;
    }



    public void setName(String name) {
        this.name = name;
    }



    public String getEmail() {
        return email;
    }



    public void setEmail(String email) {
        this.email = email;
    }



    public String getPhone() {
        return phone;
    }



    public void setPhone(String phone) {
        this.phone = phone;
    }



    public String getSpecialization() {
        return specialization;
    }



    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }



    public int getRoomNumber() {
        return roomNumber;
    }



    public void setRoomNumber(int roomNumber) {
        this.roomNumber = roomNumber;
    }
    
    


}