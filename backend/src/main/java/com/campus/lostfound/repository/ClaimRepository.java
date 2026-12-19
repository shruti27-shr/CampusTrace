package com.campus.lostfound.repository;

import com.campus.lostfound.model.Claim;
import com.campus.lostfound.model.ClaimStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByClaimantIdOrderByCreatedAtDesc(Long claimantId);
    Optional<Claim> findByItemIdAndClaimantIdAndStatus(Long itemId, Long claimantId, ClaimStatus status);
}
