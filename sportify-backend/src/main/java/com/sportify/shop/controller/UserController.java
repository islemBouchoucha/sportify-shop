package com.sportify.shop.controller;

import com.sportify.shop.entity.User;
import com.sportify.shop.repository.UserRepository;
import java.security.Principal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class UserController {

    record UserDto(Long id, String fullName, String email, String role) {}
    record SessionDto(String token, UserDto user) {}
    record RegisterRequest(String fullName, String email, String password) {}
    record LoginRequest(String email, String password) {}
    record ProfileRequest(String fullName, String email) {}
    record PasswordRequest(String current, String next) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwtEncoder;

    public UserController(UserRepository users, PasswordEncoder encoder, JwtEncoder jwtEncoder) {
        this.users = users;
        this.encoder = encoder;
        this.jwtEncoder = jwtEncoder;
    }

    @PostMapping("/auth/register")
    public UserDto register(@RequestBody RegisterRequest request) {
        String name = required(request.fullName());
        String email = checkEmail(required(request.email()).toLowerCase());
        checkPassword(request.password());
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email d\u00e9j\u00e0 utilis\u00e9");
        }
        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPassword(encoder.encode(request.password()));
        return toDto(users.save(user));
    }

    @PostMapping("/auth/login")
    public SessionDto login(@RequestBody LoginRequest request) {
        String email = checkEmail(required(request.email()).toLowerCase());
        String password = required(request.password());
        User user = users.findByEmail(email)
            .filter(u -> encoder.matches(password, u.getPassword()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return session(user);
    }

    @GetMapping("/users")
    public List<UserDto> list() {
        return users.findAll().stream().map(this::toDto).toList();
    }

    @PutMapping("/users/me")
    public SessionDto update(@RequestBody ProfileRequest request, Principal principal) {
        User user = current(principal);
        String name = required(request.fullName());
        String email = checkEmail(required(request.email()).toLowerCase());
        if (!email.equals(user.getEmail()) && users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email d\u00e9j\u00e0 utilis\u00e9");
        }
        user.setFullName(name);
        user.setEmail(email);
        return session(users.save(user));
    }

    @PutMapping("/users/me/password")
    public void changePassword(@RequestBody PasswordRequest request, Principal principal) {
        User user = current(principal);
        if (!encoder.matches(required(request.current()), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mot de passe actuel incorrect");
        }
        checkPassword(request.next());
        user.setPassword(encoder.encode(request.next()));
        users.save(user);
    }

    private SessionDto session(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(user.getEmail())
            .issuedAt(now)
            .expiresAt(now.plus(12, ChronoUnit.HOURS))
            .claim("roles", List.of(user.getRole()))
            .build();
        String token = jwtEncoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
        return new SessionDto(token, toDto(user));
    }

    private User current(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private String checkEmail(String email) {
        if (email.length() > 120 || !email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email invalide");
        }
        return email;
    }

    private String required(String value) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Champ obligatoire");
        }
        return value.trim();
    }

    private void checkPassword(String password) {
        if (password == null || password.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "6 caract\u00e8res minimum");
        }
    }

    private UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.getRole().replace("ROLE_", ""));
    }
}