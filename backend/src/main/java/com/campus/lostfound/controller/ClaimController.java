package com.campus.lostfound.controller;

import com.campus.lostfound.model.Claim;
import com.campus.lostfound.model.User;
import com.campus.lostfound.repository.ClaimRepository;
import com.campus.lostfound.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimRepository claimRepository;
    private final AuthService authService;

    public ClaimController(ClaimRepository claimRepository, AuthService authService) {
        this.claimRepository = claimRepository;
        this.authService = authService;
    }

    @GetMapping("/mine")
    public ResponseEntity<List<Map<String, Object>>> mine(@AuthenticationPrincipal UserDetails principal) {
        if (principal == null) return ResponseEntity.status(401).build();
        User user = authService.getCurrentUser(principal.getUsername());
        List<Claim> claims = claimRepository.findByClaimantIdOrderByCreatedAtDesc(user.getId());
        List<Map<String, Object>> result = claims.stream().map(c -> Map.<String, Object>of(
                "id", c.getId(),
                "itemId", c.getItem().getId(),
                "itemTitle", c.getItem().getTitle(),
                "status", c.getStatus().name(),
                "createdAt", c.getCreatedAt().toString()
        )).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }
}
