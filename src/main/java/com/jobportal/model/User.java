package com.jobportal.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.Set;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;
    @Column(unique = true, nullable = false)
    private String email;
    private String password;

    // Firebase UID for Firebase Auth integration
    @Column(unique = true)
    private String firebaseUid;

    @ManyToMany(fetch = FetchType.EAGER)
    private Set<Role> roles;
}
