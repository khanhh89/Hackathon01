package com.pawcare.repository;

import com.pawcare.model.KennelType;
import com.pawcare.model.Stay;
import com.pawcare.model.StayStatus;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StayRepository extends JpaRepository<Stay, Long> {
  long countByCheckInDateAndKennelTypeAndStatus(LocalDate checkInDate, KennelType kennelType, StayStatus status);

  List<Stay> findByCheckInDateAndStatus(LocalDate checkInDate, StayStatus status);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select s from Stay s where s.id = :id")
  Optional<Stay> findByIdForUpdate(@Param("id") Long id);
}
