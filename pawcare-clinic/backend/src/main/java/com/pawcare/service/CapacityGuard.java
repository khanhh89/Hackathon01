package com.pawcare.service;

import com.pawcare.exception.ApiException;
import com.pawcare.model.KennelType;
import com.pawcare.model.StayStatus;
import com.pawcare.repository.KennelLockRepository;
import com.pawcare.repository.StayRepository;
import java.time.LocalDate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
public class CapacityGuard {
  public static final int MAX_PER_TYPE = 4;

  private final StayRepository stayRepository;
  private final KennelLockRepository kennelLockRepository;

  public CapacityGuard(StayRepository stayRepository, KennelLockRepository kennelLockRepository) {
    this.stayRepository = stayRepository;
    this.kennelLockRepository = kennelLockRepository;
  }

  /** Holds the kennel-type lock until the surrounding transaction ends. */
  @Transactional(propagation = Propagation.MANDATORY)
  public void requireFreeSlot(KennelType type, LocalDate date) {
    kennelLockRepository.lock(type)
        .orElseThrow(() -> new IllegalStateException("Missing kennel_locks row, run database/init.sql"));
    long used = stayRepository.countByCheckInDateAndKennelTypeAndStatus(date, type, StayStatus.BOOKED);
    if (used >= MAX_PER_TYPE) {
      throw ApiException.conflict("Chuồng " + type + " ngày " + date + " đã đầy (" + MAX_PER_TYPE + "/" + MAX_PER_TYPE + ")");
    }
  }
}
