package com.campus.lostfound.repository;

import com.campus.lostfound.model.Item;
import com.campus.lostfound.model.ItemStatus;
import com.campus.lostfound.model.ItemType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {

    List<Item> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT i FROM Item i WHERE " +
            "(:type IS NULL OR i.type = :type) AND " +
            "(:status IS NULL OR i.status = :status) AND " +
            "(:category IS NULL OR LOWER(i.category) LIKE LOWER(CONCAT('%', :category, '%'))) AND " +
            "(:location IS NULL OR LOWER(i.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
            "(:keyword IS NULL OR LOWER(i.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            " OR LOWER(i.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY i.createdAt DESC")
    List<Item> search(@Param("type") ItemType type,
                      @Param("status") ItemStatus status,
                      @Param("category") String category,
                      @Param("location") String location,
                      @Param("keyword") String keyword);

    @Query("SELECT i FROM Item i WHERE i.status = com.campus.lostfound.model.ItemStatus.OPEN " +
            "AND i.type = :type AND i.user.id <> :userId")
    List<Item> findOpenByTypeExcludingUser(@Param("type") ItemType type, @Param("userId") Long userId);

    @Query("SELECT i FROM Item i WHERE i.status = com.campus.lostfound.model.ItemStatus.OPEN AND i.user.id = :userId")
    List<Item> findOpenByUserId(@Param("userId") Long userId);
}
