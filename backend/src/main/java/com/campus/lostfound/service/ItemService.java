package com.campus.lostfound.service;

import com.campus.lostfound.dto.ItemDtos;
import com.campus.lostfound.model.*;
import com.campus.lostfound.repository.ClaimRepository;
import com.campus.lostfound.repository.ItemRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final ClaimRepository claimRepository;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;

    public ItemService(ItemRepository itemRepository,
                       ClaimRepository claimRepository,
                       FileStorageService fileStorageService,
                       PasswordEncoder passwordEncoder) {
        this.itemRepository = itemRepository;
        this.claimRepository = claimRepository;
        this.fileStorageService = fileStorageService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public ItemDtos.ItemResponse createItem(ItemDtos.ItemRequest request, MultipartFile photo, User owner) throws IOException {
        Item item = new Item();
        item.setUser(owner);
        item.setType(request.getType());
        item.setTitle(request.getTitle().trim());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setLocation(request.getLocation());
        item.setEventDate(request.getEventDate());
        item.setSecretQuestion(request.getSecretQuestion().trim());
        item.setSecretAnswerHash(passwordEncoder.encode(normalize(request.getSecretAnswer())));
        item.setStatus(ItemStatus.OPEN);

        String filename = fileStorageService.store(photo);
        if (filename != null) {
            item.setPhotoPath(filename);
        }

        Item saved = itemRepository.save(item);
        return toResponse(saved, owner);
    }

    @Transactional(readOnly = true)
    public List<ItemDtos.ItemResponse> search(ItemType type, ItemStatus status, String category,
                                              String location, String keyword, User currentUser) {
        String cat = emptyToNull(category);
        String loc = emptyToNull(location);
        String kw = emptyToNull(keyword);
        return itemRepository.search(type, status, cat, loc, kw).stream()
                .map(item -> toResponse(item, currentUser))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ItemDtos.ItemResponse getById(Long id, User currentUser) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Item not found"));
        return toResponse(item, currentUser);
    }

    @Transactional(readOnly = true)
    public List<ItemDtos.ItemResponse> getMine(User currentUser) {
        return itemRepository.findByUserIdOrderByCreatedAtDesc(currentUser.getId()).stream()
                .map(item -> toResponse(item, currentUser))
                .collect(Collectors.toList());
    }

    @Transactional
    public ItemDtos.VerifyResponse verify(Long itemId, ItemDtos.VerifyRequest request, User claimant) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new NoSuchElementException("Item not found"));

        if (item.getUser().getId().equals(claimant.getId())) {
            ItemDtos.ContactInfo self = new ItemDtos.ContactInfo(item.getUser().getName(), item.getUser().getEmail(), item.getUser().getPhone());
            return new ItemDtos.VerifyResponse(true, "This is your own item.", self);
        }

        boolean matches = passwordEncoder.matches(normalize(request.getAnswer()), item.getSecretAnswerHash());
        if (!matches) {
            return new ItemDtos.VerifyResponse(false, "Incorrect answer. Please try again.", null);
        }

        Optional<Claim> existing = claimRepository.findByItemIdAndClaimantIdAndStatus(itemId, claimant.getId(), ClaimStatus.APPROVED);
        Claim claim = existing.orElseGet(Claim::new);
        claim.setItem(item);
        claim.setClaimant(claimant);
        claim.setStatus(ClaimStatus.APPROVED);
        claim.setMessage(request.getMessage());
        claimRepository.save(claim);

        if (item.getStatus() == ItemStatus.OPEN) {
            item.setStatus(ItemStatus.CLAIMED);
            itemRepository.save(item);
        }

        ItemDtos.ContactInfo contact = new ItemDtos.ContactInfo(
                item.getUser().getName(),
                item.getUser().getEmail(),
                item.getUser().getPhone()
        );
        return new ItemDtos.VerifyResponse(true, "Verification successful. Contact details unlocked.", contact);
    }

    @Transactional(readOnly = true)
    public List<ItemDtos.MatchResponse> findMatchesForUser(User currentUser) {
        List<Item> myOpenItems = itemRepository.findOpenByUserId(currentUser.getId());
        List<ItemDtos.MatchResponse> matches = new ArrayList<>();

        for (Item mine : myOpenItems) {
            ItemType opposite = mine.getType() == ItemType.LOST ? ItemType.FOUND : ItemType.LOST;
            List<Item> candidates = itemRepository.findOpenByTypeExcludingUser(opposite, currentUser.getId());
            for (Item cand : candidates) {
                int score = 0;
                List<String> reasons = new ArrayList<>();

                if (notBlank(mine.getCategory()) && notBlank(cand.getCategory())
                        && mine.getCategory().trim().equalsIgnoreCase(cand.getCategory().trim())) {
                    score += 3;
                    reasons.add("same category");
                }
                if (notBlank(mine.getLocation()) && notBlank(cand.getLocation())
                        && mine.getLocation().trim().equalsIgnoreCase(cand.getLocation().trim())) {
                    score += 3;
                    reasons.add("same location");
                }

                Set<String> myTokens = tokens(mine.getTitle() + " " + safe(mine.getDescription()));
                Set<String> candTokens = tokens(cand.getTitle() + " " + safe(cand.getDescription()));
                myTokens.retainAll(candTokens);
                int overlap = Math.min(myTokens.size(), 3);
                if (overlap > 0) {
                    score += overlap;
                    reasons.add("keyword overlap");
                }

                if (score >= 3) {
                    matches.add(new ItemDtos.MatchResponse(
                            toResponse(mine, currentUser),
                            toResponse(cand, currentUser),
                            score,
                            String.join(", ", reasons)
                    ));
                }
            }
        }

        matches.sort(Comparator.comparingInt(ItemDtos.MatchResponse::getScore).reversed());
        // de-duplicate by matched pair (myItem.id + matchedItem.id)
        Map<String, ItemDtos.MatchResponse> uniq = new LinkedHashMap<>();
        for (ItemDtos.MatchResponse m : matches) {
            String key = m.getMyItem().getId() + "-" + m.getMatchedItem().getId();
            uniq.putIfAbsent(key, m);
        }
        return new ArrayList<>(uniq.values());
    }

    public ItemDtos.ItemResponse toResponse(Item item, User currentUser) {
        ItemDtos.ItemResponse r = new ItemDtos.ItemResponse();
        r.setId(item.getId());
        r.setOwnerId(item.getUser().getId());
        r.setOwnerName(item.getUser().getName());
        r.setType(item.getType());
        r.setTitle(item.getTitle());
        r.setDescription(item.getDescription());
        r.setCategory(item.getCategory());
        r.setLocation(item.getLocation());
        r.setEventDate(item.getEventDate());
        r.setPhotoUrl(item.getPhotoPath() == null ? null : "/api/files/" + item.getPhotoPath());
        r.setSecretQuestion(item.getSecretQuestion());
        r.setStatus(item.getStatus());
        r.setCreatedAt(item.getCreatedAt());
        r.setMine(currentUser != null && item.getUser().getId().equals(currentUser.getId()));
        return r;
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase();
    }

    private String emptyToNull(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }

    private boolean notBlank(String v) {
        return v != null && !v.trim().isEmpty();
    }

    private String safe(String v) {
        return v == null ? "" : v;
    }

    private Set<String> tokens(String text) {
        if (text == null) return new HashSet<>();
        String[] parts = text.toLowerCase().split("[^a-z0-9]+");
        Set<String> out = new HashSet<>();
        for (String p : parts) {
            if (p.length() >= 3) out.add(p);
        }
        // remove very common words
        out.removeAll(Set.of("the", "and", "for", "with", "lost", "found", "item", "near", "from"));
        return out;
    }
}
