package com.pawcare.repository;

import com.pawcare.model.KennelLock;
import com.pawcare.model.KennelType;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface KennelLockRepository extends JpaRepository<KennelLock, KennelType> {
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select k from KennelLock k where k.kennelType = :type")
  Optional<KennelLock> lock(@Param("type") KennelType type);
}
