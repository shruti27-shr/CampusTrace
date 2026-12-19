package com.campus.lostfound.controller;

import com.campus.lostfound.dto.ItemDtos;
import com.campus.lostfound.model.ItemStatus;
import com.campus.lostfound.model.ItemType;
import com.campus.lostfound.model.User;
import com.campus.lostfound.service.AuthService;
import com.campus.lostfound.service.ItemService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;
    private final AuthService authService;

    public ItemController(ItemService itemService, AuthService authService) {
        this.itemService = itemService;
        this.authService = authService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ItemDtos.ItemResponse> create(
            @Valid @ModelAttribute ItemDtos.ItemRequest request,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            @AuthenticationPrincipal UserDetails principal) throws IOException {
        User user = requireUser(principal);
        return ResponseEntity.ok(itemService.createItem(request, photo, user));
    }

    @GetMapping
    public ResponseEntity<List<ItemDtos.ItemResponse>> list(
            @RequestParam(required = false) ItemType type,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String keyword,
            @AuthenticationPrincipal UserDetails principal) {
        User current = getUserOrNull(principal);
        return ResponseEntity.ok(itemService.search(type, status, category, location, keyword, current));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<ItemDtos.ItemResponse>> mine(@AuthenticationPrincipal UserDetails principal) {
        User user = requireUser(principal);
        return ResponseEntity.ok(itemService.getMine(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ItemDtos.ItemResponse> get(@PathVariable Long id,
                                                     @AuthenticationPrincipal UserDetails principal) {
        User current = getUserOrNull(principal);
        return ResponseEntity.ok(itemService.getById(id, current));
    }

    @PostMapping("/{id}/verify")
    public ResponseEntity<ItemDtos.VerifyResponse> verify(@PathVariable Long id,
                                                          @Valid @RequestBody ItemDtos.VerifyRequest request,
                                                          @AuthenticationPrincipal UserDetails principal) {
        User user = requireUser(principal);
        return ResponseEntity.ok(itemService.verify(id, request, user));
    }

    private User requireUser(UserDetails principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Authentication required");
        }
        return authService.getCurrentUser(principal.getUsername());
    }

    private User getUserOrNull(UserDetails principal) {
        if (principal == null) return null;
        try {
            return authService.getCurrentUser(principal.getUsername());
        } catch (Exception e) {
            return null;
        }
    }
}
