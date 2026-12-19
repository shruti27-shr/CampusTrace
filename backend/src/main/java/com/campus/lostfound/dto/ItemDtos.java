package com.campus.lostfound.dto;

import com.campus.lostfound.model.ItemStatus;
import com.campus.lostfound.model.ItemType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ItemDtos {

    public static class ItemRequest {
        @NotNull
        private ItemType type;
        @NotBlank
        private String title;
        private String description;
        private String category;
        private String location;
        private LocalDate eventDate;
        @NotBlank
        private String secretQuestion;
        @NotBlank
        private String secretAnswer;

        public ItemType getType() { return type; }
        public void setType(ItemType type) { this.type = type; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public LocalDate getEventDate() { return eventDate; }
        public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
        public String getSecretQuestion() { return secretQuestion; }
        public void setSecretQuestion(String secretQuestion) { this.secretQuestion = secretQuestion; }
        public String getSecretAnswer() { return secretAnswer; }
        public void setSecretAnswer(String secretAnswer) { this.secretAnswer = secretAnswer; }
    }

    public static class ItemResponse {
        private Long id;
        private Long ownerId;
        private String ownerName;
        private ItemType type;
        private String title;
        private String description;
        private String category;
        private String location;
        private LocalDate eventDate;
        private String photoUrl;
        private String secretQuestion;
        private ItemStatus status;
        private LocalDateTime createdAt;
        private boolean mine;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOwnerId() { return ownerId; }
        public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
        public String getOwnerName() { return ownerName; }
        public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
        public ItemType getType() { return type; }
        public void setType(ItemType type) { this.type = type; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public LocalDate getEventDate() { return eventDate; }
        public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
        public String getPhotoUrl() { return photoUrl; }
        public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
        public String getSecretQuestion() { return secretQuestion; }
        public void setSecretQuestion(String secretQuestion) { this.secretQuestion = secretQuestion; }
        public ItemStatus getStatus() { return status; }
        public void setStatus(ItemStatus status) { this.status = status; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        public boolean isMine() { return mine; }
        public void setMine(boolean mine) { this.mine = mine; }
    }

    public static class VerifyRequest {
        @NotBlank
        private String answer;
        private String message;

        public String getAnswer() { return answer; }
        public void setAnswer(String answer) { this.answer = answer; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class VerifyResponse {
        private boolean success;
        private String message;
        private ContactInfo contact;

        public VerifyResponse() {}
        public VerifyResponse(boolean success, String message, ContactInfo contact) {
            this.success = success;
            this.message = message;
            this.contact = contact;
        }

        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public ContactInfo getContact() { return contact; }
        public void setContact(ContactInfo contact) { this.contact = contact; }
    }

    public static class ContactInfo {
        private String name;
        private String email;
        private String phone;

        public ContactInfo() {}
        public ContactInfo(String name, String email, String phone) {
            this.name = name;
            this.email = email;
            this.phone = phone;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
    }

    public static class MatchResponse {
        private ItemResponse myItem;
        private ItemResponse matchedItem;
        private int score;
        private String reason;

        public MatchResponse() {}
        public MatchResponse(ItemResponse myItem, ItemResponse matchedItem, int score, String reason) {
            this.myItem = myItem;
            this.matchedItem = matchedItem;
            this.score = score;
            this.reason = reason;
        }

        public ItemResponse getMyItem() { return myItem; }
        public void setMyItem(ItemResponse myItem) { this.myItem = myItem; }
        public ItemResponse getMatchedItem() { return matchedItem; }
        public void setMatchedItem(ItemResponse matchedItem) { this.matchedItem = matchedItem; }
        public int getScore() { return score; }
        public void setScore(int score) { this.score = score; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }
}
